import {
  BoxGeometry, SRGBColorSpace, DirectionalLight, FogExp2, GLTFLoader, HemisphereLight,
  Mesh, MeshBasicMaterial, NeutralToneMapping, OrbitControls, PCFSoftShadowMap, Color,
  PerspectiveCamera, PointLight, Raycaster, Scene, Vector2, Vector3, WebGLRenderer, gsap
} from "./vendor.js";
import { entryCurve, overview, roomCamera, welcomeCurve, welcomeLook, welcomePose } from "./camera.js";
import { prepareWelcomeGate } from "./gate.js";
import { gateLayout } from "./gate-layout.js";
import { houseRooms, roomDepth, roomWidth } from "./rooms.js";

import { houseState as state } from "./states.js";
import { createAmbient } from "./ambient.js";
import { finishSurface } from "./surfaces.js";
import { addSky } from "./world.js";
import { createHouseLighting } from "./night.js";
import { createArenaActors } from "./arena-actors.js";
import { createArenaPortrait } from "./arena-portrait.js";
import { createMapRenderSession } from "./map-render-session.js";

import {daylightProbe,qualityControl,addLightPools} from "./daylight.js";
import {createResidents} from "./residents.js";
import {medallion,woodPlaque} from "./medallion.js";


export async function createHouseView(surface, { signal, reduced, onLoss, projectLabel, startAtGate, night = false }) {
  const renderer = new WebGLRenderer({ alpha: false, antialias: true, powerPreference: "high-performance" });
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  renderer.outputColorSpace = SRGBColorSpace;
  const probe=daylightProbe();
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.01;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new Scene();
  // Never expose the renderer's default black clear color while the sky or
  // GLB is loading, resizing, or restoring a WebGL context.
  scene.background = new Color(0x9ed0df);
  const camera = new PerspectiveCamera(38, 1, .1, 175);
  scene.fog = new FogExp2(0xdde7cc, .0079);
  const sky = addSky(scene);
  sky.material.depthTest = false;

  const hemi = new HemisphereLight(0xdcf2ff, 0xffccb0, 1.35);
  const sun = new DirectionalLight(0xffead0, 2.42);
  sun.position.set(-6.7, 12.8, 12.2);
  sun.castShadow = true;
  const graphics=qualityControl(renderer,sun);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 8.1, bottom: -7.5, near: 1, far: 29 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -.00075;
  sun.shadow.normalBias = .024;
  sun.shadow.intensity = .66;
  function centerSun(x, z) {
    sun.position.set(x - 6.7, 12.8, z + 12.2);
    sun.target.position.set(x, 3.6, z);
    renderer.shadowMap.needsUpdate = true;
  }
  if (startAtGate) centerSun(gateLayout.x, gateLayout.z);
  else centerSun(0, 0);

  const fill = new DirectionalLight(0xcbe7ff, .61);
  fill.position.set(8, 5.8, 8);
  const rim = new DirectionalLight(0xffca93, 1.15);
  rim.position.set(2, 6.8, -5);
  const focusLight = new PointLight(0xffdeb9, 0, 8, 2);
  scene.add(hemi, sun, sun.target, fill, rim, focusLight);

  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.enableDamping = !reduced.matches;
  controls.dampingFactor = .16;
  controls.rotateSpeed = .68;
  controls.zoomSpeed = .82;
  controls.minAzimuthAngle = -.42;
  controls.maxAzimuthAngle = .7;
  controls.minPolarAngle = .83;
  controls.maxPolarAngle = 1.44;
  // Keep the browser's two-finger page zoom separate from orbit controls over the canvas.
  canvas.style.touchAction = "none";

  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const pickMaterial = new MeshBasicMaterial();
  const proxies = [];
  function proxy(room, y, z, width, height, depth) {
    const mesh = new Mesh(new BoxGeometry(width, height, depth), pickMaterial);
    mesh.position.set(room.x, room.y + y, z);
    mesh.userData.room = room;
    mesh.updateMatrixWorld();
    proxies.push(mesh);
  }
  for (const room of houseRooms) {
    const inset = room.level === 2 ? .32 : 0;
    proxy(room, -.104, -inset / 2, roomWidth - .05, .24, roomDepth + .1 - inset);
    proxy(room, 1.50, -2.29, roomWidth - .06, 3.02, .21);
    proxy(room, 1.09, -.31, 2.63, 2.06, 1.79);
  }
  const {root:marker}=medallion(probe);
  const plaque=woodPlaque();
  finishSurface(plaque.material);
  scene.add(marker,plaque);
  const gateHit = new Mesh(new BoxGeometry(1.55, 1.55, .5), pickMaterial);
  gateHit.position.set(gateLayout.x, gateLayout.y + 1.8, gateLayout.z + .44);
  gateHit.updateMatrixWorld();

  const rooms = new Map();
  let mode = state.loading;
  let ambient, residents, lightPools, clock = 0;
  let lighting;
  const theme = { value: Number(night) };
  function setNight(enabled) {
    night = enabled;
    gsap.killTweensOf(theme);
    function update() {
      lighting.set(theme.value);
      invalidate();
    }
    if (!motionEnabled || reduced.matches) {
      theme.value = Number(enabled);
      update();
    } else {
      gsap.to(theme,{value:Number(enabled),duration:.58,ease:"sine.inOut",onUpdate:update});
    }
  }
  const drift = new Vector2();
  surface.addEventListener("pointermove", e=>{
    if(mode!==state.gate || e.pointerType!=="mouse")return;
    drift.set(e.clientX/surface.clientWidth-.5,e.clientY/surface.clientHeight-.5);
  },{signal});
  let motionEnabled = true;
  let frame = 0;
  let dirty = false;
  let lastTick = 0;
  let nextLowFrame = 0;
  let lastShadow = 0;
  let restoredAspect;
  let timeline;
  let highlighted;
  let activeRoom;
  let motion;
  let aspect = 0;
  let defaultPose;
  let gate;
  let journey;
  const doors = { angle: 0 };
  const fullyOpen = Math.PI * .512;
  let attention = false;
  let doorShadow = 0;
  let destroyed = false;
  let shadowWarmupFrames = 0;
  const assets = new GLTFLoader();
  let model;
  let evolutionLoad;
  let arena;
  let miniGame;
  let mapEnvironment;
  let arenaEnded = false;
  let actors;
  let culled = [];
  let quality = 1;
  let sampleFrames = 0;
  let slowFrames = 0;
  let lastArenaFrame = 0;
  const resize = new ResizeObserver(syncSize);
  const anchor = new Vector3();

  // Warm both sets on the first draw, then cull the hidden dollhouse until entry.
  let dollhouse = [];
  function showDollhouse(visible) {
    for (const node of dollhouse) node.visible=visible;
  }

  function setWelcomeMeshes(visible) {
    if (!model) return;
    model.traverse(node => {
      if (node.name?.startsWith("welcome-")) node.visible = Boolean(visible);
    });
    if (!visible) gate?.setVisible(false);
  }

  function restoreRendererState() {
    // Gameplay modules share the House renderer. Restore every state that a
    // custom scene or future post-process pass could leave behind before the
    // next House frame is drawn.
    renderer.resetState?.();
    renderer.setRenderTarget(null);
    renderer.setScissorTest(false);
    // Three.js applies the renderer pixel ratio inside these setters. Canvas
    // width/height are already device pixels; passing them shrinks the drawn
    // area a second time whenever adaptive quality drops below 1.
    renderer.setViewport(0, 0, surface.clientWidth, surface.clientHeight);
    renderer.setScissor(0, 0, surface.clientWidth, surface.clientHeight);
    renderer.autoClear = true;
    renderer.autoClearColor = true;
    renderer.autoClearDepth = true;
    renderer.autoClearStencil = true;
    renderer.setClearColor(0x9ed0df, 1);
    renderer.clear(true, true, true);
    renderer.toneMapping = NeutralToneMapping;
    renderer.toneMappingExposure = 1.01;
    renderer.xr.enabled = false;
    renderer.localClippingEnabled = false;
    scene.background = new Color(0x9ed0df);
    scene.environment = null;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    camera.near = .1;
    camera.far = 175;
    camera.updateProjectionMatrix();
    setWelcomeMeshes(false);
    shadowWarmupFrames = Math.max(shadowWarmupFrames, 3);
  }

  function draw() {
    sky.position.copy(camera.position);
    lighting.frame(aspect, mode===state.gate || (mode===state.enteringGate && camera.position.z>=gateLayout.z-1.75), clock);
    lightPools(!arena && !miniGame,sky.material.uniforms.night.value);
    if (shadowWarmupFrames > 0) {
      // A few forced updates prevent an empty shadow texture from presenting
      // as a large black polygon on browsers that restore WebGL asynchronously.
      renderer.shadowMap.needsUpdate = true;
      shadowWarmupFrames -= 1;
    }
    marker.visible = mode === state.overview && Boolean(highlighted);
    plaque.visible = false;
    if(marker.visible){
      marker.position.set(highlighted.x,highlighted.y+.66,2.44);
      marker.scale.setScalar(Math.max(.59, 51*camera.position.distanceTo(marker.position)*Math.tan(camera.fov*Math.PI/360)/surface.clientHeight));
      marker.quaternion.copy(camera.quaternion);
    }
    if (mode === state.overview && highlighted) {
      camera.updateMatrixWorld();
      anchor.set(highlighted.x, highlighted.y + 2.36, .74).project(camera);
      const onscreen = anchor.z >= -1 && anchor.z <= 1 && Math.abs(anchor.x) <= 1 && Math.abs(anchor.y) <= 1;
      const frame=projectLabel(onscreen ? {
        x: (anchor.x + 1) * surface.clientWidth / 2,
        y: (1 - anchor.y) * surface.clientHeight / 2
      } : null);
      if(frame) {
        const pixels=2*Math.tan(camera.fov*Math.PI/360)/surface.clientHeight;
        plaque.visible=true;
        plaque.position.set((frame.x-surface.clientWidth/2)*pixels,(surface.clientHeight/2-frame.y)*pixels,-1)
          .applyQuaternion(camera.quaternion).add(camera.position);
        plaque.scale.set(frame.width*pixels/3,frame.height*pixels,frame.height*pixels);
        plaque.quaternion.copy(camera.quaternion);
      }
    }
    renderer.render(scene, camera);
    if (mode===state.gate && !shadowWarmupFrames && dollhouse[0]?.visible) showDollhouse(false);
    if(mode===state.gameplay&&!surface.hasAttribute('data-game-scene-ready'))surface.dataset.gameSceneReady=String(performance.now());
  }

  function canAnimate() {
    return Boolean(ambient && motionEnabled && !reduced.matches && !document.hidden);
  }

  function schedule() {
    if (!frame && !destroyed && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function invalidate() {
    dirty = true;
    schedule();
  }

  function tick(now) {
    frame = 0;
    if (miniGame) {
      const current=miniGame;
      if(!current.compiling)current.frame(now, camera, canvas, renderer);
      if(!current.compileStarted&&typeof renderer.compileAsync==='function'){
        current.compileStarted=true;current.compiling=true;
        // Compile the actual scene's programs off the blocking first render path.
        // Keep the last valid room frame while the real ready UI remains responsive.
        renderer.compileAsync(current.group,camera,scene).catch(()=>{}).finally(()=>{
          if(destroyed||miniGame!==current)return;
          current.compiling=false;invalidate();
        });
      }
      if(!current.compiling)draw();
      schedule();
      return;
    }
    if (arena) {
      const { clientWidth, clientHeight } = canvas;
      if (!clientWidth || !clientHeight) return;
      const reduceDecor = reduced.matches || !motionEnabled;
      const { engine, layout, changed, animated, ended, worldTime, welcome, gazeTarget, presenting } =
        arena.frame(now, clientWidth, clientHeight, reduceDecor);
      if (ended !== arenaEnded) {
        arenaEnded = ended;
        actors.setResult(ended);
        renderer.shadowMap.needsUpdate = true;
        dirty = true;
      }
      if (dirty || changed || animated) {
        dirty = false;
        const changedShape = actors.draw(engine, layout, worldTime, reduceDecor, welcome, gazeTarget);
        if (changedShape && now - lastShadow > 85) {
          renderer.shadowMap.needsUpdate = true;
          lastShadow = now;
        }
        draw();
      }
      if (animated) {
        if (engine.state === "playing" && lastArenaFrame && now - lastArenaFrame < 220) {
          sampleFrames++;
          if (now - lastArenaFrame > 22.5) slowFrames++;
          if (sampleFrames >= 72) {
            if (slowFrames / sampleFrames > .34 && quality > .60) {
              quality = Math.max(.60, quality * .84);
              syncSize();
            }
            sampleFrames = slowFrames = 0;
          }
        }
        lastArenaFrame = now;
      } else lastArenaFrame = 0;
      if (animated || presenting) schedule();
      return;
    }
    const animating = canAnimate();
    const due = animating && (graphics.tier ? now-lastTick>=10 : now>=nextLowFrame);
    if (due) {
      // Carry the fractional interval across refreshes, including 75 Hz displays.
      if (!graphics.tier) nextLowFrame=Math.max(nextLowFrame,now-1000/30)+1000/30;
      const elapsed = lastTick ? (now - lastTick) / 1000 : 0;
      if ((mode===state.gate || mode===state.overview) && graphics.sample(elapsed*1000)) syncSize();
      clock += Math.min(.085,elapsed);
      ambient.update(elapsed, highlighted?.id);
      residents(clock,highlighted?.id,mode===state.gate);
      if (mode===state.gate) {
        camera.position.x += (gateLayout.x+drift.x*.48+.048*Math.sin(clock*.76)-camera.position.x)*.07;
        camera.lookAt(controls.target);
      }
      if(mode===state.overview) {
        const target=defaultPose.fov-(highlighted?1.15:0)+.057*Math.sin(clock*.86);
        camera.fov+=(target-camera.fov)*.11;
        camera.updateProjectionMatrix();
      }
      if (mode === state.gate) gate.updateCue(elapsed);
      lastTick = now;
      if (now - lastShadow > [390,180,95][graphics.tier]) {
        renderer.shadowMap.needsUpdate = true;
        lastShadow = now;
      }
    }
    if (dirty || due) {
      dirty = false;
      if (controls.enabled && controls.enableDamping) controls.update();
      draw();
    }
    if (animating || dirty) schedule();
  }

  function setPose(pose) {
    camera.position.copy(pose.position);
    camera.fov = pose.fov;
    camera.updateProjectionMatrix();
    controls.target.copy(pose.target);
    camera.lookAt(pose.target);
    invalidate();
  }

  function syncSize() {
    const { clientWidth, clientHeight } = surface;
    if (!(clientWidth && clientHeight)) return;
    const pixelBudget = Math.sqrt(2_050_000 / (clientWidth * clientHeight));
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, arena || miniGame ? 1.55 : graphics.ratio, pixelBudget) * (arena ? quality : 1));
    renderer.setSize(clientWidth, clientHeight, false);
    const previous = aspect;
    aspect = clientWidth / clientHeight;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    if (aspect !== previous) {
      gate?.resize(aspect);
      defaultPose = overview(aspect);
      controls.minDistance = defaultPose.distance * .81;
      controls.maxDistance = defaultPose.distance * 1.37;
      if (mode === state.overview) setPose(defaultPose);
      if (mode === state.gate) setPose(welcomePose(aspect));
      if (journey) {
        journey.start = welcomePose(aspect);
        journey.end = defaultPose;
        journey.curve = welcomeCurve(journey.start, journey.end);
        if (journey.progress === 0) setPose(journey.start);
      }
      if (motion) motion.end.fov = roomCamera(motion.room, aspect).fov;
      if ((mode === state.interior && !timeline) || mode === state.gameplay) setPose(roomCamera(activeRoom, aspect));
    }
    invalidate();
  }

  function paint(room, selected) {
    if (!room) return;
    const { characters, paintable } = rooms.get(room.id);
    const scale = selected ? 1.038 : 1;
    gsap.killTweensOf(characters.scale);
    if (reduced.matches) characters.scale.setScalar(scale);
    else gsap.to(characters.scale, { x: scale, y: scale, z: scale, duration: .29, ease: "sine.out",
      onUpdate: invalidate, onComplete: () => { renderer.shadowMap.needsUpdate = true; invalidate(); } });
    for (const material of paintable) material.emissiveIntensity = selected ? .10 : 0;
  }

  function highlight(room) {
    if (highlighted === room) return;
    paint(highlighted, false);
    paint(room, true);
    for (const [id,entry] of rooms) {
      for(const material of entry.paintable) {
        if(!material.userData.originalColor)material.userData.originalColor=material.color.clone();
        material.color.copy(material.userData.originalColor).multiplyScalar(room && id!==room.id ? .84 : 1);
      }
    }
    highlighted = room;
    focusLight.intensity = room ? 7.5 : 0;
    if (room) focusLight.position.set(room.x - .79, room.y + 2.54, 1.94);
    renderer.shadowMap.needsUpdate = true;
    invalidate();
  }

  function fadeWalls(room, fraction) {
    const opacity = 1 - .84 * fraction;
    for (const material of rooms.get(room.id).partitions) {
      material.opacity = opacity;
      material.transparent = fraction > .001;
      material.depthWrite = fraction <= .001;
    }
  }

  const look = new Vector3();
  const position = new Vector3();
  function animateProgress(progress, destination, duration, update, finish) {
    const done = () => {
      timeline = null;
      finish();
    };
    if (reduced.matches) {
      progress.value = destination;
      update();
      done();
    } else {
      timeline = gsap.timeline({ onComplete: done });
      timeline.to(progress, { value: destination, duration, ease: "power2.inOut", onUpdate: update });
    }
  }

  function travel(returning, onInterior, onDone) {
    const { start, end, curve, progress, room } = motion;
    gsap.killTweensOf(theme);
    if (returning) theme.value = Number(night);
    mode = returning ? state.returning : state.focus;
    controls.enabled = false;
    const update = () => {
      const t = progress.value;
      // Restore daylight before a game takes its renderer snapshot.
      lighting.set(theme.value * Math.max(0,1-t*1.65));
      curve.getPointAt(t, position);
      if (!returning && mode === state.focus && position.z <= 4.3) {
        mode = state.interior;
        onInterior();
      }
      look.lerpVectors(start.target, end.target, 1 - (1 - t) ** 2);
      const fov = start.fov + (end.fov - start.fov) * t;
      setPose({ position, target: look, fov });
      fadeWalls(room, Math.min(1, Math.max(0, (t - .57) / .35)));
    };
    animateProgress(progress, returning ? 0 : 1, returning ? .65 : .9, update, () => {
      if (returning) {
        setPose(restoredAspect === aspect ? start : defaultPose);
        controls.enabled = true;
        controls.update();
        highlight(null);
        activeRoom = null;
        motion = null;
        mode = state.overview;
      } else {
        setPose(roomCamera(room, aspect));
        mode = state.interior;
      }
      onDone();
    });
  }

  function updateDoors() {
    gate.setAngle(doors.angle);
    const now = performance.now();
    if (now - doorShadow > 72) {
      doorShadow = now;
      renderer.shadowMap.needsUpdate = true;
    }
    invalidate();
  }

  function setGateHover(active) {
    if (mode !== state.gate || attention === active) return;
    attention = active;
    gate.setAttention(active);
    focusLight.position.set(gateLayout.x - .26, gateLayout.y + 1.92, gateLayout.z + 1.55);
    focusLight.intensity = active ? 6.2 : 0;
    gsap.killTweensOf(doors);
    if (reduced.matches || !motionEnabled) return invalidate();
    gsap.to(doors, { angle: active ? .023 : 0, duration: .22, ease: "sine.out",
      onUpdate: updateDoors });
  }

  function enterWelcome(onDone, reverse=false) {
    if (mode !== (reverse ? state.overview : state.gate)) return;
    mode = state.enteringGate;
    controls.enabled = false;
    gsap.killTweensOf(doors);
    attention=false;
    gate.setAttention(false);
    gate.clearSweep();
    setWelcomeMeshes(true);
    showDollhouse(true);
    const start=welcomePose(aspect);
    const end=reverse ? {position:camera.position.clone(),target:controls.target.clone(),fov:camera.fov} : defaultPose;
    if(!reverse)start.position.copy(camera.position);
    journey={progress:reverse?1:0,start,end,curve:welcomeCurve(start,end)};
    let inside=reverse;
    const advance=()=>{
      journey.curve.getPoint(journey.progress,position);
      const fov=welcomeLook(position,journey.start,journey.end,look);
      const entered=position.z<gateLayout.z-1.75;
      if(entered!==inside){
        inside=entered;
        centerSun(inside?0:gateLayout.x,inside?0:gateLayout.z);
        setWelcomeMeshes(!inside);
      }
      setPose({position,target:look,fov});
    };
    const tap={value:reverse?1:0};
    const press=()=>{
      gate.transition(tap.value);
      focusLight.position.set(gateLayout.x,gateLayout.y+1.9,gateLayout.z+.9);
      focusLight.intensity=Math.sin(tap.value*Math.PI)*4;
      invalidate();
    };
    const finish=()=>{
      timeline=journey=null;
      mode=reverse?state.gate:state.overview;
      setWelcomeMeshes(reverse);
      if (reverse) showDollhouse(false);
      centerSun(reverse?gateLayout.x:0,reverse?gateLayout.z:0);
      setPose(reverse?welcomePose(aspect):defaultPose);
      controls.enabled=!reverse;
      if(!reverse)controls.update();
      focusLight.intensity=0;
      onDone();
    };
    if(reduced.matches){
      doors.angle=reverse?0:fullyOpen;
      tap.value=reverse?0:1;
      press();
      updateDoors();
      finish();
      return;
    }
    timeline=gsap.timeline({onComplete:finish});
    timeline.to(tap,{value:reverse?0:1,duration:.18,onUpdate:press},reverse?2.32:0);
    timeline.to(doors,{angle:reverse?0:fullyOpen,duration:.63,ease:"power2.inOut",onUpdate:updateDoors},reverse?1.73:.14);
    timeline.to(journey,{progress:reverse?0:1,duration:2.14,ease:"sine.inOut",onUpdate:advance},reverse?0:.36);
  }

  function rayAt(clientX, clientY) {
    const { left, top, width, height } = canvas.getBoundingClientRect();
    pointer.set((clientX - left) / width * 2 - 1, -(clientY - top) / height * 2 + 1);
    camera.updateMatrixWorld();
    raycaster.setFromCamera(pointer, camera);
  }

  function stats(){
    const center=marker.visible && marker.position.clone().project(camera);
    const play=center && [(1+center.x)*surface.clientWidth/2,(1-center.y)*surface.clientHeight/2];
    return {play,...renderer.info.memory,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,tier:graphics.tier};
  }
  if(new URLSearchParams(location.search).has("houseStats"))window.houseStats=stats;
  function destroy() {
    if (destroyed) return;
    destroyed = true;
    mapEnvironment?.dispose();
    timeline?.kill();
    gsap.killTweensOf(theme);
    gsap.killTweensOf(doors);
    for (const entry of rooms.values()) gsap.killTweensOf(entry.characters.scale);
    cancelAnimationFrame(frame);
    resize.disconnect();
    actors?.stop();
    controls.dispose();
    const geometries = new Set([...proxies, gateHit].map(proxy => proxy.geometry));
    const materials = new Set([pickMaterial]);
    scene.traverse(node => {
      if (!node.isMesh) return;
      if (node.isInstancedMesh) node.dispose();
      geometries.add(node.geometry);
      materials.add(node.material);
    });
    for (const geometry of geometries) geometry.dispose();
    const textures = new Set(Array.from(materials, material => material.map).filter(Boolean));
    for (const texture of textures) texture.dispose();
    for (const material of materials) material.dispose();
    probe.dispose();
    if (window.houseStats===stats) delete window.houseStats;
    sun.shadow.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  }

  try {
    const house = assets.loadAsync("/assets/house/buggo-house.glb");
    ({ scene: model } = await house);
    scene.add(model);
    dollhouse=model.children.filter(part=>!/^welcome-|^landscape$|^clouds$/.test(part.name));
    if (signal.aborted) {
      destroy();
      return null;
    }
    for (const part of model.children) {
      const wantsShadow = !part.name.startsWith("cloud");
      const castsShadow = /^characters-|^interior-|^garden$|^welcome-(gate|decor)/.test(part.name);
      part.traverse(mesh => {
        if (!mesh.isMesh) return;
        const transparent = mesh.material.transparent;
        if (mesh.material.name === "BugGO contact shade") mesh.material.depthWrite = false;
        mesh.castShadow = castsShadow && !transparent;
        mesh.receiveShadow = wantsShadow && !transparent;
        if(mesh.material.metalness>.45 || mesh.material.roughness<.23 || /glass|metal/i.test(mesh.material.name)){
          mesh.material.envMap=probe;
          mesh.material.envMapIntensity=1.16;
        }
        finishSurface(mesh.material);
      });
    }
    const partitions = new Map();
    for (const node of model.children) {
      if (!node.name.startsWith("partition-")) continue;
      const materials = node.children.map(child => (child.material = child.material.clone()));
      partitions.set(node.name, materials);
    }
    for (const [index, room] of houseRooms.entries()) {
      const characters = model.getObjectByName("characters-" + room.id);
      const shell = model.getObjectByName("shell-" + room.id);
      const paintable = [];
      for (const group of [characters, shell]) group.traverse(child => {
        if (!child.isMesh || child.material.transparent) return;
        const material = child.material = child.material.clone();
        if (!material.emissive) return;
        material.emissive.copy(material.color).multiplyScalar(group === characters ? .55 : 1);
        material.emissiveIntensity = 0;
        finishSurface(material);
        paintable.push(material);
      });
      const column = index % 3;
      rooms.set(room.id, {
        characters, paintable,
        partitions: [
          ...partitions.get(`partition-${room.level}-${column}`),
          ...partitions.get(`partition-${room.level}-${column + 1}`)
        ]
      });
    }
    lighting = createHouseLighting({model,sky,scene,sun,hemi,fill,rim,plaque});
    lightPools=addLightPools(model,graphics);
    gate = await prepareWelcomeGate(model,probe);
    residents = createResidents(model,model.getObjectByName("welcome-gate-garden"));
    if (signal.aborted) {
      destroy();
      return null;
    }
    if (!startAtGate || reduced.matches) gate.clearSweep();
    if (!startAtGate) {
      doors.angle = fullyOpen;
      gate.setAngle(doors.angle);
      setWelcomeMeshes(false);
    }
    ambient = createAmbient(model);
    lighting.set(theme.value);
    residents(0,null,startAtGate);
    // A still gate may only draw once. Keep the cutaway and its lights
    // out of the sky behind the roof, even during the first shadow pass.
    if (startAtGate && (reduced.matches || night)) showDollhouse(false);
    shadowWarmupFrames = 4;
    renderer.shadowMap.needsUpdate = true;
  } catch (error) {
    destroy();
    throw error;
  }

  canvas.addEventListener("webglcontextlost", event => {
    event.preventDefault();
    if (!destroyed) onLoss();
  }, { signal });
  signal.addEventListener("abort", destroy, { once: true });
  reduced.addEventListener("change", () => {
    controls.enableDamping = !reduced.matches;
    if (reduced.matches) {
      timeline?.progress(1);
      if (gsap.isTweening(theme)) setNight(night);
      ambient.reset();
      gate.clearSweep();
    }
    invalidate();
  }, { signal });
  document.addEventListener("visibilitychange", () => {
    lastTick = lastArenaFrame = 0;
    invalidate();
  }, { signal });
  controls.addEventListener("change", invalidate);
  surface.append(canvas);
  mode = startAtGate ? state.gate : state.overview;
  controls.enabled = !startAtGate;
  syncSize();
  if (controls.enabled) controls.update();
  resize.observe(surface);
  invalidate();

  return {
    beginMapEnvironment(){mapEnvironment?.dispose();mapEnvironment=createMapRenderSession({renderer,scene,hemi,sun,fill,rim,focusLight,syncSize});return mapEnvironment;},
    beginSpiderEnvironment(settings){mapEnvironment?.dispose();mapEnvironment=createMapRenderSession({renderer,scene,hemi,sun,fill,rim,focusLight,syncSize,settings});return mapEnvironment;},
    beginMiniGame(group, frame) {
      const visible = model.visible;
      const pose = { position: camera.position.clone(), target: controls.target.clone(), fov: camera.fov };
      model.visible = false;
      scene.add(group);
      mode = state.gameplay;
      miniGame = { frame,group };
      invalidate();
      return () => {
        miniGame = null;
        mapEnvironment?.dispose();
        scene.remove(group);
        model.visible = visible;
        restoreRendererState();
        mode = state.interior;
        setPose(pose);
        invalidate();
      };
    },
    pickGate(clientX, clientY) {
      if (mode !== state.gate) return false;
      rayAt(clientX, clientY);
      return raycaster.intersectObject(gateHit, false).length > 0;
    },
    pressGate(value){ gate.press(value); invalidate(); },
    setGateHover,
    enterWelcome,
    hitPlay(clientX,clientY) {
      rayAt(clientX,clientY);
      return marker.visible && raycaster.intersectObject(marker,true).length>0;
    },
    pick(clientX, clientY) {
      if (mode !== state.overview) return null;
      rayAt(clientX, clientY);
      // The 3D play medallion takes precedence over rooms behind it.
      if (marker.visible && raycaster.intersectObject(marker,true).length) return highlighted;
      return raycaster.intersectObjects(proxies,false)[0]?.object.userData.room ?? null;
    },
    highlight,
    zoom(factor) {
      if (mode !== state.overview) return;
      const offset = camera.position.clone().sub(controls.target);
      const distance = Math.min(controls.maxDistance, Math.max(controls.minDistance, offset.length() * factor));
      camera.position.copy(controls.target).addScaledVector(offset.normalize(), distance);
      controls.update();
      invalidate();
    },
    enter(room, onInterior, onDone) {
      surface.removeAttribute('data-game-scene-ready');
      activeRoom = room;
      highlight(room);
      const start = { position: camera.position.clone(), target: controls.target.clone(), fov: camera.fov };
      const end = roomCamera(room, aspect);
      restoredAspect = aspect;
      motion = { start, end, room, curve: entryCurve(room, start.position, end.position), progress: { value: 0 } };
      travel(false, onInterior, onDone);
    },
    leave(onDone) {
      travel(true, null, onDone);
    },
    async beginArena(driver, gameSignal) {
      if (destroyed || gameSignal.aborted || !activeRoom) throw new Error("The 3D room is unavailable");
      ambient.reset();
      // Load the house artist's articulated gecko only when its game opens.
      evolutionLoad ??= assets.loadAsync("/assets/house/gecko-evolution.glb").catch(error => {
        evolutionLoad = null;
        throw error;
      });
      const {scene: evolution} = await evolutionLoad;
      if (destroyed || gameSignal.aborted || !activeRoom) throw new Error("The 3D room is unavailable");
      actors ??= createArenaActors(model, scene, camera, activeRoom, evolution);
      actors.start();
      arena = driver;
      arenaEnded = false;
      mode = state.gameplay;
      fadeWalls(activeRoom, 0);
      setWelcomeMeshes(false);
      culled = model.children.filter(node => node.visible &&
        /^(welcome-|clouds$|garden$|landscape$|characters-)/.test(node.name) &&
        node.name !== "characters-" + activeRoom.id);
      for (const node of culled) node.visible = false;
      focusLight.intensity = 0;
      sun.shadow.intensity = .42;
      quality = 1;
      sampleFrames = slowFrames = lastArenaFrame = 0;
      renderer.shadowMap.needsUpdate = true;
      syncSize();
    },
    redrawArena: invalidate,
    createResultPortrait: surface => createArenaPortrait(surface, actors.resultHero()),
    endArena() {
      if (!arena || destroyed) return;
      arena = null;
      actors.stop();
      mode = state.interior;
      // Welcome-gate geometry is only part of the entry scene. Restoring it
      // after gameplay leaves its large backdrop mesh behind the house when
      // returning to the overview (the visible blue block reported by QA).
      for (const node of culled) node.visible = true;
      setWelcomeMeshes(false);
      culled = [];
      sun.shadow.intensity = .66;
      lastTick = 0;
      restoreRendererState();
      syncSize();
    },
    setNight,
    setAmbient(enabled) {
      motionEnabled = enabled;
      if (!enabled) {
        if (mode === state.gate) showDollhouse(false);
        ambient.reset();
        gate.clearSweep();
      }
      lastTick = 0;
      invalidate();
    },
    destroy
  };
}
