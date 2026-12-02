import assert from "node:assert/strict";
import test from "node:test";
import { FLIGHT, SHIELD } from "../public/gameplay/insect-config.js";
import { addShield, createFlightInsect, sampleInsectScale, stepFlight } from "../public/gameplay/insect-flight.js";
import { LEVELS } from "../public/gameplay/levels.js";
import { createProgression } from "../public/gameplay/progression.js";
import { seededRandom, SHOT_TICKS, TONGUE_TIMING } from "../public/gameplay/round-state.js";

test("flight covers eight entries and adds curved, wave, zigzag and wandering paths without scale drift", () => {
  const random = seededRandom(323);
  const entries = new Set();
  const paths = new Set();
  for (let i = 0; i < 180; i++) {
    const t = createFlightInsect(random, ["normal","rare","bee"][i % 3], LEVELS[9], 10);
    const dx = t.x < 17 ? 1 : t.x > 358 ? -1 : 0;
    const dy = t.y < FLIGHT.top + 17 ? 1 : t.y > FLIGHT.bottom - 17 ? -1 : 0;
    entries.add(dx + "," + dy);
    paths.add(t.flight.path);
    const size = t.scale;
    let steps = 1;
    while (!stepFlight(t)) {
      assert.equal(t.scale, size);
      assert.ok(Number.isFinite(t.x + t.y + t.heading));
      assert.ok(steps++ < 2000);
    }
    assert.ok(t.age >= FLIGHT.minimumSeconds);
  }
  assert.equal(entries.size, 8);
  assert.deepEqual([...paths].sort(), ["curve","straight","wander","wave","zigzag"]);
  const counts = [0,0,0,0,0];
  for (let i=0; i<10000; i++) {
    const size = sampleInsectScale(random);
    assert.ok(size >= .65 && size <= 1.50);
    counts[[.80,.95,1.10,1.30,1.51].findIndex(upper => size < upper)]++;
  }
  for (const [index, expected] of [1000,2000,3500,2500,1000].entries()) {
    assert.ok(Math.abs(counts[index] - expected) < 145);
  }
});

test("shield odds and durability follow each level for normal and golden flies only", () => {
  for (let level=1; level<=10; level++) {
    for (const [index, kind] of ["normal","rare"].entries()) {
      const target = { kind };
      const rate = SHIELD.odds[level-1][index];
      addShield(target,level,()=>rate);
      assert.equal(Boolean(target.hasShield),false);
      addShield(target,level,()=>rate/2);
      assert.equal(Boolean(target.hasShield),level>=3);
      if (level>=3) assert.deepEqual([target.shieldHP,target.maxShieldHP],[index+1,index+1]);
    }
    for (const kind of ["bee","boss"]) {
      const target = {kind};
      addShield(target,level,()=>0);
      assert.equal(Boolean(target.hasShield),false);
    }
  }
});

function fixture(kind) {
  const round = createProgression(276);
  const prey = createFlightInsect(seededRandom(8), kind,LEVELS[2],3,{startX:180});
  addShield(prey,3,()=>0);
  round.targets.splice(0, round.targets.length, prey);
  return {round,prey};
}
const contactTick = Math.round(SHOT_TICKS * TONGUE_TIMING[1]);

test("shield damage awaits tongue contact and awards points only after a separate capture", () => {
  for (const [kind, hp, value] of [["normal",1,10],["rare",2,30]]) {
    const {round,prey} = fixture(kind);
    const first = round.targets[0];
    const snack = {kind:"normal",x:75,y:320,scale:1,hidden:false,direction:1,speed:0,
      phase:0,age:0,baseY:320,amplitude:0,waveSpeed:4,boostUntil:0};
    round.targets.push(snack);
    round.aim(snack.x,snack.y);
    round.step(SHOT_TICKS);
    assert.equal(round.combo,1);
    assert.ok(round.targets.includes(first));
    const meal = round.aim(prey.x,prey.y);
    assert.equal(meal.kind,"shield");
    round.step(contactTick-1);
    assert.equal(prey.shieldHP,hp);
    assert.equal(round.aim(prey.x,prey.y),null);
    const before = [prey.x,prey.y];
    round.step();
    assert.equal(prey.shieldHP,hp-1);
    assert.notDeepEqual([prey.x,prey.y],before);
    assert.equal(round.effects.at(-1).broken,hp===1);
    assert.equal(round.score,10);
    assert.equal(round.caught,1);
    assert.equal(round.combo,1);
    round.step(SHOT_TICKS-contactTick);
    assert.equal(prey.shieldHP,hp-1);
    if (hp===2) {
      assert.equal(round.aim(prey.x,prey.y).kind,"shield");
      round.step(SHOT_TICKS);
      assert.equal(prey.shieldHP,0);
      assert.equal(round.effects.at(-1).broken,true);
      assert.equal(round.score,10);
    }
    assert.equal(prey.hasShield,false);
    assert.ok(round.targets.includes(prey));
    assert.equal(round.aim(prey.x,prey.y).kind,kind);
    assert.equal(round.score,10+value);
    assert.equal(round.caught,2);
    assert.equal(round.combo,2);
  }
});

test("a fly that evades the contact point takes no damage", () => {
  const {round,prey} = fixture("rare");
  assert.equal(round.aim(prey.x,prey.y).kind,"shield");
  prey.flight.x += 75;
  round.step(SHOT_TICKS);
  assert.equal(prey.shieldHP,2);
  assert.equal(round.effects.length,0);
  assert.equal(round.score,0);
});
