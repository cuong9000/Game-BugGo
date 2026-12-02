import assert from "node:assert/strict";
import test from "node:test";
import { createLevelManager, LEVELS } from "../public/gameplay/levels.js";
import { createProgression } from "../public/gameplay/progression.js";
import { BEE_PENALTY_SECONDS, createScoreManager, createTimerManager, SHOT_TICKS } from "../public/gameplay/round-state.js";
import { createSpawnManager } from "../public/gameplay/spawn.js";
import { replayProgression } from "../progression-replay.mjs";

const priority = { clock: 4, boss: 3, rare: 2, normal: 1 };
function bestTarget(round) {
  return round.targets.filter(target => !target.hidden && target.x > 10 && target.x < 365 && priority[target.kind])
    .sort((left, right) => priority[right.kind] - priority[left.kind])[0];
}

test("level milestones grant cumulative rewards once and survive penalties at the 60-second cap", () => {
  assert.deepEqual(LEVELS.map(rule => [rule.score, rule.seconds]),
    [[0, 0], [100, 10], [250, 10], [450, 10], [700, 15], [1000, 15], [1400, 15], [1900, 20], [2500, 20], [3200, 30]]);
  const levels = createLevelManager();
  const timer = createTimerManager();
  assert.equal(timer.seconds, 45);
  assert.equal(levels.advance(99), null);
  assert.deepEqual(levels.progress(99), { percent: 99, next: 100 });
  const event = levels.advance(460);
  assert.deepEqual(event, { level: 4, reward: 30 });
  assert.equal(timer.add(event.reward), 15);
  assert.equal(timer.seconds, 60);
  assert.equal(timer.add(5), 0);
  assert.equal(timer.add(-BEE_PENALTY_SECONDS), -5);
  assert.equal(timer.seconds, 55);
  timer.add(-52);
  assert.equal(timer.add(-BEE_PENALTY_SECONDS), -3);
  assert.equal(timer.seconds, 0);
  assert.equal(levels.advance(30), null);
  assert.deepEqual(levels.progress(30), { percent: 0, next: 700 });
  assert.equal(levels.advance(460), null);
  assert.equal(levels.level, 4);
  const top = levels.advance(3250);
  assert.equal(top.level, 10);
  assert.deepEqual(levels.progress(3500), { percent: 100, next: null });
});

test("normal and golden prey retain their values, while misses reset the combo", () => {
  const scores = createScoreManager();
  assert.equal(scores.catch("normal"), 10);
  assert.equal(scores.catch("rare"), 30);
  assert.equal(scores.combo, 2);
  scores.catch("normal");
  scores.miss();
  assert.equal(scores.combo, 0);
  assert.equal(scores.points, 50);
  assert.equal(scores.caught, 3);
});

test("spawn profiles use wave, speed, short golden life, groups, hiding and evasion", () => {
  const initial = createSpawnManager(() => .2, LEVELS[0]);
  initial.step(55, LEVELS[1]);
  assert.equal(initial.targets.at(-1).pattern, "wave");
  assert.ok(initial.targets.at(-1).amplitude > initial.targets[0].amplitude);
  initial.step(108, LEVELS[2]);
  assert.ok(initial.targets.at(-1).speed > LEVELS[0].speed[1]);

  const gold = createSpawnManager(() => .2, LEVELS[0]);
  gold.step(55, LEVELS[3]);
  const rare = gold.targets.find(target => target.kind === "rare");
  assert.ok(rare && rare.x > 0);
  for (let tick = 56; tick <= 277; tick++) gold.step(tick, LEVELS[3]);
  assert.ok(!gold.targets.includes(rare));

  const groups = createSpawnManager(() => .82, LEVELS[0]);
  groups.step(55, LEVELS[5]);
  const team = groups.targets.slice(4);
  assert.equal(team.length, 3);
  assert.ok(team.every(target => target.pattern === "group" && target.direction === team[0].direction &&
    target.speed === team[0].speed));
  const hiding = createSpawnManager(() => .82, LEVELS[0]);
  hiding.step(55, LEVELS[6]);
  const shy = hiding.targets.at(-1);
  for (let tick = 56; tick < 250; tick++) {
    hiding.step(tick, LEVELS[6]);
    if (shy.hidden) break;
  }
  assert.equal(shy.hidden, true);
  const side = shy.direction;
  hiding.dodge(shy, 250);
  assert.equal(shy.dodged, true);
  assert.equal(shy.direction, -side);
  assert.equal(shy.boostUntil, 285);
});

test("a deterministic full hunt reaches all levels, awards the boss once and replays exactly", () => {
  const seed = 1986;
  const legacy = { insectRain: false };
  const round = createProgression(seed, legacy);
  const milestones = [];
  const bossHits = [];
  const shots = [];
  const patterns = new Set();
  assert.equal(round.targets.length, 4);
  while (round.state === "playing") {
    for (const target of round.targets) patterns.add(target.pattern);
    assert.ok(round.targets.length <= LEVELS[round.level - 1].limit);
    assert.ok(round.remaining <= 60);
    const target = bestTarget(round);
    if (target) {
      const before = round.score;
      const shot = round.aim(target.x, target.y);
      shots.push([shot.tick, shot.x, shot.y]);
      if (shot.levelUp) {
        milestones.push(shot.levelUp.level);
        assert.equal(shot.levelUp.until - shot.levelUp.tick, 120);
      }
      if (shot.kind === "boss") bossHits.push(round.score - before);
    }
    round.step(target ? SHOT_TICKS : 4);
  }
  assert.deepEqual(milestones, [2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.deepEqual(bossHits, [0, 0, 150]);
  for (const pattern of ["wave", "fast", "group", "hide", "dodge"]) assert.ok(patterns.has(pattern));
  assert.equal(round.remaining, 0);
  assert.equal(round.aim(0, 0), null);
  const trace = { ticks: round.tick, shots };
  const result = { score: round.score, caught: round.caught, seconds: round.elapsed, level: 10 };
  assert.deepEqual(replayProgression(trace, seed, legacy), result);
  assert.equal(replayProgression({ ...trace, ticks: trace.ticks + 1 }, seed, legacy), null);
  assert.equal(replayProgression({ ...trace, shots: [shots[0], shots[0]] }, seed, legacy), null);
});

test("paused and ended rounds freeze, and new rounds start cleanly", () => {
  const round = createProgression(1);
  round.step(100);
  round.pause();
  const flight = round.targets.map(target => [target.x, target.y]);
  round.step(1100);
  assert.equal(round.tick, 100);
  assert.deepEqual(round.targets.map(target => [target.x, target.y]), flight);
  assert.equal(round.aim(62, 300), null);
  round.resume();
  round.step(4500);
  assert.equal(round.state, "GAME_OVER");
  assert.equal(round.tick, 4500);
  assert.equal(round.levelUp, null);
  const restart = createProgression(2);
  assert.deepEqual([restart.level, restart.score, restart.combo, restart.remaining, restart.targets.length], [1, 0, 0, 45, 4]);
});
