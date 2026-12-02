export const TICK_RATE = 100;
export const START_SECONDS = 45;
export const MAX_SECONDS = 60;
export const BEE_PENALTY_SECONDS = 5;
export const BONUS_BEE_PENALTY = 20;
export const MAX_ROUND_TICKS = 300 * TICK_RATE;
export const SHOT_SECONDS = .24;
export const SHOT_TICKS = SHOT_SECONDS * TICK_RATE;
export const FIELD = Object.freeze({ width: 375, height: 812, mouth: Object.freeze({ x: 163, y: 732 }) });
export const TONGUE_TIMING = Object.freeze([.13, .38, .86]);
export const GAME_OVER = "GAME_OVER";

const values = { normal: 10, rare: 30, boss: 150 };

export function createTimerManager() {
  let remaining = START_SECONDS * TICK_RATE;
  return {
    get seconds() { return remaining / TICK_RATE; },
    tick() { if (remaining > 0) remaining--; return remaining > 0; },
    add(seconds) {
      const change = Math.max(-remaining, Math.min(MAX_SECONDS * TICK_RATE - remaining, seconds * TICK_RATE));
      remaining += change;
      return change / TICK_RATE;
    }
  };
}

export function createScoreManager() {
  let points = 0;
  let earnedBonus = 0;
  let eventBonus = 0;
  let combo = 0;
  let count = 0;
  return {
    get points() { return points; },
    get bonusScore() { return earnedBonus + eventBonus; },
    get combo() { return combo; },
    get caught() { return count; },
    miss() { combo = 0; },
    endBonus() {
      earnedBonus += eventBonus;
      eventBonus = 0;
    },
    catch(kind, bonus = false) {
      if (kind === "bee") {
        const lost = Math.min(BONUS_BEE_PENALTY, eventBonus);
        eventBonus -= lost;
        combo = 0;
        return lost ? -lost : 0;
      }
      const value = values[kind];
      if (bonus) eventBonus += value;
      else points += value;
      combo++;
      count++;
      return value;
    }
  };
}

export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), state | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}
