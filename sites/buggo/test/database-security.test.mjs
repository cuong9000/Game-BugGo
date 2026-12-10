import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createTestDatabase } from "../test-support/database.mjs";

const readMigration = name => readFileSync(new URL("../migrations/" + name, import.meta.url), "utf8");

test("Supabase roles cannot read account data or write scores directly and the backend can persist rounded results", async t => {
  const database = await createTestDatabase();
  t.after(() => database.close());
  await database.exec("CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;");
  await database.exec(readMigration("003-postgres.sql"));
  await database.exec("GRANT ALL ON public.users, public.scores TO anon, authenticated, service_role");
  for (let i = 0; i < 2; i++) await database.exec(readMigration("004-supabase.sql"));

  const { rows } = await database.query(`
    SELECT relname, relrowsecurity FROM pg_class WHERE relname IN ('users', 'logins', 'rounds', 'scores', 'high_scores', 'games')
  `);
  assert.equal(rows.length, 6);
  assert.ok(rows.every(table => table.relrowsecurity));
  for (const role of ["anon", "authenticated", "service_role"]) {
    await database.exec("SET ROLE " + role);
    await assert.rejects(database.query("SELECT email FROM users"), { code: "42501" });
    await assert.rejects(database.query("UPDATE scores SET score = 9999"), { code: "42501" });
    await database.exec("RESET ROLE");
  }

  // Even with an accidental future table grant, a browser role has no RLS permission.
  await database.exec(`
    INSERT INTO users (google_sub, handle, name) VALUES ('fixture','fixture','Player');
    GRANT SELECT, INSERT ON public.users, public.scores TO authenticated;
    SET ROLE authenticated;
  `);
  assert.deepEqual((await database.query("SELECT name FROM users")).rows, []);
  await assert.rejects(database.query("INSERT INTO scores (round_id, user_id, score, caught, played_at) VALUES ('bad', 1, 9999, 0, 0)"), { code: "42501" });
  await database.exec(`
    RESET ROLE;
    SET ROLE buggo_backend;
    INSERT INTO rounds (id, seed, visitor_hash, started_by, started_at, rules)
    VALUES ('ok', 1, 'fixture', 1, 1, 'progression-v3');
    INSERT INTO scores (round_id, user_id, score, caught, played_at, level, duration_ms)
    VALUES ('ok', 1, 20, 2, 100, 1, 45000);
  `);
  assert.deepEqual((await database.query("SELECT score, duration_ms FROM scores")).rows, [{ score: 20, duration_ms: 45000 }]);
  await database.query("UPDATE scores SET score = 9999");
  assert.deepEqual((await database.query("SELECT score FROM scores")).rows,[{score:20}], 'completed scores remain immutable through backend RLS');
  await database.exec("RESET ROLE");
});

test('backend can upgrade only unfinished scores and cannot rewrite ownership or completed results',async t=>{
 const database=await createTestDatabase();t.after(()=>database.close());
 await database.exec(`
  INSERT INTO users(google_sub,handle,name) VALUES('partial','partial','Player');
  INSERT INTO rounds(id,seed,visitor_hash,started_by,started_at,rules) VALUES('partial',1,'fixture',1,1,'progression-v3');
  SET ROLE buggo_backend;
  INSERT INTO scores(round_id,user_id,score,caught,played_at,completed) VALUES('partial',1,5,1,1,FALSE);
 `);
 await database.query('UPDATE scores SET score=10, completed=TRUE WHERE round_id=$1',['partial']);
 assert.deepEqual((await database.query('SELECT score,completed FROM scores')).rows,[{score:10,completed:true}]);
 await database.query('UPDATE scores SET score=999 WHERE round_id=$1',['partial']);
 assert.equal((await database.query('SELECT score FROM scores')).rows[0].score,10);
 await assert.rejects(database.query('UPDATE scores SET user_id=2'),{code:'42501'});
 await assert.rejects(database.query('UPDATE scores SET round_id=$1',['other']),{code:'42501'});
 await assert.rejects(database.query('DELETE FROM scores'),{code:'42501'});
 await database.exec('RESET ROLE');
});
