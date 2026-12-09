import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createBuggo} from '../server.mjs';
test('lightweight arena is same-origin embeddable without permitting inline scripts or framing the hub',async t=>{
 const server=await createBuggo({databaseUrl:null,supabaseAuth:null});server.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>new Promise(resolve=>server.close(resolve)));const base=`http://127.0.0.1:${server.address().port}`;
 for(const path of ['/classic.html','/arena-engine.html','/']){const response=await fetch(base+path);assert.equal(response.status,200);const csp=response.headers.get('content-security-policy');assert.ok(csp.includes(`frame-ancestors '${path==='/'?'none':'self'}'`));assert.ok(csp.includes("script-src 'self';"));if(path==='/arena-engine.html'){const html=await response.text();assert.ok(!/<link\b/.test(html));assert.ok(!/<script(?![^>]*src=)[^>]*>/.test(html));assert.ok(html.includes('/arena-engine.js'));assert.ok(html.includes('/arena-base.js'));assert.ok(html.includes('id="restart"'));}}
});
