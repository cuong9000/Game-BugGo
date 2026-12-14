import {animateInterior} from "./interior-motion.js";
const clips = {
  breathe(node, t, base, strength) {
    const swell = Math.sin(t * 2.6) * .015 * strength;
    node.scale.set(base.scale.x * (1 - swell * .42), base.scale.y * (1 + swell), base.scale.z * (1 - swell * .31));
  },
  blink(node, t, base) {
    const cycle = ((t % 5.54) + 5.54) % 5.54;
    const blink = Math.max(0, 1 - Math.abs(cycle - 3.76) / .105);
    node.scale.y = base.scale.y * (1 - .90 * blink ** 1.5);
  },
  "gecko-head"(node, t, base, strength) {
    node.rotation.y = base.rotation.y + Math.sin(t * 1.3) * .041 * strength;
    node.rotation.z = base.rotation.z + Math.sin(t * 1.88) * .026 * strength;
  },
  "gecko-gaze"(node, t, base, strength) {
    node.position.x = base.position.x + Math.sin(t * 1.52) * .014 * strength;
    node.position.y = base.position.y + Math.cos(t * 1.16) * .008 * strength;
  },
  "gecko-tail"(node, t, base, strength) {
    node.rotation.y = base.rotation.y + Math.sin(t * 2.09 - .52) * .058 * strength;
  },
  "fly-bob"(node, t, base, strength) {
    node.position.y = base.position.y + Math.sin(t * 3.23) * .084 * strength;
    node.position.x = base.position.x + Math.sin(t * 1.67) * .075 * strength;
    node.rotation.z = base.rotation.z + Math.cos(t * 1.89) * .064;
  },
  "fly-wing"(node, t, base, strength, direction) {
    node.rotation.x = base.rotation.x + Math.sin(t * 40) * .25 * strength;
    node.rotation.z = base.rotation.z + Math.sin(t * 40) * .29 * -direction * strength;
  },
  "ant-walk"(node, t, base, strength) {
    node.position.x = base.position.x + Math.sin(t * 1.8) * .13 * strength;
    node.position.y = base.position.y + Math.abs(Math.sin(t * 6.4)) * .016 * strength;
    node.rotation.y = base.rotation.y + Math.cos(t * 1.8) * .088;
  },
  "ant-leg"(node, t, base, strength, direction) {
    node.rotation.x = base.rotation.x + Math.sin(t * 11.5) * .16 * direction * strength;
  },
  "spider-leg"(node, t, base, strength, direction) {
    node.rotation.z = base.rotation.z + Math.sin(t * 4.7) * .073 * direction * strength;
  },
  "orchard-sway"(node,t,base) {
    const breeze = Math.sin(t*.83)+.33*Math.sin(t*1.91);
    node.rotation.z = base.rotation.z + .014*breeze;
    node.rotation.x = base.rotation.x + .009*Math.cos(t*.79);
  },
  "tree-sway"(node, t, base) {
    node.rotation.z = base.rotation.z + Math.sin(t * 1.02) * .062;
    node.rotation.x = base.rotation.x + Math.cos(t * .78) * .042;
  },
  cloud(node, t, base) {
    node.position.x = base.position.x + Math.sin(t * .112) * .88;
    node.position.y = base.position.y + Math.sin(t * .26) * .14;
  }
};

export function createAmbient(model) {
  const tracks = [];
  const phases = new WeakMap();
  model.traverse(node => {
    const kind = node.userData.motion;
    const run = kind?.startsWith("decor-") ? (item,t)=>animateInterior(item,kind,t) : clips[kind];
    if (!run) return;
    let owner = node.parent;
    while (owner && !owner.name.startsWith("characters-")) owner = owner.parent;
    let phase = /^decor-(drop|ripple)$/.test(kind) ? 0 : tracks.length * 1.618;
    if (node.userData.motion === "fly-wing" || node.userData.motion === "blink") {
      const group = phases.get(node.parent) ?? new Map();
      phase = group.get(node.userData.motion) ?? phase;
      group.set(node.userData.motion, phase);
      phases.set(node.parent, group);
    }
    tracks.push({
      node, run, phase,
      room: owner?.name.slice("characters-".length),
      direction: node.userData.direction ?? 1,
      position: node.position.clone(),
      rotation: node.rotation.clone(),
      scale: node.scale.clone()
    });
  });
  let time = 0;
  return {
    update(delta, focus) {
      time += Math.min(delta, .085);
      for (const track of tracks) {
        const strength = track.room && track.room === focus ? 1.46 : 1;
        track.run(track.node, time + track.phase, track, strength, track.direction);
      }
    },
    reset() {
      for (const track of tracks) {
        track.node.position.copy(track.position);
        track.node.rotation.copy(track.rotation);
        track.node.scale.copy(track.scale);
      }
    }
  };
}
