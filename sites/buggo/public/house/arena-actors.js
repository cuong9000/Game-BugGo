import { CircleGeometry, CylinderGeometry, Group, Mesh, MeshBasicMaterial, SphereGeometry, Vector3 } from "./vendor.js";
import { clamp } from "./arena-layout.js";
import { introFlyPose, introStep, paintIntroCard } from "./arena-intro.js";
import { createEvolutionTimeline } from "../gameplay/evolution-stages.js";
import { createGeckoGaze } from "../gameplay/gecko-gaze.js";
import { BONUS_FREEZE, LEVEL_TRANSITION } from "../gameplay/insect-rain.js";
import { makeInsectShield, paintInsectShield } from "./insect-shield.js";
import {createHuntGecko,createHuntInsect} from './hunt-models.js';
import {createHuntTemple} from './hunt-temple.js';
import { createGrowthEffects } from "./character-evolution.js";

function rig(root, key) {
  const tracks = [];
  root.traverse(node => {
    if (node.userData.motion === key) {
      tracks.push({ node, position: node.position.clone(), scale: node.scale.clone(), rotation: node.rotation.clone() });
    }
  });
  return tracks;
}

function mesh(geometry, color) {
  return new Mesh(geometry, new MeshBasicMaterial({ color }));
}

function clockActor() {
  const node = new Group();
  const disc = new CircleGeometry(1, 32);
  for (const [z, radius, color] of [[0, .46, 0xb47535], [.018, .40, 0xffcc62], [.026, .33, 0xfff7d6]]) {
    const face = mesh(disc, color);
    face.scale.setScalar(radius);
    face.position.set(0, .55, z);
    node.add(face);
  }
  const hand = new CylinderGeometry(.021, .021, .23, 8);
  for (const [x, y, angle] of [[0, .62, 0], [.072, .525, 1.95]]) {
    const part = mesh(hand, 0x785335);
    part.rotation.z = angle;
    part.position.set(x, y, .041);
    node.add(part);
  }
  return node;
}

function bossActor(source) {
  const boss = source.clone();
  const gold = new CircleGeometry(1, 16);
  const band = mesh(new CylinderGeometry(.22, .29, .13, 10), 0xe9a735);
  band.position.set(0, .94, .29);
  boss.add(band);
  for (const [x, y] of [[-.17, 1.055], [0, 1.10], [.17, 1.055]]) {
    const crownTip = mesh(new CylinderGeometry(.027, .075, .16, 7), 0xffd458);
    crownTip.position.set(x, y, .35);
    boss.add(crownTip);
  }
  for (let rank = 0; rank < 3; rank++) {
    const pip = mesh(gold, 0xef754a);
    pip.scale.setScalar(.046);
    pip.position.set((rank - 1) * .122, .14, .69);
    pip.userData.bossPip = rank + 1;
    boss.add(pip);
  }
  return boss;
}

