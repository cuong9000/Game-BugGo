import { createOriginalGame } from "../classic-replay.mjs";

export function recordClassic() {
  const trace = { frames: [], shots: [], rolls: [] };
  const game = createOriginalGame(() => {
    trace.rolls.push(.5);
    return .5;
  });
  game.start();
  const { x, y } = game.read().targets[0];
  trace.shots.push([0, x, y, 375, 812]);
  game.attempt(x, y);
  while (game.read().state === "playing") {
    trace.frames.push(1 / 60);
    game.update(trace.frames.at(-1));
  }
  return trace;
}
