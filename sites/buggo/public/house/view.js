import {
  BoxGeometry, CircleGeometry, DirectionalLight, FogExp2, GLTFLoader, Group, HemisphereLight,
  Mesh, MeshBasicMaterial, NeutralToneMapping, OrbitControls, PCFSoftShadowMap, Color,
  PerspectiveCamera, PointLight, Raycaster, Scene, Vector2, Vector3, WebGLRenderer, gsap
} from "./vendor.js";
import { entryCurve, overview, roomCamera, welcomeCurve, welcomeLook, welcomePose } from "./camera.js";
import { prepareWelcomeGate } from "./gate.js";
import { gateLayout } from "./gate-layout.js";
import { houseRooms, roomDepth, roomWidth } from "./rooms.js";
import { gameForRoom } from "../framework/registry.js";
import { houseState as state } from "./states.js";
import { createAmbient } from "./ambient.js";
import { finishSurface } from "./surfaces.js";
import { addSky } from "./world.js";
import { createArenaActors } from "./arena-actors.js";
import { createArenaPortrait } from "./arena-portrait.js";
import { createMapRenderSession } from "./map-render-session.js";

function playMarker(scene, room) {
  const marker = new Group();
  for (const [radius, segments, depth, color] of [
    [.415, 32, 0, 0x6a5a37], [.381, 32, .012, 0xffe19a], [.158, 3, .024, 0x475439]
  ]) {
    const disc = new Mesh(new CircleGeometry(radius, segments), new MeshBasicMaterial({ color, fog: false }));
    disc.position.z = depth;
    marker.add(disc);
  }
  marker.position.set(room.x, room.y + .66, 2.44);
  scene.add(marker);
  return marker;
}