export function createArenaActors(model, scene, camera, room, evolution) {
  const character = model.getObjectByName("characters-" + room.id);
  const originalHero = rig(character, "breathe")[0].node;
  const hunter=createHuntGecko(evolution);
  const {body,head,mouth}=hunter;
  const root=new Group();
  root.visible=false;
  const temple=createHuntTemple(root);
  root.add(body);
  scene.add(root);
  const timeline=createEvolutionTimeline();
  const paintGrowth=createGrowthEffects(body);
  let lastAge,shape;
  const normal=createHuntInsect('normal'),rare=createHuntInsect('rare');
  normal.add(makeInsectShield(false));
  rare.add(makeInsectShield(true));
  const badge = mesh(new CircleGeometry(.71, 28), 0xffd071);
  badge.position.set(0, .58, -.79);
  rare.add(badge);
  const templates = new Map([
    ["normal", normal], ["rare", rare], ["bee", createHuntInsect("bee")], ["boss", bossActor(createHuntInsect("boss"))], ["clock", clockActor()]
  ]);
  for (const template of templates.values()) {
    template.visible = false;
    root.add(template);
  }

  const tongue = new Group();
  tongue.name = "arena-tongue";
  tongue.visible = false;
  root.add(tongue);
  const pink = new MeshBasicMaterial({ color: 0xf27f96 });
  const length = 12;
  const tube = new CylinderGeometry(1, 1, 1, 10);
  for (let i = 0; i < length; i++) tongue.add(new Mesh(tube, pink));
  const tip = new Mesh(new SphereGeometry(1, 12, 10), pink);
  tongue.add(tip);

  const live = new Map();
  const fadedMaterials = new Map();
  const available = new Map([...templates.keys()].map(kind => [kind, []]));
  const seen = new Set();
  const world = new Vector3();
  const direction = new Vector3();
  const up = new Vector3(0, 1, 0);
  const origin = new Vector3();
  const end = new Vector3();
  const next = new Vector3();
  const prev = new Vector3();
  const dist = new Vector3();
  const forward = new Vector3();
  let size;
  const gaze = createGeckoGaze();
  let active = false;

  function ray(x, y) {
    return direction.set(x * 2 / size.width - 1, 1 - y * 2 / size.height, .4)
      .unproject(camera).sub(camera.position);
  }

  function point(x, y, z, out) {
    const vector = ray(x, y);
    return out.copy(camera.position).addScaledVector(vector, (z - camera.position.z) / vector.z);
  }

  function scaleFor(z, pixels) {
    const depth = (z - camera.position.z) / forward.z;
    return 2 * depth * Math.tan(camera.fov * Math.PI / 360) * pixels / size.height;
  }

  function paintOpacity(actor, opacity = 1) {
    if (opacity === 1 && !actor.translucent) return;
    if (!actor.meshParts) {
      actor.meshParts = [];
      actor.node.traverse(node => { if (node.isMesh) actor.meshParts.push([node, node.material]); });
    }
    actor.translucent = opacity < 1;
    for (const [node, original] of actor.meshParts) {
      if (opacity === 1) {
        node.material = original;
        continue;
      }
      let material = fadedMaterials.get(original);
      if (!material) {
        material = original.clone();
        material.transparent = true;
        material.depthWrite = false;
        fadedMaterials.set(original, material);
      }
      material.opacity = original.opacity * opacity;
      node.material = material;
    }
  }

  function disposeFades() {
    for (const material of fadedMaterials.values()) material.dispose();
    fadedMaterials.clear();
  }

  function release(target, actor) {
    paintOpacity(actor);
    actor.node.visible = false;
    available.get(target.kind).push(actor);
    live.delete(target);
  }

  function paintTarget(target, x, y, time, reduced, factor = 1, pose, opacity = 1) {
    let actor = live.get(target);
    if (!actor) {
      const pool = available.get(target.kind);
      actor = pool.pop();
      if (!actor) {
        const node = templates.get(target.kind).clone();
        node.traverse(mesh => { mesh.castShadow = false; mesh.receiveShadow = false; });
        root.add(node);
        const shield = node.getObjectByName("insect-shield");
        actor = { node, wings: rig(node, "fly-wing"), pips: node.children.filter(part => part.userData.bossPip),
          shield, crack: shield?.getObjectByName("shield-crack") };
      }
      live.set(target, actor);
    }
    const { node, wings, pips } = actor;
    paintOpacity(actor, opacity);
    seen.add(target);
    const depth = .64 + Math.sin(target.phase || 0) * .09;
    const z = pose ? depth + (origin.z - depth) * pose.pull : depth;
    const scale = scaleFor(z, (pose?.pixels ?? 53 * size.visualScale * target.scale) * factor);
    point(x, y, z, node.position);
    node.position.y -= scale * .53;
    node.visible = factor > .04;
    node.scale.setScalar(scale);
    if (target.kind === "clock") {
      node.quaternion.copy(camera.quaternion);
      return;
    }
    const roll = reduced ? 0 : Math.cos((target.age ?? 0) * (target.waveSpeed ?? 3) + target.phase);
    const yaw = target.flight ? Math.cos(target.heading) : target.direction;
    const pitch = target.flight ? Math.sin(target.heading) : 0;
    node.rotation.set(pose?.pitch ?? -.08 + pitch * .54, pose?.yaw ?? yaw * .83, pose?.roll ?? roll * .10 * yaw);
    paintInsectShield(actor.shield, actor.crack, target, time, reduced);
    for (const pip of pips) pip.visible = pip.userData.bossPip <= target.hitsLeft;
    const flap = reduced ? 0 : Math.sin(time * 56 + target.phase) * (pose?.flapping ?? 1);
    for (const wing of wings) {
      wing.node.rotation.x = wing.rotation.x + flap * .31;
      wing.node.rotation.z = wing.rotation.z - flap * .35 * wing.node.userData.direction;
    }
  }

  function paintTongue(amount) {
    tongue.visible = amount > 0;
    if (!tongue.visible) return;
    prev.copy(origin);
    const radius = scaleFor(origin.z, clamp(size.height * .007, 3.5, 8));
    for (let i = 0; i < length; i++) {
      const t = (i + 1) / length;
      next.lerpVectors(origin, end, t);
      // Bow towards the camera so the tongue clears the upper lip and snout.
      const arc = Math.sin(t * Math.PI) * amount;
      next.y += arc * .09;
      next.lerp(camera.position, arc * .16);
      const segment = tongue.children[i];
      segment.position.lerpVectors(prev, next, .5);
      dist.subVectors(next, prev);
      const segmentLength = dist.length();
      if (segmentLength > .0001) segment.quaternion.setFromUnitVectors(up, dist.multiplyScalar(1 / segmentLength));
      const width = radius * (1 - t * .39);
      segment.scale.set(width, segmentLength + width * .25, width);
      prev.copy(next);
    }
    tip.position.copy(end);
    tip.scale.setScalar(radius * 1.31);
  }

  return {
    start() {
      active = true;
      root.visible = true;
      model.visible = false;
      timeline.reset();
      lastAge = undefined;
      gaze.reset();
    },
    resultHero() {
      const hero = originalHero.clone();
      hero.position.set(0, 0, 0);
      hero.rotation.set(0, 0, 0);
      hero.scale.setScalar(1);
      hero.visible = true;
      return hero;
    },
    setResult(ended) {
      body.visible = !ended;
      if (!ended) gaze.reset();
    },
    stop() {
      active = false;
      body.visible = true;
      root.visible = false;
      model.visible = true;
      for (const [target, actor] of live) release(target, actor);
      disposeFades();
    },
    draw(engine, layout, time, reduceDecor, welcome, pointer) {
      if (!active) return;
      size = layout;
      camera.updateMatrixWorld();
      camera.getWorldDirection(forward);
      const preview=Boolean(welcome);
      const wide=size.width/size.height>1.05;
      const centerX=preview && wide ? .71 : .5;
      const feetY=preview?(wide ? .831 : .908):(size.feetY??size.height*.917)/size.height;
      const footZ=1.03;
      point(size.width*centerX,size.height*feetY,footZ,body.position);
      temple.draw(camera,size,reduceDecor?0:time,centerX,feetY,preview);
      const {age,progress:growth}=timeline.update(engine.level,engine.elapsed,reduceDecor);
      const changedShape=age!==lastAge;
      lastAge=age;
      if(changedShape||!shape)shape=hunter.pose(age);
      paintGrowth(growth,age,shape.accent,engine.elapsed,reduceDecor);
      const height=preview?Math.min(size.height*(wide ? .652 : .415),size.width*(wide ? .475 : .835)):Math.min(size.height*.216,size.width*.472);
      const base=scaleFor(footZ,height)*(preview?1:shape.stature)/2.46;
      const bounce = Math.sin(Math.PI * clamp((growth - .08) / .79, 0, 1));
      body.position.y += bounce * base * .079;
      const swallow = welcome?.progress ?? 0;
      const gulp = Math.sin(Math.PI * introStep(.72, 1, swallow));
      const gape = introStep(.06, .26, swallow) * (1 - introStep(.74, .91, swallow));
      const swell = reduceDecor ? 0 : Math.sin(time * 2.55) * .014;
      body.scale.set(base * (1 - swell * .4 + gulp * .09), base * (1 + swell - gulp * .055), base * (1 + gulp * .08));
      body.rotation.y = preview ? -.118 : -.047;
      const stageTargets = engine.targets;
      const rain = engine.insectRain;
      const flightTime = rain?.phase === BONUS_FREEZE ? rain.frozenAt : welcome ? time : engine.elapsed;
      const opacity = rain?.phase === LEVEL_TRANSITION ? rain.opacity : 1;
      let look = engine.shot?.impact ?? (!pointer ? engine.shot : null);
      if (!welcome && !pointer && !look) for (const target of stageTargets) {
        if (!target.hidden && (!look || Math.abs(target.x - engine.width / 2) < Math.abs(look.x - engine.width / 2))) look = target;
      }
      const target = welcome?.progress != null
        ? { x: size.width / 2, y: size.height / 2 }
        : look ? { x: size.toScreenX(look.x), y: size.toScreenY(look.y) } : pointer;
      if (engine.state !== "paused" && body.visible) {
        head.getWorldPosition(next).project(camera);
        const center = { x: (next.x + 1) * size.width / 2, y: (1 - next.y) * size.height / 2 - height * .075 };
        gaze.sample(target, center, size.width, size.height, time * 1000, reduceDecor);
      }
      const { x: gazeX, y: gazeY } = gaze.direction;
      const happy = engine.shot ? 0 : Math.sin(Math.PI * clamp((growth - .38) / .62, 0, 1));
      const headFollow = reduceDecor ? 0 : 1;
      const greeting = preview && welcome.progress == null && !reduceDecor
        ? Math.max(0, Math.sin(welcome.elapsed * 1.84)) ** 2 : 0;
      const pitch = -.136 - .1 * happy - .18 * gape + .08 * gulp;
      head.rotation.set(pitch + gazeY * .09 * headFollow, (preview ? .188 : .044) + gazeX * .24 * headFollow,
         .101 - gazeX * .043 * headFollow + greeting * .078);
      const blink = reduceDecor ? 0 : Math.max(0, 1 - Math.abs((time % 4.72) - 3.82) / .112);
      const progress = engine.shotProgress;
      const [launch, reach, retracted] = engine.tongueTiming;
      const hunting = clamp(Math.min(progress / launch, (1 - progress) / (1 - retracted)), 0, 1);
      const open = Math.max(engine.shot ? 0 : .26, happy * .6, hunting, gape);
      hunter.animate(reduceDecor ? 0 : time, open, blink, gazeX, gazeY, greeting);
      mouth.getWorldPosition(origin);
      let welcomeMouth;
      if (welcome) {
        next.copy(origin).project(camera);
        welcomeMouth = { x: (next.x + 1) * size.width / 2, y: (1 - next.y) * size.height / 2 };
      }

      seen.clear();
      for (const [index, target] of stageTargets.entries()) {
        if (target.hidden) continue;
        const x = size.toScreenX(target.x);
        const y = size.toScreenY(target.y);
        if (welcome) {
          const pose = introFlyPose(index, { x, y, scale: target.scale, direction: target.direction }, size, welcome, welcomeMouth);
          if (pose.scale > .04) paintTarget(target, pose.x, pose.y, time, reduceDecor, pose.scale, pose);
        } else {
          const margin = 53 * size.visualScale;
          if (x >= -margin && x <= size.width + margin) {
            paintTarget(target, x, y, flightTime, reduceDecor, 1, undefined, target.bonus ? opacity : 1);
          }
        }
      }
      tongue.visible = false;
      if (welcome?.progress != null) {
        const card = paintIntroCard(welcome.card, size, welcomeMouth, swallow, welcome);
        const reach = introStep(.06, .24, swallow);
        const extension = reach * (1 - introStep(.25, .79, swallow));
        point(card.x, card.y, .66 + (origin.z - .66) * card.pull, world);
        end.lerpVectors(origin, world, reach);
        paintTongue(extension);
      } else if (engine.shot) {
        const { x, y, target, impact = target } = engine.shot;
        const extension = clamp(Math.min((progress - launch) / (reach - launch),
          (retracted - progress) / (retracted - reach)), 0, 1);
        if (impact) {
          point(size.toScreenX(x), size.toScreenY(y), .64 + Math.sin(impact.phase || 0) * .09, world);
        } else {
          const aimX = (x - engine.mouth.x) * size.xScale;
          const aimY = (y - engine.mouth.y) * size.yScale;
          end.copy(origin).project(camera);
          point((end.x + 1) * size.width / 2 + aimX, (1 - end.y) * size.height / 2 + aimY, origin.z, world);
        }
        end.lerpVectors(origin, world, extension);
        paintTongue(extension);
        if (target && progress < retracted) {
          const attached = progress >= reach;
          next.copy(attached ? end : world).project(camera);
          paintTarget(target, (next.x + 1) * size.width / 2, (1 - next.y) * size.height / 2,
            time, reduceDecor, attached ? Math.min(1, extension / .34) : 1);
        }
      }
      for (const [target, actor] of live) if (!seen.has(target)) release(target, actor);
      if (opacity === 1 && fadedMaterials.size) disposeFades();
      return changedShape;
    }
  };
}
