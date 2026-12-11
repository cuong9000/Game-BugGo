import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { once } from "node:events";
import { test } from "node:test";
import { fakeSupabase } from "../test-support/supabase-fixture.mjs";
import { createBuggo } from "../server.mjs";
import { createTestDatabase } from "../test-support/database.mjs";
import { recordClassic } from "../test-support/record-classic.mjs";
import { PREVIOUS_PROGRESSION_RULES, PRE_HARD_PROGRESSION_RULES, PROGRESSION_RULES, RAIN_PROGRESSION_RULES } from "../public/gameplay/levels.js";
import { createProgression } from "../public/gameplay/progression.js";
import { BEE_PENALTY_SECONDS, GAME_OVER, SHOT_TICKS } from "../public/gameplay/round-state.js";
import { ANT_GAME, ANT_RULES, replayAnt } from "../public/ants/engine.js";
import {Colony as AntV1,ANT_RULES as ANT_V1_RULES} from '../public/ants/engine-v1.js';
import {Colony as AntV2,ANT_RULES as ANT_V2_RULES} from '../public/ants/engine-v2.js';
import { ROACH_GAME, ROACH_RULES, replayRoach } from "../public/cockroach/engine.js";
import { ROACH_RUNNER_RULES, RoachRunner } from "../public/cockroach/runner-engine.js";
import {ROACH_RUNNER_RULES as ROACH_RUNNER_V3_RULES,RoachRunner as RoachRunnerV3} from "../public/cockroach/runner-engine-v3.js";
import { ROACH_RUNNER_RULES as ROACH_RUNNER_V2_RULES, RoachRunner as RoachRunnerV2 } from "../public/cockroach/runner-engine-v2.js";
import { MOSQUITO_GAME, MOSQUITO_RULES, MosquitoGame } from "../public/mosquito/engine.js";
import { MOSQUITO_HEIST_RULES, MosquitoHeist } from "../public/mosquito/heist-engine.js";
import { MOUSE_GAME } from "../public/mouse/engine.js";
import {CHEESE_RACING_RULES} from '../public/mouse/combat-racing.js';
import { CombatRacing, trackPosition } from "../public/mouse/combat-racing.js";
import {CombatRacing as CombatV2} from '../public/mouse/combat-racing-v2.js';
import {CombatRacing as CombatV3,CHEESE_RACING_RULES as CHEESE_V3_RULES} from '../public/mouse/combat-racing-v3.js';
import { SPIDER_GAME, SPIDER_RULES, replaySpider } from "../public/spider/engine.js";
import { loadChapter, SPIDER_LEVELS } from "../public/spider/levels.js";

const player = {
  id: "9c79bd00-45ac-4f64-b9e1-ec2874531e11", sub: "tacke01",
  name: "Tắc Kè", picture: "https://lh3.googleusercontent.com/a/first"
};
const rival = { id: "9c79bd00-45ac-4f64-b9e1-ec2874531e12", sub: "tacke02", name: "Săn Ruồi" };

