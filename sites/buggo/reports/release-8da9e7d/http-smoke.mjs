import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {SPIDER_RULES} from '../../public/spider/engine.js';
const origin='https://game-bug-go.vercel.app',results=[];
for(const file of ['framework/exit-confirm.js','framework/exit-confirm.css','spider/online-round.js','assets/platform-titles/exit-confirm-gecko-v2.webp','assets/buggo-game-loading.gif']){
 const response=await fetch(origin+'/'+file,{signal:AbortSignal.timeout(20000)});assert.equal(response.status,200,file);
 const remote=Buffer.from(await response.arrayBuffer()),local=await readFile('public/'+file);
 const normalized=buffer=>file.endsWith('.js')||file.endsWith('.css')?Buffer.from(buffer.toString('utf8').replace(/\r\n/g,'\n')):buffer;
 assert.equal(createHash('sha256').update(normalized(remote)).digest('hex'),createHash('sha256').update(normalized(local)).digest('hex'),file+' exact released content');results.push({file,status:200,matchesRelease:true});
}
const me=await fetch(origin+'/api/me',{signal:AbortSignal.timeout(20000)});assert.equal(me.status,200);const profile=await me.json();assert.equal(profile.user,null);assert.equal(profile.googleEnabled,true);
const spider=await fetch(origin+'/api/leaderboard?'+new URLSearchParams({game:'spider-web-master',rules:SPIDER_RULES,period:'all'}),{signal:AbortSignal.timeout(20000)});assert.equal(spider.status,200);assert.ok(Array.isArray((await spider.json()).entries));
const rejected=await fetch(origin+'/api/scores',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:'release-unauthenticated-check'}),signal:AbortSignal.timeout(20000)});assert.equal(rejected.status,401);
const result={assets:results,authAvailable:true,newSpiderRules:SPIDER_RULES,newRulesLeaderboard:200,unauthenticatedScoreRejected:401};
await writeFile('reports/release-8da9e7d/http-results.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
