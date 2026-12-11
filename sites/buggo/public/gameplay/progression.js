import {HARD_LEVELS} from './hard-config.js';
import { LEVELS, createLevelManager } from "./levels.js";
import { createSpawnManager } from "./spawn.js";
import { BONUS_RAIN, createInsectRain } from "./insect-rain.js";
import { FLIGHT, INSECT_KINDS, SHIELD } from "./insect-config.js";
import { shieldPoint, stepFlight } from "./insect-flight.js";
import { BEE_PENALTY_SECONDS, FIELD, GAME_OVER, SHOT_SECONDS, SHOT_TICKS, TICK_RATE, TONGUE_TIMING,
  createScoreManager, createTimerManager, seededRandom } from "./round-state.js";

const shieldReach = Math.round(SHOT_TICKS * TONGUE_TIMING[1]);

export function createProgression(seed, { insectRain = true, modernInsects = insectRain, hardMode = modernInsects } = {}) {
  const profiles = hardMode ? HARD_LEVELS : LEVELS;
  const levels = createLevelManager(profiles);
  const timer = createTimerManager();
  const scores = createScoreManager();
  const spawns = createSpawnManager(seededRandom(seed), profiles[0], modernInsects, profiles);
  const rain = createInsectRain(seededRandom(seed ^ 0x69bb17), spawns.targets, modernInsects);
  const effects = [];
  let tick = 0;
  let normalTick = 0;
  let state = "playing";
  let shot = null;
  let notice = null;

  function fire(x, y, target, attached = true) {
    shot = { x, y, start: tick / TICK_RATE, tick, target: attached ? target : null, impact: target ?? null };
  }

  function finish() {
    state = GAME_OVER;
    notice = shot = null;
    effects.length = 0;
  }

  function advanceLevel() {
    const levelUp = levels.advance(scores.points);
    if (!levelUp) return;
    notice = { level: levelUp.level, seconds: timer.add(levelUp.reward), tick, until: tick + 120 };
    if (levelUp.level === LEVELS.length) spawns.addBoss(levels.config);
  }

  function touchShield() {
    const { impact, x, y } = shot;
    if (!spawns.targets.includes(impact) || impact.hidden || !impact.hasShield) {
      scores.miss();
      return;
    }
    const contact = shieldPoint(impact);
    const radius = Math.max(SHIELD.contact.minimum, SHIELD.contact.radius * impact.scale);
    if (Math.hypot(contact.x - x, contact.y - y) > radius) {
      scores.miss();
      return;
    }
    const broken = --impact.shieldHP === 0;
    impact.hasShield = !broken;
    impact.shieldTime = tick / TICK_RATE;
    impact.flight.recoil = SHIELD.recoilTicks;
    effects.push({ ...contact, kind: impact.kind, label: broken ? "Vỡ khiên!" : "Nứt khiên!",
      start: impact.shieldTime, scale: impact.scale, shield: true, broken });
  }

  function aim(rawX, rawY) {
    const bonus = rain.event.phase === BONUS_RAIN;
    if (state !== "playing" || shot || (rain.event.phase && !bonus)) return null;
    if (!Number.isFinite(rawX) || !Number.isFinite(rawY)) return null;
    const x = Math.min(FIELD.width, Math.max(0, Math.round(rawX * 100) / 100));
    const y = Math.min(FIELD.height, Math.max(0, Math.round(rawY * 100) / 100));
    let nearest = Infinity;
    let hitRadius = 0;
    let caught = null;
    for (const target of spawns.targets) {
      if (target.hidden || (bonus && !target.bonus)) continue;
      const distance = Math.hypot(target.x - x, target.y - y);
      const radius = modernInsects && INSECT_KINDS.has(target.kind)
        ? Math.max(FLIGHT.hitbox.minimum, FLIGHT.hitbox.radius * target.scale)
        : Math.max(25, 32 * target.scale);
      if (distance <= radius && distance < nearest) {
        caught = target;
        hitRadius = radius;
        nearest = distance;
      }
    }

    if (caught?.pattern === "dodge" && !caught.dodged && nearest > hitRadius * .47) {
      spawns.dodge(caught, normalTick);
      caught = null;
    }

    if (!caught) {
      const { mouth } = FIELD;
      const reach = Math.min(1, 90 / (Math.hypot(x - mouth.x, y - mouth.y) || 1));
      fire(mouth.x + (x - mouth.x) * reach, mouth.y + (y - mouth.y) * reach, null);
      scores.miss();
      return { x, y, tick, kind: "miss" };
    }

    const { kind } = caught;
    if (caught.hasShield) {
      const intercept = { ...caught, flight: { ...caught.flight } };
      for (let step = 0; step < shieldReach; step++) stepFlight(intercept);
      const contact = shieldPoint(intercept);
      fire(contact.x, contact.y, caught, false);
      shot.shieldTick = tick + shieldReach;
      return { x, y, tick, kind: "shield" };
    }
    let label;
    if (kind === "boss" && --caught.hitsLeft > 0) {
      fire(caught.x, caught.y, caught, false);
      label = "Trúng!";
    } else {
      fire(caught.x, caught.y, caught);
      spawns.remove(caught);
      if (kind === "clock") {
        const added = timer.add(5);
        label = added ? "+" + Number(added.toFixed(1)) + "s" : "60s";
      } else if (kind === "bee" && !bonus) {
        timer.add(-BEE_PENALTY_SECONDS);
        scores.miss();
        label = "-" + BEE_PENALTY_SECONDS + "s";
      } else {
        const delta = scores.catch(kind, bonus);
        label = (delta > 0 ? "+" : "") + delta;
      }
    }

    if (!bonus) {
      const level = levels.level;
      if (insectRain && (level === 5 || level === 9) && scores.points >= LEVELS[level].score) {
        notice = null;
        rain.start(tick);
      } else advanceLevel();
    }
    effects.push({ x: caught.x, y: caught.y, kind, label, start: tick / TICK_RATE });
    if (timer.seconds === 0) finish();
    return { x, y, tick, kind, levelUp: notice?.tick === tick ? notice : null };
  }

  return {
    ...FIELD, tongueTiming: TONGUE_TIMING,
    get state() { return state === "playing" ? rain.event.phase ?? state : state; },
    get active() { return state === "playing"; },
    get insectRain() { return rain.event.phase ? rain.event : null; },
    get gameplayScore() { return scores.points; },
    get bonusScore() { return scores.bonusScore; },
    get totalScore() { return scores.points + scores.bonusScore; },
    get score() { return this.totalScore; },
    get caught() { return scores.caught; },
    get combo() { return scores.combo; },
    get level() { return levels.level; },
    get progress() { return levels.progress(scores.points); },
    get remaining() { return timer.seconds; },
    get tick() { return tick; },
    get elapsed() { return tick / TICK_RATE; },
    get targets() { return spawns.targets; },
    get effects() { return effects; },
    get shot() { return shot; },
    get shotProgress() { return shot ? (tick - shot.tick) / TICK_RATE / SHOT_SECONDS : 0; },
    get levelUp() { return notice; },
    aim,
    pause() { if (state === "playing") state = "paused"; },
    resume() { if (state === "paused") state = "playing"; },
    step(steps = 1) {
      if (!Number.isSafeInteger(steps) || steps < 0) return;
      while (steps-- > 0 && state === "playing") {
        tick++;
        if (rain.event.phase) {
          if (rain.step(LEVELS[levels.level - 1])) {
            scores.endBonus();
            advanceLevel();
          }
        } else {
          if (!timer.tick()) {
            finish();
            break;
          }
          spawns.step(++normalTick, levels.config);
        }
        if (shot?.shieldTick === tick) touchShield();
        if (shot && tick - shot.tick >= SHOT_TICKS) shot = null;
        if (notice && tick >= notice.until) notice = null;
        while (effects[0] && tick - effects[0].start * TICK_RATE >= 62 - 1e-7) effects.shift();
      }
    }
  };
}