test("Supabase Google accounts, guest exclusion, replay, high score and calendar ranking", async t => {
  let now = Date.parse("2026-11-30T01:00:00Z");
  const provider = fakeSupabase();
  const database = await createTestDatabase();
  const server = await createBuggo({ database, clock: () => now, supabaseAuth: provider.serverAuth });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;

  provider.connect(base);

  function visitor() {
    const cookies = new Map();
    const request = async function request(path, method = "GET", payload, headers = {}) {
      const response = await fetch(base + "/api/" + path, {
        method,
        headers: {
          cookie: [...cookies.values()].join("; "),
          ...(payload !== undefined ? { "content-type": "application/json" } : {}),
          ...headers
        },
        body: payload === undefined ? undefined : JSON.stringify(payload)
      });
      for (const cookie of response.headers.getSetCookie()) {
        assert.match(cookie, /HttpOnly; SameSite=Lax/);
        const value = cookie.split(";")[0];
        cookies.set(value.split("=")[0], value);
      }
      return { status: response.status, data: await response.json() };
    };
    request.loginGoogle = async profile => {
      const start = await fetch(base + "/api/auth/google", {
        headers: { cookie: [...cookies.values()].join("; ") },
        redirect: "manual"
      });
      assert.equal(start.status, 302);
      for (const value of start.headers.getSetCookie()) {
        const cookie = value.split(";")[0];
        cookies.set(cookie.split("=")[0], cookie);
      }
      const callback = await fetch(provider.grant(start.headers.get("location"), profile), {
        headers: { cookie: [...cookies.values()].join("; ") },
        redirect: "manual"
      });
      assert.equal(callback.status, 302);
      assert.equal(callback.headers.get("location"), "/#/profile");
      for (const value of callback.headers.getSetCookie()) {
        const cookie = value.split(";")[0];
        cookies.set(cookie.split("=")[0], cookie);
      }
      return { status: 200, data: (await request("me")).data };
    };
    return request;
  }

  const a = visitor();
  const b = visitor();
  const { data: guestRound } = await a("rounds", "POST", {});
  const trace = recordClassic();
  assert.equal((await a("scores", "POST", { id: guestRound.id, trace })).status, 401);
  const created = await a.loginGoogle(player);
  assert.equal(created.status, 200);
  assert.equal(created.data.user.name, "Tắc Kè");
  assert.equal(created.data.user.avatarUrl, player.picture);
  assert.equal(created.data.user.email, undefined);
  const { data: round } = await a("rounds", "POST", {});
  assert.equal((await a("scores", "POST", { id: round.id, trace })).status, 422);
  const moved = await b.loginGoogle(rival);
  assert.equal(moved.status, 200);

  now += 45_100;
  assert.equal((await a("scores", "POST", { id: guestRound.id, trace })).status, 403);
  assert.equal((await b("scores", "POST", { id: round.id, trace })).status, 403);
  assert.equal((await a("scores", "POST", { id: round.id, trace: { frames: [], rolls: [], shots: [] } })).status, 422);
  const [first, duplicate] = await Promise.all([
    a("scores", "POST", { id: round.id, trace, score: 99999 }),
    a("scores", "POST", { id: round.id, trace })
  ]);
  assert.equal(first.status, 200);
  assert.equal(duplicate.status, 200);
  assert.deepEqual(first.data, duplicate.data);
  assert.equal(first.data.score, 10);
  assert.equal(first.data.gameId, "hungry-gecko");
  assert.equal(first.data.level, 1);
  assert.ok(first.data.durationMs >= 45_000);
  assert.equal(first.data.playedAt, now);
  assert.deepEqual((await a("scores", "POST", { id: round.id })).data, first.data);
  assert.equal((await a("history")).data.entries.length, 1);
  assert.equal((await a("profile", "PATCH", { name: "Tên giả", avatar: "lake" })).status, 404);
  assert.equal((await a("profile", "PATCH", { name: "Tắc Kè", avatar: "lake" }, { origin: "https://elsewhere.example" })).status, 403);
  assert.deepEqual((await a("leaderboard?period=week")).data.entries.map(e => e.name), ["Tắc Kè"]);
  assert.equal((await b("leaderboard?period=month")).data.me, null);

  const seed = 123;
  const invalidSeed = await a("rounds", "POST", { rules: PROGRESSION_RULES, seed: -1 });
  assert.equal(invalidSeed.status, 400);
  const { data: oldProgressive } = await a("rounds", "POST", { rules: PREVIOUS_PROGRESSION_RULES, seed });
  const { data: progressive } = await a("rounds", "POST", { rules: PROGRESSION_RULES, seed });
  const hunt = createProgression(seed);
  const firstTarget = hunt.targets[0];
  const firstShot = hunt.aim(firstTarget.x, firstTarget.y);
  hunt.step(100);
  const secondTarget = hunt.targets.find(target => target.x > 0 && target.x < 375);
  const secondShot = hunt.aim(secondTarget.x, secondTarget.y);
  hunt.step(4500);
  const playTrace = { ticks: hunt.tick, shots: [firstShot, secondShot].map(({ tick, x, y }) => [tick, x, y]) };
  now += 45_100;
  assert.equal((await a("scores", "POST", { id: progressive.id, trace })).status, 422);
  const progressionScore = await a("scores", "POST", { id: progressive.id, trace: playTrace });
  assert.equal(progressionScore.status, 200);
  assert.equal(progressionScore.data.score, 20);
  assert.equal(progressionScore.data.level, hunt.level);
  assert.equal((await a("scores", "POST", { id: oldProgressive.id, trace: playTrace })).status, 200);
  assert.equal((await a("leaderboard?period=all&rules=" + PREVIOUS_PROGRESSION_RULES)).data.me.score, 20);
  assert.equal((await a("leaderboard?period=all")).data.me.score, 10);
  assert.equal((await a("leaderboard?period=all&rules=" + PROGRESSION_RULES)).data.me.score, 20);
  assert.equal((await a("history")).data.best, 20);
  assert.equal((await a("leaderboard?period=all&game=mouse-smash&rules=" + PROGRESSION_RULES)).data.entries.length, 0);
  const {data: historicalGecko}=await a('rounds','POST',{rules:PRE_HARD_PROGRESSION_RULES,seed:1986});
  assert.ok(historicalGecko.id);const historicalHunt=createProgression(historicalGecko.seed,{hardMode:false});historicalHunt.step(4500);now+=45100;
  assert.equal((await a('scores','POST',{id:historicalGecko.id,trace:{ticks:4500,shots:[]}})).status,200);
  assert.deepEqual((await a('leaderboard?period=all&rules='+PRE_HARD_PROGRESSION_RULES)).data.entries,(await a('leaderboard?period=all&rules='+PROGRESSION_RULES)).data.entries);
  const board = await a("leaderboard?period=all&rules=" + PROGRESSION_RULES);
  assert.equal(board.data.entries.length, 1);
  assert.equal(board.data.entries[0].avatarUrl, player.picture);
  assert.equal(board.data.entries[0].email, undefined);
  assert.ok((await a("history")).data.entries.some(entry => entry.rules === "classic"));

  // This seed reaches the bee penalty and runs out of time on the last bee before 45 seconds.
  const beeSeed = 86;
  const { data: beeRound } = await a("rounds", "POST", { rules: RAIN_PROGRESSION_RULES, seed: beeSeed });
  const beeHunt = createProgression(beeSeed, { modernInsects: false });
  const beeShots = [];
  let hitBee = false;
  while (beeHunt.state === "playing") {
    const visible = beeHunt.targets.filter(target => !target.hidden && target.x > 1 && target.x < 374);
    const target = visible.find(target => target.kind === "bee") ?? (beeHunt.level < 5
      ? (visible.find(target => target.kind === "rare") ?? visible.find(target => target.kind === "normal"))
      : undefined);
    if (target) {
      const { remaining, score, caught } = beeHunt;
      const shot = beeHunt.aim(target.x, target.y);
      beeShots.push([shot.tick, shot.x, shot.y]);
      if (shot.kind === "bee") {
        hitBee = true;
        assert.equal(beeHunt.score, score);
        assert.equal(beeHunt.caught, caught);
        assert.equal(beeHunt.combo, 0);
        assert.equal(beeHunt.remaining, Number(Math.max(0, remaining - BEE_PENALTY_SECONDS).toFixed(2)));
        if (remaining <= BEE_PENALTY_SECONDS) {
          assert.equal(beeHunt.state, GAME_OVER);
          assert.equal(beeHunt.aim(target.x, target.y), null);
        } else {
          assert.equal(beeHunt.effects.at(-1).label, "-5s");
        }
      }
    }
    beeHunt.step(target ? SHOT_TICKS : 1);
  }
  assert.ok(hitBee);
  assert.equal(beeHunt.tick, beeShots.at(-1)[0]);
  assert.equal(beeHunt.shot, null);
  assert.ok(beeHunt.elapsed < 45);
  const beeTrace = { ticks: beeHunt.tick, shots: beeShots };
  now += beeHunt.elapsed * 1000 - 751;
  assert.equal((await a("scores", "POST", { id: beeRound.id, trace: beeTrace })).status, 422);
  now += 751;
  assert.equal((await a("scores", "POST", { id: beeRound.id, trace: { ...beeTrace, ticks: beeTrace.ticks + 1 } })).status, 422);
  const beeResult = await a("scores", "POST", { id: beeRound.id, trace: beeTrace });
  assert.equal(beeResult.status, 200);
  assert.equal(beeResult.data.score, beeHunt.score);
  assert.equal(beeResult.data.caught, beeHunt.caught);

  const { data: rivalRound } = await b("rounds", "POST", {});
  now += 45_100;
  const rankedRival = await b("scores", "POST", { id: rivalRound.id, trace });
  assert.equal(rankedRival.status, 200);
  assert.equal(rankedRival.data.rank, 2);
  const classicBoard = (await b("leaderboard?period=all")).data.entries;
  assert.deepEqual(classicBoard.map(row => row.id), [created.data.user.id, moved.data.user.id]);
  assert.equal(classicBoard.length, 2);

  now = Date.parse("2026-12-07T01:00:00Z");
  assert.equal((await a("leaderboard?period=month")).data.entries.length, 0);
  assert.equal((await a("leaderboard?period=all")).data.me.rank, 1);
  assert.equal((await a("logout", "POST", {})).status, 200);
  assert.equal((await a("history")).status, 401);
  assert.equal((await a.loginGoogle(player)).data.user.name, "Tắc Kè");
  const otherDevice = visitor();
  const renamed = { ...player, name: "Tắc Kè Xanh", picture: "https://lh4.googleusercontent.com/a/second" };
  const { data: updated } = await otherDevice.loginGoogle(renamed);
  assert.equal(updated.user.id, created.data.user.id);
  assert.equal(updated.user.name, renamed.name);
  assert.equal(updated.user.avatarUrl, renamed.picture);
  assert.equal((await otherDevice("history")).data.best, (await a("history")).data.best);
  assert.equal((await otherDevice("leaderboard?period=all")).data.me.avatarUrl, renamed.picture);
  const otherDeviceCount = await database.query("SELECT COUNT(*)::int AS total FROM users WHERE google_sub = $1", [player.sub]);
  assert.equal(otherDeviceCount.rows[0].total, 1);
  const antRound = await otherDevice('rounds','POST',{gameId:ANT_GAME,rules:ANT_RULES,seed:1});
  assert.equal(antRound.status,200);
  assert.ok(Number.isInteger(antRound.data.seed));
  const antTrace=[];
  const antResult=replayAnt(antTrace,antRound.data.seed);
  assert.equal((await otherDevice('scores','POST',{id:antRound.data.id,trace:antTrace})).status,422);
  now+=121000;
  assert.equal((await b('scores','POST',{id:antRound.data.id,trace:antTrace})).status,403);
  const storedAnt=await otherDevice('scores','POST',{id:antRound.data.id,trace:antTrace,score:999999});
  assert.equal(storedAnt.status,200);
  assert.equal(storedAnt.data.score,antResult.score);
  assert.equal(storedAnt.data.gameId,ANT_GAME);
  assert.equal((await otherDevice(`leaderboard?game=${ANT_GAME}&rules=${ANT_RULES}&period=all`)).data.entries.length,1);
  assert.equal((await otherDevice('leaderboard?period=all')).data.entries.length,2);
  assert.equal((await otherDevice(`leaderboard?game=${ANT_GAME}&rules=${ANT_RULES}&period=week`)).data.entries.length,1);
  assert.deepEqual((await otherDevice('scores','POST',{id:antRound.data.id,trace:antTrace})).data,storedAnt.data);
  const v2AntRound=await otherDevice('rounds','POST',{gameId:ANT_GAME,rules:ANT_V2_RULES});assert.equal(v2AntRound.status,200);
  const v2Ant=new AntV2(v2AntRound.data.seed);v2Ant.state='playing';while(v2Ant.state==='playing')v2Ant.step();now+=Math.ceil(v2Ant.time*1000)+1000;
  assert.equal((await otherDevice('scores','POST',{id:v2AntRound.data.id,trace:v2Ant.trace})).status,200);
  const v2AntRank=await otherDevice(`leaderboard?game=${ANT_GAME}&rules=${ANT_V2_RULES}&period=all`);assert.equal(v2AntRank.status,200);assert.equal(v2AntRank.data.entries.length,1);
  const oldAntRound=await otherDevice('rounds','POST',{gameId:ANT_GAME,rules:ANT_V1_RULES});
  const oldAnt=new AntV1(oldAntRound.data.seed);oldAnt.state='playing';while(oldAnt.state==='playing')oldAnt.step();now+=Math.ceil(oldAnt.time*1000)+1000;
  assert.equal((await otherDevice('scores','POST',{id:oldAntRound.data.id,trace:oldAnt.trace})).status,200);
  const legacyAntRanking=await otherDevice(`leaderboard?game=${ANT_GAME}&rules=${ANT_V1_RULES}&period=all`),currentAntRanking=await otherDevice(`leaderboard?game=${ANT_GAME}&rules=${ANT_RULES}&period=all`);
  assert.deepEqual(legacyAntRanking.data.entries,currentAntRanking.data.entries);assert.equal(currentAntRanking.data.entries.length,1);
  const roachRound=await otherDevice('rounds','POST',{gameId:ROACH_GAME,rules:ROACH_RULES,seed:7});
  assert.equal(roachRound.status,200);
  const roachTrace=[];
  const roachResult=replayRoach(roachTrace,roachRound.data.seed);
  assert.ok(roachResult);
  assert.equal((await otherDevice('scores','POST',{id:roachRound.data.id,trace:roachTrace})).status,422);
  now+=121000;
  const storedRoach=await otherDevice('scores','POST',{id:roachRound.data.id,trace:roachTrace,score:999999});
  assert.equal(storedRoach.status,200);
  assert.equal(storedRoach.data.gameId,ROACH_GAME);
  assert.equal(storedRoach.data.score,roachResult.score);
  assert.equal(storedRoach.data.level,roachResult.level);
  assert.deepEqual((await otherDevice('scores','POST',{id:roachRound.data.id,trace:roachTrace})).data,storedRoach.data);
  assert.equal((await otherDevice(`leaderboard?game=${ROACH_GAME}&rules=${ROACH_RULES}&period=all`)).data.entries.length,1);
  assert.equal((await otherDevice(`leaderboard?game=${ANT_GAME}&rules=${ANT_RULES}&period=all`)).data.entries.length,1);
  const mosquitoRound=await otherDevice('rounds','POST',{gameId:MOSQUITO_GAME,rules:MOSQUITO_RULES,seed:9});
  assert.equal(mosquitoRound.status,200);
  const mosquito=new MosquitoGame(mosquitoRound.data.seed);mosquito.state='playing';
  mosquito.command({kind:'target',x:0,z:.15});
  while(mosquito.state==='playing'){
    if(mosquito.tick===40)mosquito.command({kind:'feed',down:true});
    if(mosquito.tick===70){mosquito.command({kind:'feed',down:false});mosquito.command({kind:'move',x:0,z:1});}
    mosquito.step();mosquito.events.length=0;
  }
  assert.ok(mosquito.score>0);
  assert.equal((await otherDevice('scores','POST',{id:mosquitoRound.data.id,trace:mosquito.trace})).status,422);
  now+=121000;
  const storedMosquito=await otherDevice('scores','POST',{id:mosquitoRound.data.id,trace:mosquito.trace,score:999999});
  assert.equal(storedMosquito.status,200);
  assert.equal(storedMosquito.data.gameId,MOSQUITO_GAME);
  assert.equal(storedMosquito.data.score,mosquito.score);
  assert.deepEqual((await otherDevice('scores','POST',{id:mosquitoRound.data.id,trace:mosquito.trace})).data,storedMosquito.data);
  assert.equal((await otherDevice(`leaderboard?game=${MOSQUITO_GAME}&rules=${MOSQUITO_RULES}&period=all`)).data.entries.length,1);
  assert.equal((await otherDevice(`leaderboard?game=${ROACH_GAME}&rules=${ROACH_RULES}&period=all`)).data.entries.length,1);
  const runnerRound=await otherDevice('rounds','POST',{gameId:ROACH_GAME,rules:ROACH_RUNNER_RULES});
  assert.equal(runnerRound.status,200);
  const runner=new RoachRunner(runnerRound.data.seed);runner.state='playing';
  while(runner.state==='playing')runner.step();
  assert.ok(runner.distance>0);
  assert.equal((await otherDevice('scores','POST',{id:runnerRound.data.id,trace:runner.trace})).status,422);
  now+=Math.ceil(runner.time*1000)+1000;
  const savedRunner=await otherDevice('scores','POST',{id:runnerRound.data.id,trace:runner.trace,score:999999});
  assert.equal(savedRunner.status,200);
  assert.equal(savedRunner.data.score,runner.score);
  assert.equal(savedRunner.data.gameId,ROACH_GAME);
  assert.equal((await otherDevice(`leaderboard?game=${ROACH_GAME}&rules=${ROACH_RUNNER_RULES}&period=all`)).data.entries.length,1);
  assert.equal((await otherDevice(`leaderboard?game=${ROACH_GAME}&rules=${ROACH_RULES}&period=all`)).data.entries.length,1);
  assert.deepEqual((await otherDevice('scores','POST',{id:runnerRound.data.id,trace:runner.trace})).data,savedRunner.data);
  // Versioned verification, same existing per-account leaderboard group; retain old scores.
  const v3Round=await otherDevice('rounds','POST',{gameId:ROACH_GAME,rules:ROACH_RUNNER_V3_RULES});
  assert.equal(v3Round.status,200);const v3Runner=new RoachRunnerV3(v3Round.data.seed);v3Runner.state='playing';while(v3Runner.state==='playing')v3Runner.step();now+=Math.ceil(v3Runner.time*1000)+1000;
  assert.equal((await otherDevice('scores','POST',{id:v3Round.data.id,trace:v3Runner.trace})).status,200);
  assert.equal((await otherDevice(`leaderboard?game=${ROACH_GAME}&rules=${ROACH_RUNNER_V3_RULES}&period=all`)).status,200);
  const v3CheeseRound=await otherDevice('rounds','POST',{gameId:MOUSE_GAME,rules:CHEESE_V3_RULES});assert.equal(v3CheeseRound.status,200);
  const v3Cheese=new CombatV3(v3CheeseRound.data.seed);v3Cheese.start();while(v3Cheese.state==='playing')v3Cheese.step();now+=Math.ceil(v3Cheese.time*1000)+1000;
  assert.equal((await otherDevice('scores','POST',{id:v3CheeseRound.data.id,trace:v3Cheese.trace})).status,200);
  assert.deepEqual((await otherDevice(`leaderboard?game=${MOUSE_GAME}&rules=${CHEESE_V3_RULES}&period=all`)).data.entries,(await otherDevice(`leaderboard?game=${MOUSE_GAME}&rules=${CHEESE_RACING_RULES}&period=all`)).data.entries);
  const historicalRound=await otherDevice('rounds','POST',{gameId:ROACH_GAME,rules:ROACH_RUNNER_V2_RULES});
  const oldRunner=new RoachRunnerV2(historicalRound.data.seed);oldRunner.state='playing';while(oldRunner.state==='playing')oldRunner.step();
  now+=Math.ceil(oldRunner.time*1000)+1000;
  assert.equal((await otherDevice('scores','POST',{id:historicalRound.data.id,trace:oldRunner.trace})).status,200);
  const currentRanking=await otherDevice(`leaderboard?game=${ROACH_GAME}&rules=${ROACH_RUNNER_RULES}&period=all`);
  const previousRanking=await otherDevice(`leaderboard?game=${ROACH_GAME}&rules=${ROACH_RUNNER_V2_RULES}&period=all`);
  assert.deepEqual(currentRanking.data.entries,previousRanking.data.entries);assert.equal(currentRanking.data.entries.length,1);
  assert.equal(currentRanking.data.entries[0].score,Math.max(oldRunner.score,runner.score,v3Runner.score));
  const heistRound=await otherDevice('rounds','POST',{gameId:MOSQUITO_GAME,rules:MOSQUITO_HEIST_RULES,seed:11});
  assert.equal(heistRound.status,200);
  const heist=new MosquitoHeist(heistRound.data.seed);heist.state='playing';
  heist.command({kind:'move',x:0,y:0,z:-1});
  for(let i=0;i<30;i++)heist.step();
  heist.command({kind:'move',x:0,y:0,z:0});
  heist.command({kind:'feed',down:true});
  for(let i=0;i<42;i++)heist.step();
  heist.command({kind:'feed',down:false});heist.command({kind:'move',x:0,y:1,z:1});
  while(heist.state==='playing'){heist.step();heist.events.length=0;}
  assert.ok(heist.score>0);
  assert.equal((await otherDevice('scores','POST',{id:heistRound.data.id,trace:heist.trace})).status,422);
  now+=Math.ceil(heist.time*1000)+1000;
  const storedHeist=await otherDevice('scores','POST',{id:heistRound.data.id,trace:heist.trace,score:999999});
  assert.equal(storedHeist.status,200);
  assert.equal(storedHeist.data.score,heist.score);
  assert.equal(storedHeist.data.gameId,MOSQUITO_GAME);
  assert.deepEqual((await otherDevice('scores','POST',{id:heistRound.data.id,trace:heist.trace})).data,storedHeist.data);
  assert.equal((await otherDevice(`leaderboard?game=${MOSQUITO_GAME}&rules=${MOSQUITO_HEIST_RULES}&period=all`)).data.entries.length,1);
  assert.equal((await otherDevice(`leaderboard?game=${MOSQUITO_GAME}&rules=${MOSQUITO_RULES}&period=all`)).data.entries.length,1);

  const cheeseRound=await otherDevice('rounds','POST',{gameId:MOUSE_GAME,rules:CHEESE_RACING_RULES});
  assert.equal(cheeseRound.status,200);
  const race=new CombatRacing(cheeseRound.data.seed);race.start();
  for(let i=0;i<6000&&race.state==='playing';i++){
    race.command({kind:'drive',throttle:0,steer:Math.max(-1,Math.min(1,race.lane*2)),drift:false});
    race.step();
  }
  assert.equal(race.state,'over');
  now+=Math.ceil(race.time*1000)+1000;
  assert.equal((await otherDevice('scores','POST',{id:cheeseRound.data.id,trace:[...race.trace,{tick:race.tick,kind:'drive',throttle:99,steer:0,drift:false}]})).status,422);
  const savedCheese=await otherDevice('scores','POST',{id:cheeseRound.data.id,trace:race.trace});
  assert.equal(savedCheese.status,200);
  assert.equal(savedCheese.data.score,race.score);
  assert.equal(savedCheese.data.gameId,MOUSE_GAME);
  assert.equal((await otherDevice(`leaderboard?game=${MOUSE_GAME}&rules=${CHEESE_RACING_RULES}&period=all`)).data.entries[0].score,Math.max(race.score,v3Cheese.score));
  const oldRaceRound=await otherDevice('rounds','POST',{gameId:MOUSE_GAME,rules:'cheese-racing-v2'});const oldRace=new CombatV2(oldRaceRound.data.seed);oldRace.start();
  while(oldRace.state==='playing'&&oldRace.tick<6000){const desired=trackPosition(oldRace.progress+2).heading-Math.atan(oldRace.lane*.7),angle=desired-oldRace.position.heading;oldRace.command({kind:'drive',throttle:0,steer:Math.max(-1,Math.min(1,-Math.atan2(Math.sin(angle),Math.cos(angle))*3)),drift:false});oldRace.step();}
  assert.equal(oldRace.state,'over');now+=Math.ceil(oldRace.time*1000)+1000;assert.equal((await otherDevice('scores','POST',{id:oldRaceRound.data.id,trace:oldRace.trace})).status,200);
  const oldRaceRanking=await otherDevice(`leaderboard?game=${MOUSE_GAME}&rules=cheese-racing-v2&period=all`),newRaceRanking=await otherDevice(`leaderboard?game=${MOUSE_GAME}&rules=${CHEESE_RACING_RULES}&period=all`);assert.deepEqual(oldRaceRanking.data.entries,newRaceRanking.data.entries);assert.equal(newRaceRanking.data.entries.length,1);

  await loadChapter(1);
  const spiderTrace=SPIDER_LEVELS[0].solution.actions;
  const spiderResult=await replaySpider(spiderTrace,1);
  assert.ok(spiderResult);
  assert.equal((await otherDevice('rounds','POST',{gameId:SPIDER_GAME,rules:SPIDER_RULES,level:51})).status,400);
  const spiderRound=await otherDevice('rounds','POST',{gameId:SPIDER_GAME,rules:SPIDER_RULES,level:1});
  assert.equal(spiderRound.status,200);
  now+=Math.ceil(spiderResult.seconds*1000)+1000;
  const savedSpider=await otherDevice('scores','POST',{id:spiderRound.data.id,trace:spiderTrace});
  assert.equal(savedSpider.status,200);
  assert.equal(savedSpider.data.score,spiderResult.score);
  assert.equal(savedSpider.data.perfect,spiderResult.perfect);
  assert.equal(savedSpider.data.gameId,SPIDER_GAME);
  const spiderReplay=await otherDevice('rounds','POST',{gameId:SPIDER_GAME,rules:SPIDER_RULES,level:1});
  now+=Math.ceil(spiderResult.seconds*1000)+1000;
  assert.equal((await otherDevice('scores','POST',{id:spiderReplay.data.id,trace:spiderTrace})).status,200);
  const spiderBoard=(await otherDevice(`leaderboard?game=${SPIDER_GAME}&rules=${SPIDER_RULES}&period=all`)).data;
  assert.equal(spiderBoard.entries[0].score,spiderResult.score);
  assert.equal(spiderBoard.entries[0].levels,1);
  assert.equal(spiderBoard.entries[0].perfects,spiderResult.perfect?1:0);
});

