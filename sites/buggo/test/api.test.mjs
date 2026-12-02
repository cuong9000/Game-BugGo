import assert from "node:assert/strict";
import { once } from "node:events";
import { test } from "node:test";
import { createBuggo } from "../server.mjs";
import { recordClassic } from "../test-support/record-classic.mjs";
import { PREVIOUS_PROGRESSION_RULES, PROGRESSION_RULES, RAIN_PROGRESSION_RULES } from "../public/gameplay/levels.js";
import { createProgression } from "../public/gameplay/progression.js";
import { BEE_PENALTY_SECONDS, GAME_OVER, SHOT_TICKS } from "../public/gameplay/round-state.js";

test("accounts, guest score claim, replay, duplicate protection and calendar ranking", async t => {
  let now = Date.parse("2026-11-30T01:00:00Z");
  const server = createBuggo({ clock: () => now });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;

  function visitor() {
    const cookies = new Map();
    return async function request(path, method = "GET", payload, headers = {}) {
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
  }

  const a = visitor();
  const b = visitor();
  const { data: round } = await a("rounds", "POST", {});
  const trace = recordClassic();
  assert.equal((await a("scores", "POST", { id: round.id, trace })).status, 401);
  const created = await a("register", "POST", { handle: "tacke_01", name: "Tắc Kè", password: "a-good-password" });
  assert.equal(created.status, 200);
  assert.equal(created.data.user.name, "Tắc Kè");
  assert.equal(created.data.user.password, undefined);
  assert.equal((await a("scores", "POST", { id: round.id, trace })).status, 422);
  const moved = await b("register", "POST", { handle: "tacke_02", name: "Săn Ruồi", password: "another-good-password" });
  assert.equal(moved.status, 200);

  now += 45_100;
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
  assert.deepEqual((await a("scores", "POST", { id: round.id })).data, first.data);
  assert.equal((await a("history")).data.entries.length, 1);
  assert.equal((await a("profile", "PATCH", { name: "Tắc Kè Xanh", avatar: "lake" })).status, 200);
  assert.equal((await a("profile", "PATCH", { name: "Tắc Kè", avatar: "lake" }, { origin: "https://elsewhere.example" })).status, 403);
  assert.deepEqual((await a("leaderboard?period=week")).data.entries.map(e => e.name), ["Tắc Kè Xanh"]);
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
  assert.equal((await a("scores", "POST", { id: oldProgressive.id, trace: playTrace })).status, 200);
  assert.equal((await a("leaderboard?period=all&rules=" + PREVIOUS_PROGRESSION_RULES)).data.me.score, 20);
  assert.equal((await a("leaderboard?period=all")).data.me.score, 10);
  assert.equal((await a("leaderboard?period=all&rules=" + PROGRESSION_RULES)).data.me.score, 20);
  assert.equal((await a("history")).data.best, 20);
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

  now = Date.parse("2026-12-07T01:00:00Z");
  assert.equal((await a("leaderboard?period=month")).data.entries.length, 0);
  assert.equal((await a("leaderboard?period=all")).data.me.rank, 1);
  assert.equal((await a("logout", "POST", {})).status, 200);
  assert.equal((await a("history")).status, 401);
  assert.equal((await a("login", "POST", { handle: "tacke_01", password: "wrong-password" })).status, 401);
  assert.equal((await a("login", "POST", { handle: "tacke_01", password: "a-good-password" })).status, 200);
  assert.equal((await a("me")).data.user.avatar, "lake");
});

