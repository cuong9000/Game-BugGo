import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const origin='https://game-bug-go.vercel.app',assets=[];
for(const file of ['app.js','framework/cozy-platform-popups.css']){
 const response=await fetch(origin+'/'+file,{signal:AbortSignal.timeout(20000)});assert.equal(response.status,200);
 const source=(await response.text()).replaceAll('\r\n','\n'),local=(await readFile('public/'+file,'utf8')).replaceAll('\r\n','\n');
 assert.equal(createHash('sha256').update(source).digest('hex'),createHash('sha256').update(local).digest('hex'),file+' committed content');
 assets.push({file,status:response.status,matchesCommit:true});
}
const response=await fetch(origin+'/api/me',{signal:AbortSignal.timeout(20000)}),account=await response.json();assert.equal(response.status,200);assert.equal(account.googleEnabled,true);assert.equal(account.user,null);
const denied=await fetch(origin+'/api/history',{signal:AbortSignal.timeout(20000)});assert.equal(denied.status,401);
const result={site:origin,assets,googleEnabled:true,unauthenticatedHistory:denied.status};await writeFile('reports/account-popup-release/http-results.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
