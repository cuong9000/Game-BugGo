import assert from "node:assert/strict";
import test from "node:test";
import { createEvolutionTimeline, EVOLUTION_STAGES, GROWTH_SECONDS, stagePose } from "../public/gameplay/evolution-stages.js";

test("ten ages change the proportions of the body, feet, arms, eyes and tail", () => {
  assert.deepEqual(EVOLUTION_STAGES.map(({ accent }) => accent),
    ["#A8D5BA", "#66BB6A", "#2E7D32", "#26C6DA", "#2196F3", "#FBC02D", "#FB8C00", "#E53935", "#8E44AD", "#FFD700"]);
  const stages = EVOLUTION_STAGES.map(({ level }) => stagePose(level));
  assert.ok(stages[0].eyeSize > stages[9].eyeSize);
  for (const part of ["headHeight", "legLength", "armLength", "tailLength", "torsoWidth", "torsoHeight"]) {
    assert.ok(stages.every((pose, index) => index === 0 || pose[part] > stages[index - 1][part]));
  }
  const halfway = stagePose(3.5);
  assert.equal(halfway.tailLength, (stages[2].tailLength + stages[3].tailLength) / 2);
  assert.deepEqual(stagePose(99), stages[9]);
});

test("evolution continues from the current pose when another level arrives mid-animation", () => {
  const motion = createEvolutionTimeline();
  assert.equal(motion.update(1, 0, false).age, 1);
  assert.deepEqual(motion.update(2, 4, false), { age: 1, progress: 0 });
  const mid = { ...motion.update(2, 4 + GROWTH_SECONDS / 2, false) };
  assert.ok(Math.abs(mid.age - 1.5) < 1e-6);
  assert.deepEqual(motion.update(2, 4 + GROWTH_SECONDS / 2, false), mid);
  assert.ok(Math.abs(motion.update(4, 4.5, false).age - 1.5) < 1e-6);
  assert.deepEqual(motion.update(4, 5.5, false), { age: 4, progress: 1 });
});

test("reduced motion applies the profile immediately and a restart returns to the newborn rig", () => {
  const motion = createEvolutionTimeline();
  assert.deepEqual(motion.update(10, 12, true), { age: 10, progress: 1 });
  assert.deepEqual(motion.update(1, 0, false), { age: 1, progress: 1 });
});
