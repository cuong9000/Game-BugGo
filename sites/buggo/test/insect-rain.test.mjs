import assert from "node:assert/strict";
import test from "node:test";
import { BONUS_EXPLOSION, BONUS_FREEZE, BONUS_RAIN, LEVEL_TRANSITION } from "../public/gameplay/insect-rain.js";
import { LEVELS } from "../public/gameplay/levels.js";
import { createProgression } from "../public/gameplay/progression.js";
import { BONUS_BEE_PENALTY, createScoreManager, GAME_OVER, SHOT_TICKS } from "../public/gameplay/round-state.js";
import { replayProgression } from "../progression-replay.mjs";

const priorities = { clock: 4, boss: 3, rare: 2, normal: 1 };
const visible = target => !target.hidden && target.x > 10 && target.x < 365;
const ranked = (targets, weights) => targets.filter(target => visible(target) && weights[target.kind])
  .sort((left, right) => weights[right.kind] - weights[left.kind])[0];

test("bonus penalties deduct at most 20 points from the current event only", () => {
  const scores = createScoreManager();
  scores.catch("normal");
  assert.equal(scores.catch("bee", true), 0);
  assert.equal(scores.catch("rare", true), 30);
  assert.equal(scores.catch("bee", true), -BONUS_BEE_PENALTY);
  assert.equal(scores.bonusScore, 10);
  assert.equal(scores.catch("bee", true), -10);
  scores.catch("rare", true);
  scores.endBonus();
  scores.catch("normal", true);
  assert.equal(scores.catch("bee", true), -10);
  assert.equal(scores.points, 10);
  assert.equal(scores.bonusScore, 30);
  assert.equal(scores.combo, 0);
  assert.equal(scores.caught, 4);
});

test("two timed rains suspend countdown, split score, advance after fade and replay identically", () => {
  const seed = 1986;
  const round = createProgression(seed);
  const shots = [];
  const levels = [];
  const activeBeeHits = [];

  function aim(target) {
    const shot = round.aim(target.x, target.y);
    assert.ok(shot);
    shots.push([shot.tick, shot.x, shot.y]);
    return shot;
  }

  function checkRain(level) {
    levels.push(level);
    const heldTime = round.remaining;
    const gameplayScore = round.gameplayScore;
    const alreadyEarned = round.bonusScore;
    const frozenTargets = round.targets.filter(target => target.kind !== "clock");
    const frozen = frozenTargets.map(({ x,y,age,direction,scale }) => [x,y,age,direction,scale]);
    round.step(33);
    round.pause();
    const pausedAge = round.insectRain.age;
    const pausedTick = round.tick;
    round.step(150);
    assert.equal(round.tick, pausedTick);
    assert.equal(round.insectRain.age, pausedAge);
    round.resume();
    assert.equal(round.state, BONUS_FREEZE);
    assert.equal(round.aim(100,300), null);
    round.step(199 - round.insectRain.age);
    assert.deepEqual(round.targets.filter(target => target.kind !== "clock").map(({ x,y,age,direction,scale }) =>
      [x,y,age,direction,scale]), frozen);
    assert.equal(round.remaining, heldTime);
    assert.equal(round.level, level);
    round.step();
    assert.equal(round.state, BONUS_EXPLOSION);
    assert.ok(round.insectRain.bursts.length <= frozenTargets.length);
    assert.ok(round.targets.every(target => target.kind === "clock"));
    assert.equal(round.aim(100,300), null);
    assert.equal(round.gameplayScore, gameplayScore);
    round.step(39);
    assert.equal(round.state, BONUS_EXPLOSION);
    round.step();
    assert.equal(round.state, BONUS_RAIN);
    assert.equal(round.insectRain.bursts.length, 0);

    const seen = new Set();
    const weights = level === 5 ? { rare: 3, bee: 2, normal: 1 } : { rare: 3, normal: 2, bee: 1 };
    for (let i = 0; i < 500; i++) {
      assert.equal(round.state, BONUS_RAIN);
      const active = round.targets.filter(target => target.bonus);
      assert.ok(active.length <= 25);
      assert.ok(active.every(target => !target.hasShield && target.scale >= .65 && target.scale <= 1.50));
      for (const target of active) seen.add(target);
      const target = ranked(active,weights);
      if (!round.shot && target) {
        const before = round.bonusScore;
        const hit = aim(target);
        if (hit.kind === "bee") {
          activeBeeHits.push(before - round.bonusScore);
          assert.equal(before - round.bonusScore, Math.min(BONUS_BEE_PENALTY, before - alreadyEarned));
        } else {
          assert.equal(round.bonusScore - before, hit.kind === "rare" ? 30 : hit.kind === "normal" ? 10 : 0);
        }
      }
      assert.equal(round.remaining, heldTime);
      assert.equal(round.gameplayScore, gameplayScore);
      assert.equal(round.level, level);
      assert.equal(round.score, round.gameplayScore + round.bonusScore);
      round.step();
    }
    assert.ok(seen.size >= 50 && seen.size <= 70);
    assert.ok(new Set(Array.from(seen, target => target.kind)).size === 3);
    assert.ok(Array.from(seen).some(target => target.direction === 1));
    assert.ok(Array.from(seen).some(target => target.direction === -1));
    assert.ok(round.bonusScore > alreadyEarned);
    assert.equal(round.state, LEVEL_TRANSITION);
    round.step(9);
    assert.ok(round.insectRain.opacity < 1 && round.insectRain.opacity > 0);
    assert.equal(round.aim(100,300), null);
    assert.equal(round.remaining, heldTime);
    round.step(9);
    assert.equal(round.state, "playing");
    assert.equal(round.level, level + 1);
    assert.ok(!round.targets.some(target => target.bonus));
    assert.equal(round.insectRain, null);
    assert.equal(round.remaining, Math.min(60, Number((heldTime + LEVELS[level].seconds).toFixed(2))));
    const remaining = round.remaining;
    round.step();
    assert.equal(round.remaining, Number((remaining - .01).toFixed(2)));
  }

  while (round.active) {
    if (round.state === BONUS_FREEZE) {
      checkRain(round.level);
      continue;
    }
    const target = ranked(round.targets, priorities);
    if (target && !round.shot) aim(target);
    round.step();
  }
  assert.deepEqual(levels, [5,9]);
  assert.ok(activeBeeHits.length > 0);
  assert.equal(round.level, 10);
  assert.equal(round.state,GAME_OVER);
  assert.deepEqual(replayProgression({ticks:round.tick,shots},seed), {
    score:round.totalScore,caught:round.caught,seconds:round.elapsed,level:round.level
  });
  const fresh = createProgression(seed);
  assert.equal(fresh.insectRain,null);
  assert.equal(fresh.totalScore,0);
  assert.equal(fresh.level,1);
});


