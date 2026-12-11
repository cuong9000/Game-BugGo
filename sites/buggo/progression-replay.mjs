import {createProgression as createHistoricalProgression} from './public/gameplay/progression-v3.js';
import { createProgression } from "./public/gameplay/progression.js";
import { FIELD, GAME_OVER, MAX_ROUND_TICKS, SHOT_TICKS } from "./public/gameplay/round-state.js";

export function replayProgression(trace, seed, options) {
  if (!trace || !Number.isSafeInteger(trace.ticks) || trace.ticks <= 0 ||
      trace.ticks > MAX_ROUND_TICKS || !Array.isArray(trace.shots) ||
      trace.shots.length > Math.floor(trace.ticks / SHOT_TICKS) + 1) return null;

  const round = options?.hardMode === false ? createHistoricalProgression(seed, options) : createProgression(seed, options);
  let last = -SHOT_TICKS;
  for (const shot of trace.shots) {
    if (!Array.isArray(shot) || shot.length !== 3) return null;
    const [tick, x, y] = shot;
    if (!Number.isSafeInteger(tick) || tick < last + SHOT_TICKS || tick > trace.ticks ||
        !Number.isFinite(x) || x < 0 || x > FIELD.width ||
        !Number.isFinite(y) || y < 0 || y > FIELD.height) return null;
    round.step(tick - round.tick);
    if (round.tick !== tick || !round.aim(x, y)) return null;
    last = tick;
  }
  round.step(trace.ticks - round.tick);
  if (round.state !== GAME_OVER || round.tick !== trace.ticks) return null;
  return { score: round.score, caught: round.caught, seconds: round.elapsed, level: round.level };
}
