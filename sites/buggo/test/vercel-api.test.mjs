import assert from "node:assert/strict";
import { EventEmitter, once } from "node:events";
import { createServer } from "node:http";
import { test } from "node:test";
import { createVercelHandler } from "../api/index.mjs";
import { createBuggo } from "../server.mjs";
import { createTestDatabase } from "../test-support/database.mjs";

test("Vercel invocation stays pending until an asynchronous database response finishes", async t => {
  const entered=Promise.withResolvers(),release=Promise.withResolvers(),apiServer=new EventEmitter();
  apiServer.on("request",async(_request,response)=>{entered.resolve();await release.promise;response.writeHead(200,{"Content-Type":"application/json"});response.end('{"entries":[]}');});
  let completed=false;
  const handler=createVercelHandler(()=>apiServer),server=createServer((request,response)=>{void handler(request,response).then(()=>{completed=true;});});
  server.listen(0,"127.0.0.1");await once(server,"listening");
  t.after(async()=>{release.resolve();await new Promise(resolve=>server.close(resolve));});
  const pending=fetch(`http://127.0.0.1:${server.address().port}/api/index?_route=leaderboard`);
  await entered.promise;await new Promise(setImmediate);assert.equal(completed,false);
  release.resolve();const response=await pending;assert.deepEqual(await response.json(),{entries:[]});
  await new Promise(setImmediate);assert.equal(completed,true);
});

test("Vercel API rewrite preserves the endpoint and query string", async t => {
  const apiServer = await createBuggo({ database: await createTestDatabase() });
  const httpServer = createServer(createVercelHandler(() => apiServer));
  httpServer.listen(0, "127.0.0.1");
  await once(httpServer, "listening");
  t.after(async () => {
    await new Promise(resolve => httpServer.close(resolve));
    await new Promise(resolve => apiServer.close(resolve));
  });

  const response = await fetch(`http://127.0.0.1:${httpServer.address().port}/api/index?_route=leaderboard&period=week`);
  assert.equal(response.status, 200);
  assert.deepEqual(Object.keys(await response.json()).sort(), ["entries", "me"]);

  const callback = await fetch(
    `http://127.0.0.1:${httpServer.address().port}/api/index?_route=auth%2Fgoogle%2Fcallback&state=invalid`,
    { redirect: "manual" }
  );
  assert.equal(callback.status, 302);
  assert.equal(new URL(callback.headers.get("location"), "http://localhost").searchParams.get("auth"), "google");
});
