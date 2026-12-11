import { FIELD, TICK_RATE } from "./round-state.js";
import { LEVELS } from "./levels.js";
import { FLIGHT, SHIELD } from "./insect-config.js";
import { createFlightInsect, stepFlight } from "./insect-flight.js";

const behaviours = {
  calm: { amplitude: [3, 12], wave: [1.4, 2.4] },
  wave: { amplitude: [24, 41], wave: [2.15, 3.5] },
  fast: { amplitude: [10, 24], wave: [2.5, 4] },
  group: { amplitude: [13, 22], wave: [2.1, 2.9] },
  hide: { amplitude: [7, 15], wave: [2, 3.1] },
  dodge: { amplitude: [14, 26], wave: [2.1, 3.5] }
};
const mixedPatterns = ["wave", "fast", "hide", "dodge", "group"];

export function createSpawnManager(random, firstConfig, modern = false, configurations = LEVELS) {
  const targets = [];
  let nextSpawn = 55;
  let nextClock = 14 * TICK_RATE;
  let bossSpawned = false;
  const between = ([low, high]) => low + (high - low) * random();

  function spawn(config, kind, pattern, placement = {}) {
    const direction = placement.direction ?? (random() < .5 ? 1 : -1);
    const params = behaviours[pattern];
    const baseY = placement.y ?? between(pattern === "hide" ? [443, 516] : [195, 566]);
    const scale = kind === "normal" ? between(config.size) : { rare: .88, bee: .98, clock: .83, boss: 1.53 }[kind];
    const x = placement.x ?? (direction > 0 ? -32 : FIELD.width + 32);
    const target = {
      kind, pattern, x, y: baseY, baseY, scale, direction,
      speed: placement.speed ?? between(config.speed),
      amplitude: between(params.amplitude), waveSpeed: between(params.wave),
      phase: placement.phase ?? random() * Math.PI * 2,
      age: 0, hidden: false, dodged: false, boostUntil: 0,
      hitsLeft: kind === "boss" ? 3 : 0
    };
    targets.push(target);
    return target;
  }

  function cycle(config) {
    const pattern = config.pattern === "mix" ? mixedPatterns[Math.floor(random() * mixedPatterns.length)] : config.pattern;
    const count = Math.min(pattern === "group" ? 3 : 1, config.limit - targets.length);
    if (count < 1) return;
    if (modern) {
      const level = configurations.indexOf(config) + 1;
      const rareShare = level === 3 ? SHIELD.level3GoldenShare : config.rare;
      for (let i = 0; i < count; i++) {
        const roll = random();
        const kind = roll < config.bee ? "bee" : roll < config.bee + rareShare ? "rare" : "normal";
        targets.push(createFlightInsect(random, kind, config, level, { pattern: kind === "normal" ? pattern : undefined }));
      }
      return;
    }
    const direction = random() < .5 ? 1 : -1;
    const lane = between([246, 470]);
    const groupedSpeed = pattern === "group" ? between(config.speed) : undefined;
    const phase = pattern === "group" ? random() * Math.PI * 2 : undefined;
    for (let i = 0; i < count; i++) {
      const chance = random();
      const kind = chance < config.bee ? "bee" : chance < config.bee + config.rare ? "rare" : "normal";
      const movement = kind === "bee" ? "wave" : kind === "rare" ? "fast" : pattern;
      let entry;
      if (pattern === "group") {
        entry = { direction, x: direction > 0 ? -12 - i * 19 : FIELD.width + 12 + i * 19,
          y: lane + (i - 1) * 52, speed: groupedSpeed, phase };
      } else if (kind === "rare") {
        entry = { direction, x: direction > 0 ? between([27, 62]) : FIELD.width - between([27, 62]) };
      }
      spawn(config, kind, movement, entry);
    }
  }

  for (let i = 0; i < 4; i++) {
    const x = 62 + i * 78;
    if (modern) targets.push(createFlightInsect(random, "normal", firstConfig, 1, { startX: x }));
    else spawn(firstConfig, "normal", "calm", { x });
  }

  return {
    targets,
    remove(target) { targets.splice(targets.indexOf(target), 1); },
    addBoss(config) {
      if (bossSpawned) return;
      bossSpawned = true;
      if (targets.length >= config.limit) targets.pop();
      spawn(config, "boss", "wave", { x: FIELD.width / 2, y: 307, speed: 86 });
    },
    dodge(target, tick) {
      target.dodged = true;
      if (target.flight) {
        target.flight.evade = FLIGHT.dodgeTicks;
        return;
      }
      target.direction *= -1;
      target.x += target.direction * 26;
      target.boostUntil = tick + 35;
    },
    step(tick, config) {
      for (let i = targets.length - 1; i >= 0; i--) {
        const target = targets[i];
        if (target.flight) {
          if (stepFlight(target)) targets.splice(i, 1);
          continue;
        }
        target.age += 1 / TICK_RATE;
        const multiplier = tick < target.boostUntil ? 1.36 : 1;
        target.x += target.direction * target.speed * multiplier / TICK_RATE;
        target.y = target.baseY + Math.sin(target.age * target.waveSpeed + target.phase) * target.amplitude;
        if (target.kind === "boss") {
          if (target.x < 48 || target.x > FIELD.width - 48) {
            target.x = Math.max(48, Math.min(FIELD.width - 48, target.x));
            target.direction *= -1;
          }
          continue;
        }
        target.hidden = target.pattern === "hide" && target.x > 127 && target.x < 197;
        if (target.x < -54 || target.x > FIELD.width + 54 ||
          (target.kind === "rare" && target.age >= 2.20)) targets.splice(i, 1);
      }
      if (nextClock <= tick && targets.length < config.limit) {
        spawn(config, "clock", "calm", { speed: 66 });
        nextClock += 15 * TICK_RATE;
      }
      if (nextSpawn <= tick) {
        cycle(config);
        nextSpawn = tick + config.interval;
      }
    }
  };
}
