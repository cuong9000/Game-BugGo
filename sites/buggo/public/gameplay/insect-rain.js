import { FIELD, TICK_RATE } from "./round-state.js";
import { LEVELS } from "./levels.js";
import { LEGACY_RAIN_CONFIG, RAIN_CONFIG } from "./insect-config.js";
import { createFlightInsect, stepFlight } from "./insect-flight.js";

export const BONUS_FREEZE = "BONUS_FREEZE";
export const BONUS_EXPLOSION = "BONUS_EXPLOSION";
export const BONUS_RAIN = "BONUS_RAIN";
export const LEVEL_TRANSITION = "LEVEL_TRANSITION";

const defaultScale = { rare: .88, bee: .98 };

export function createInsectRain(random, targets, modern) {
  const settings = modern ? RAIN_CONFIG : LEGACY_RAIN_CONFIG;
  const event = {
    phase: null, age: 0, frozenAt: 0, opacity: 1, bursts: [],
    freezeTicks: settings.freeze, explosionTicks: settings.explosion, rainTicks: settings.rain
  };
  let gap;
  let kinds = [];
  let next = 0;
  const range = (min, max) => min + (max - min) * random();

  function transition(phase) {
    event.phase = phase;
    event.age = 0;
  }

  function spawn(config) {
    const kind = kinds[next++];
    let active = 0;
    let oldest = -1;
    for (let i = 0; i < targets.length; i++) {
      if (!targets[i].bonus) continue;
      if (oldest < 0) oldest = i;
      active++;
    }
    if (active >= settings.capacity) targets.splice(oldest, 1);
    if (modern) {
      targets.push(createFlightInsect(random, kind, config, LEVELS.indexOf(config) + 1, { bonus: true }));
      return;
    }

    const entry = Math.floor(random() * 4);
    const x = entry === 0 ? 3 : entry === 1 ? FIELD.width - 3 : range(28, FIELD.width - 28);
    const y = entry === 2 ? 155 : range(210, 555);
    const angle = Math.atan2(range(186, 572) - y, range(38, FIELD.width - 38) - x);
    const speed = range(...config.speed) * range(1.2, 2);
    const phase = range(0, Math.PI * 2);
    const vx = Math.cos(angle) * speed;
    targets.push({
      kind, x, y, baseY: y, phase, bonus: true, age: 0, speed, hidden: false,
      direction: vx >= 0 ? 1 : -1, vx, vy: Math.sin(angle) * speed,
      scale: defaultScale[kind] ?? range(...config.size),
      amplitude: range(10, 26), waveSpeed: range(4, 8), lifetime: range(...settings.lifetime)
    });
  }

  function scatter() {
    for (let i = targets.length - 1; i >= 0; i--) {
      const target = targets[i];
      if (!target.bonus) continue;
      if (target.flight) {
        if (stepFlight(target)) targets.splice(i, 1);
        continue;
      }
      target.age += 1 / TICK_RATE;
      target.x += target.vx / TICK_RATE;
      target.baseY += target.vy / TICK_RATE;
      target.y = target.baseY + (Math.sin(target.age * target.waveSpeed + target.phase) - Math.sin(target.phase)) * target.amplitude;
      if (target.age >= target.lifetime || target.x < -31 || target.x > FIELD.width + 31 ||
          target.y < 128 || target.y > 635) targets.splice(i, 1);
    }
  }

  return {
    event,
    start(tick) {
      const [minimum, maximum] = settings.count;
      const count = minimum + Math.floor(random() * (maximum - minimum + 1));
      const bees = Math.round(count * settings.share.bee);
      const rares = Math.round(count * settings.share.rare);
      gap = Math.max(settings.gap[0], Math.min(settings.gap[1], (settings.rain - 1) / (count - 1)));
      kinds = [...Array(count - bees - rares).fill("normal"), ...Array(rares).fill("rare"), ...Array(bees).fill("bee")];
      for (let i = kinds.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
      }
      next = 0;
      event.frozenAt = tick / TICK_RATE;
      event.opacity = 1;
      transition(BONUS_FREEZE);
    },
    step(config) {
      event.age++;
      switch (event.phase) {
        case BONUS_FREEZE:
          if (event.age < settings.freeze) break;
          for (let i = targets.length - 1; i >= 0; i--) {
            const target = targets[i];
            if (target.kind === "clock") continue;
            if (!target.hidden && target.x >= 0 && target.x <= FIELD.width) {
              event.bursts.push({ x: target.x, y: target.y, kind: target.kind, scale: target.scale, shield: target.hasShield });
            }
            targets.splice(i, 1);
          }
          transition(BONUS_EXPLOSION);
          break;
        case BONUS_EXPLOSION:
          if (event.age < settings.explosion) break;
          event.bursts.length = 0;
          transition(BONUS_RAIN);
          spawn(config);
          break;
        case BONUS_RAIN:
          if (event.age >= settings.rain) {
            transition(LEVEL_TRANSITION);
            break;
          }
          scatter();
          if (next < kinds.length && event.age >= Math.floor(next * gap)) spawn(config);
          break;
        case LEVEL_TRANSITION:
          event.opacity = 1 - event.age / settings.fade;
          if (event.age < settings.fade) break;
          for (let i = targets.length - 1; i >= 0; i--) if (targets[i].bonus) targets.splice(i, 1);
          kinds = [];
          transition(null);
          return true;
      }
      return false;
    }
  };
}
