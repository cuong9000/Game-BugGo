import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createOriginalGame, replayClassic } from "../classic-replay.mjs";
import { recordClassic } from "../test-support/record-classic.mjs";

test("the game script matches the supplied ZIP byte for byte", async () => {
  const source = await readFile(new URL("../public/game-original.js", import.meta.url));
  assert.equal(createHash("sha256").update(source).digest("hex"), "22b2c0af291bafc2f09c6f6bab98673adf128e1e1a845eeb82b63dc03c4fa41a");
});

test("the original starts immediately with 45 seconds and four flies, then follows the original hit rules", () => {
  const game = createOriginalGame(() => .5);
  game.start();
  assert.equal(game.read().state, "playing");
  assert.equal(game.read().remaining, 45);
  const start = game.read().targets;
  assert.equal(start.length, 4);
  game.attempt(start[0].x, start[0].y);
  assert.equal(game.read().score, 10);
  game.attempt(start[1].x, start[1].y);
  assert.equal(game.read().score, 10);
  game.update(.24);
  game.attempt(0, 0);
  assert(Math.abs(Math.hypot(game.read().shot.x - 163, game.read().shot.y - 732) - 90) < 1e-9);
  assert.equal(game.read().score, 10);
});

test("rare flies and clocks retain the original rewards", () => {
  const game = createOriginalGame(() => .1);
  game.start();
  game.update(1.3);
  const rare = game.read().targets.find(target => target.kind === "rare");
  assert(rare);
  game.attempt(rare.x, rare.y);
  assert.equal(game.read().score, 30);
  while (game.read().elapsed < 15) game.update(.25);
  const clock = game.read().targets.find(target => target.kind === "clock");
  assert(clock);
  const before = game.read().remaining;
  game.attempt(clock.x, clock.y);
  assert.equal(game.read().remaining, before + 5);
  assert.equal(game.read().score, 30);
});

test("score replay runs the same script and rejects incomplete and overlapping input", () => {
  const trace = recordClassic();
  const replay = replayClassic(trace);
  assert.equal(replay.score, 10);
  assert.equal(replay.caught, 1);
  assert(Math.abs(replay.seconds - 45) < .02);
  assert.equal(replayClassic({ ...trace, frames: trace.frames.slice(0, -2) }), null);
  assert.equal(replayClassic({ ...trace, rolls: trace.rolls.slice(1) }), null);
  assert.equal(replayClassic({ ...trace, shots: [...trace.shots, [1, 10, 10, 375, 812]] }), null);
});
