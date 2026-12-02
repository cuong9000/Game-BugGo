import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { once } from "node:events";
import { test } from "node:test";
import { fakeSupabase } from "../test-support/supabase-fixture.mjs";
import { createBuggo } from "../server.mjs";
import { createTestDatabase } from "../test-support/database.mjs";
import { recordClassic } from "../test-support/record-classic.mjs";
import { PREVIOUS_PROGRESSION_RULES, PROGRESSION_RULES, RAIN_PROGRESSION_RULES } from "../public/gameplay/levels.js";
import { createProgression } from "../public/gameplay/progression.js";
import { BEE_PENALTY_SECONDS, GAME_OVER, SHOT_TICKS } from "../public/gameplay/round-state.js";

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
