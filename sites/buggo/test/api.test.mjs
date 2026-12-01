import assert from "node:assert/strict";
import { once } from "node:events";
import { test } from "node:test";
import { createBuggo } from "../server.mjs";
import { recordClassic } from "../test-support/record-classic.mjs";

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

  now = Date.parse("2026-12-07T01:00:00Z");
  assert.equal((await a("leaderboard?period=month")).data.entries.length, 0);
  assert.equal((await a("leaderboard?period=all")).data.me.rank, 1);
  assert.equal((await a("logout", "POST", {})).status, 200);
  assert.equal((await a("history")).status, 401);
  assert.equal((await a("login", "POST", { handle: "tacke_01", password: "wrong-password" })).status, 401);
  assert.equal((await a("login", "POST", { handle: "tacke_01", password: "a-good-password" })).status, 200);
  assert.equal((await a("me")).data.user.avatar, "lake");
});
