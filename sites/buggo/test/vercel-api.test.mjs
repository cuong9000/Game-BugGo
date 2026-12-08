import assert from "node:assert/strict";
import { EventEmitter, once } from "node:events";
import { createServer } from "node:http";
import { test } from "node:test";
import { createVercelHandler } from "../api/index.mjs";
import { createBuggo } from "../server.mjs";
import { createTestDatabase } from "../test-support/database.mjs";

test("request-scoped Vercel servers close after each response and never reuse an earlier request",async t=>{
  const active=new Set(),disposed=[];
  const handler=createVercelHandler(()=>{const inner=new EventEmitter(),id=disposed.length;active.add(inner);inner.on('request',(_req,res)=>{res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({id}));});return inner;},{disposeServer:async inner=>{assert.ok(active.has(inner));active.delete(inner);disposed.push(inner);}});
  const server=createServer(handler);server.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base=`http://127.0.0.1:${server.address().port}/api/index?_route=leaderboard`;
  for(let i=0;i<4;i++){assert.equal((await (await fetch(base)).json()).id,i);await new Promise(setImmediate);assert.equal(active.size,0);}
  assert.equal(new Set(disposed).size,4);
});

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