export async function createHouseView(surface, { signal, reduced, onLoss, projectLabel, startAtGate }) {
  const renderer = new WebGLRenderer({ alpha: false, antialias: true, powerPreference: "high-performance" });
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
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

  const hemi = new HemisphereLight(0xffead0, 0xd6b0a2, 1.16);
  const sun = new DirectionalLight(0xffe3c2, 2.58);
  sun.position.set(-6.7, 12.8, 12.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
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

  const fill = new DirectionalLight(0xfff4e9, .76);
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
  const playableRooms = houseRooms.filter(room => gameForRoom(room.id)?.status === "active");
  const markers = playableRooms.map(room => {
    const marker = playMarker(scene, room);
    proxy(room, .66, 2.44, .84, .84, .28);
    return marker;
  });
  const markerProxies = proxies.slice(-markers.length);
  const gateHit = new Mesh(new BoxGeometry(5.65, 4.68, .68), pickMaterial);
  gateHit.position.set(gateLayout.x, gateLayout.y + 2.34, gateLayout.z + .20);
  gateHit.updateMatrixWorld();

  const rooms = new Map();
  let mode = state.loading;
  let ambient;
  let motionEnabled = true;
  let frame = 0;
  let dirty = false;
  let lastTick = 0;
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
    if (shadowWarmupFrames > 0) {
      // A few forced updates prevent an empty shadow texture from presenting
      // as a large black polygon on browsers that restore WebGL asynchronously.
      renderer.shadowMap.needsUpdate = true;
      shadowWarmupFrames -= 1;
    }
    for (const marker of markers) {
      marker.visible = mode === state.overview;
      marker.quaternion.copy(camera.quaternion);
    }
    renderer.render(scene, camera);
    if(mode===state.gameplay&&!surface.hasAttribute('data-game-scene-ready'))surface.dataset.gameSceneReady=String(performance.now());
    if (mode === state.overview && highlighted) {
      anchor.set(highlighted.x, highlighted.y + 1.94, .74).project(camera);
      const onscreen = anchor.z >= -1 && anchor.z <= 1 && Math.abs(anchor.x) <= 1 && Math.abs(anchor.y) <= 1;
      projectLabel(onscreen ? {
        x: (anchor.x + 1) * surface.clientWidth / 2,
        y: (1 - anchor.y) * surface.clientHeight / 2
      } : null);
    }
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
    const due = animating && now - lastTick >= 1000 / 27;
    if (due) {
      const elapsed = lastTick ? (now - lastTick) / 1000 : 0;
      ambient.update(elapsed, highlighted?.id);
      if (mode === state.gate) gate.updateCue(elapsed);
      lastTick = now;
      if (mode === state.interior && now - lastShadow > 320) {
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
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.55, pixelBudget) * (arena ? quality : 1));
    renderer.setSize(clientWidth, clientHeight, false);
    const previous = aspect;
    aspect = clientWidth / clientHeight;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    if (aspect !== previous) {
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
    mode = returning ? state.returning : state.focus;
    controls.enabled = false;
    const update = () => {
      const t = progress.value;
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
    if (reduced.matches) return invalidate();
    gsap.to(doors, { angle: active ? .023 : 0, duration: .22, ease: "sine.out",
      onUpdate: updateDoors });
  }

  function enterWelcome(onDone) {
    if (mode !== state.gate) return;
    mode = state.enteringGate;
    controls.enabled = false;
    gsap.killTweensOf(doors);
    focusLight.intensity = 0;
    gate.setAttention(false);
    gate.clearSweep();
    const start = welcomePose(aspect);
    journey = { progress: 0, start, end: defaultPose, curve: welcomeCurve(start, defaultPose) };
    let litHouse = false;
    const advance = () => {
      journey.curve.getPointAt(journey.progress, position);
      const fov = welcomeLook(position, journey.start, journey.end, look);
      if (!litHouse && position.z < gateLayout.z - 3.7) {
        centerSun(0, 0);
        litHouse = true;
      }
      setPose({ position, target: look, fov });
    };
    const finish = () => {
      timeline = null;
      journey = null;
      mode = state.overview;
      // The entry gate is only part of the welcome scene. Keep its backdrop
      // hidden once the camera has arrived at the House overview so it cannot
      // reappear when a mini-game is closed.
      setWelcomeMeshes(false);
      centerSun(0, 0);
      setPose(defaultPose);
      controls.enabled = true;
      controls.update();
      onDone();
    };
    if (reduced.matches) {
      doors.angle = fullyOpen;
      updateDoors();
      finish();
      return;
    }
    timeline = gsap.timeline({ onComplete: finish });
    timeline.to(doors, {
      angle: fullyOpen, duration: .88, ease: "power2.inOut", onUpdate: updateDoors,
      onComplete: () => { renderer.shadowMap.needsUpdate = true; invalidate(); }
    });
    timeline.to(journey, { progress: 1, duration: 2.85, ease: "sine.inOut", onUpdate: advance });
  }

  function rayAt(clientX, clientY) {
    const { left, top, width, height } = canvas.getBoundingClientRect();
    pointer.set((clientX - left) / width * 2 - 1, -(clientY - top) / height * 2 + 1);
    camera.updateMatrixWorld();
    raycaster.setFromCamera(pointer, camera);
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    mapEnvironment?.dispose();
    timeline?.kill();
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
      geometries.add(node.geometry);
      materials.add(node.material);
    });
    for (const geometry of geometries) geometry.dispose();
    const textures = new Set(Array.from(materials, material => material.map).filter(Boolean));
    for (const texture of textures) texture.dispose();
    for (const material of materials) material.dispose();
    sun.shadow.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  }

  function preloadEvolution() {
    evolutionLoad ??= assets.loadAsync("/assets/house/gecko-evolution.glb").then(({ scene: rig }) => {
      if (destroyed || signal.aborted) return null;
      rig.visible = false;
      scene.add(rig);
      return rig;
    }).catch(error => {
      evolutionLoad = null;
      throw error;
    });
    return evolutionLoad;
  }

  try {
    const house = assets.loadAsync("/assets/house/buggo-house.glb");
    void preloadEvolution().catch(() => {});
    ({ scene: model } = await house);
    scene.add(model);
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
    gate = await prepareWelcomeGate(model);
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
    setGateHover,
    enterWelcome,
    pick(clientX, clientY) {
      if (mode !== state.overview) return null;
      rayAt(clientX, clientY);
      // The 3D play medallion takes precedence over rooms behind it.
      return (raycaster.intersectObjects(markerProxies, false)[0] ??
        raycaster.intersectObjects(proxies, false)[0])?.object.userData.room ?? null;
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
    reset(onDone) {
      controls.enabled = false;
      mode = state.returning;
      const from = camera.position.clone();
      const target = controls.target.clone();
      const progress = { value: 0 };
      animateProgress(progress, 1, .54, () => {
        position.lerpVectors(from, defaultPose.position, progress.value);
        look.lerpVectors(target, defaultPose.target, progress.value);
        setPose({ position, target: look, fov: defaultPose.fov });
      }, () => {
        mode = state.overview;
        controls.enabled = true;
        controls.update();
        onDone();
      });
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
      const evolutionModel = await preloadEvolution();
      if (destroyed || gameSignal.aborted || !activeRoom || !evolutionModel) throw new Error("The 3D room is unavailable");
      ambient.reset();
      actors ??= createArenaActors(model, scene, camera, activeRoom, evolutionModel);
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
    setAmbient(enabled) {
      motionEnabled = enabled;
      if (!enabled) {
        ambient.reset();
        gate.clearSweep();
      }
      lastTick = 0;
      invalidate();
    },
    destroy
  };
}
