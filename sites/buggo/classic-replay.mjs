import { readFileSync } from "node:fs";
import { Script } from "node:vm";

// Replay the supplied source with stubbed rendering and the browser's original inputs.
const script = new Script(readFileSync(new URL("./public/game-original.js", import.meta.url), "utf8") + `
  ;({ start, update, attempt, read: () => ({ state, score, shot, elapsed, remaining, targets }) });
`, { filename: "game-original.js" });

export function createOriginalGame(random) {
  const noop = () => {};
  const drawable = { clearRect: noop, setTransform: noop };
  const box = { left: 0, top: 0, width: 375, height: 812 };
  const elements = new Map();
  const document = {
    addEventListener: noop,
    querySelector(selector) {
      if (!elements.has(selector)) elements.set(selector, {
        addEventListener: noop, focus: noop, setAttribute: noop, classList: { toggle: noop },
        getContext: () => drawable, getBoundingClientRect: () => box
      });
      return elements.get(selector);
    }
  };
  const math = Object.create(Math);
  math.random = random;
  const game = script.runInNewContext({
    Math: math, document, window: { addEventListener: noop }, requestAnimationFrame: noop,
    performance: { now: () => 0 }, localStorage: { getItem: noop, setItem: noop },
    Image: class { naturalWidth = 0; addEventListener() {} }
  });
  return {
    start: game.start, update: game.update, read: game.read,
    attempt(x, y, width = 375, height = 812) {
      Object.assign(box, { width, height });
      game.attempt({ clientX: x, clientY: y, isPrimary: true, button: 0 });
    }
  };
}

export function replayClassic(trace) {
  if (!trace || !Array.isArray(trace.frames) || !trace.frames.length || trace.frames.length > 40_000 ||
      !Array.isArray(trace.rolls) || trace.rolls.length > 1024 ||
      !Array.isArray(trace.shots) || trace.shots.length > 350 ||
      !trace.rolls.every(value => Number.isFinite(value) && value >= 0 && value < 1)) return null;

  let last = -1;
  for (const shot of trace.shots) {
    if (!Array.isArray(shot) || shot.length !== 5) return null;
    const [frame, x, y, width, height] = shot;
    if (!Number.isInteger(frame) || frame <= last || frame >= trace.frames.length ||
        ![x, y, width, height].every(Number.isFinite) || width < 1 || height < 1 ||
        width > 6000 || height > 6000 || x < -1 || y < -1 || x > width + 1 || y > height + 1) return null;
    last = frame;
  }

  let randomIndex = 0;
  const game = createOriginalGame(() => trace.rolls[randomIndex++] ?? 0);
  let shotIndex = 0;
  let caught = 0;
  game.start();
  for (let frame = 0; frame < trace.frames.length; frame++) {
    const dt = trace.frames[frame];
    const before = game.read();
    if (!Number.isFinite(dt) || dt < 0 || dt > 120 || before.state !== "playing") return null;
    const shot = trace.shots[shotIndex];
    if (shot?.[0] === frame) {
      if (before.shot) return null;
      game.attempt(shot[1], shot[2], shot[3], shot[4]);
      if (game.read().score > before.score) caught++;
      shotIndex++;
    }
    game.update(dt);
  }
  const gameResult = game.read();
  if (gameResult.state !== "result" || randomIndex !== trace.rolls.length) return null;
  return { score: gameResult.score, caught, seconds: gameResult.elapsed };
}