test("Supabase login is browser-bound, requires a Google identity, and reuses legacy account scores", async t => {
  const provider = fakeSupabase();
  const database = await createTestDatabase();
  await database.exec(readFileSync(new URL("../migrations/003-postgres.sql", import.meta.url), "utf8"));
  await database.exec(`
    INSERT INTO users (id, google_sub, email, handle, name) VALUES (42, 'tacke01', 'legacy@example.test', 'legacy', 'Tên cũ');
    INSERT INTO rounds (id, visitor_hash, started_by, seed, started_at, rules) VALUES ('old', 'unused', 42, 86, 0, 'progression-v2');
    INSERT INTO scores (round_id, user_id, score, caught, played_at) VALUES ('old', 42, 30, 3, 100);
  `);
  const server = await createBuggo({ database, secure: true, supabaseAuth: provider.serverAuth });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = "http://127.0.0.1:" + server.address().port;
  provider.connect(base);
  async function begin() {
    const start = await fetch(base + "/api/auth/google", { redirect: "manual" });
    assert.equal(start.status, 302);
    const [value] = start.headers.getSetCookie();
    assert.match(value, /^buggo_oauth_verifier=[a-f0-9]{64}; .*HttpOnly; SameSite=Lax; Secure$/);
    const next = start.headers.get("location");
    assert.ok(!next.includes(value.split("=")[1].slice(0, 64)));
    return { next, cookie: value.split(";")[0] };
  }
  async function callback(attempt, profile, match = true, includeCookie = true) {
    const response = await fetch(provider.grant(attempt.next, profile, match ? undefined : "wrong-challenge"), {
      redirect: "manual", headers: includeCookie ? { cookie: attempt.cookie } : {}
    });
    assert.equal(response.status, 302);
    assert.ok(response.headers.getSetCookie()[0].includes("Max-Age=0"));
    return response;
  }
  for (const [profile, match, cookie] of [[player, false, true], [player, true, false], [{...player, provider:"github"}, true, true]]) {
    const rejected = await callback(await begin(), profile, match, cookie);
    assert.equal(rejected.headers.get("location"), "/?auth=google#/profile");
    assert.equal(rejected.headers.getSetCookie().some(value => value.startsWith("buggo_login=")), false);
  }
  const verified = await callback(await begin(), { ...player, picture: "https://other.example/avatar" });
  assert.equal(verified.headers.get("location"), "/#/profile");
  const login = verified.headers.getSetCookie().find(value => value.startsWith("buggo_login="));
  assert.match(login, /Max-Age=1209600; HttpOnly; SameSite=Lax; Secure$/);
  const reload = await fetch(base + "/api/me", { headers: { cookie: login.split(";")[0] } });
  const { user } = await reload.json();
  assert.deepEqual(user, { id: 42, name: player.name, avatar: "leaf", avatarUrl: null });
  const board = await fetch(base + "/api/leaderboard?period=all&rules=" + PROGRESSION_RULES);
  assert.equal((await board.json()).entries[0].score, 30);
});
