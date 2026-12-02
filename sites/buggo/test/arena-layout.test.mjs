import assert from "node:assert/strict";
import test from "node:test";
import { createOriginalGame } from "../classic-replay.mjs";
import { arenaLayout } from "../public/house/arena-layout.js";

test("responsive aiming maps the same relative hits and misses to the original game", () => {
  for (const [width, height] of [[320, 640], [390, 844], [820, 1180], [568, 320], [844, 390], [1440, 900], [2560, 1080]]) {
    const layout = arenaLayout(width, height, 375, 812);
    const game = createOriginalGame(() => .5);
    game.start();
    const { x, y } = game.read().targets[0];
    game.attempt(layout.toGameX(layout.toScreenX(x)), layout.toGameY(layout.toScreenY(y)));
    assert.equal(game.read().score, 10);
    game.update(.25);
    game.attempt(layout.toGameX(layout.toScreenX(x + 30)), layout.toGameY(layout.toScreenY(y + 46)));
    assert.equal(game.read().score, 10);
    assert.ok(layout.toScreenX(0) >= 0 && layout.toScreenX(375) <= width);
    assert.ok(layout.toScreenY(154) > height * .18 && layout.toScreenY(607) < height * .76);
  }
});
