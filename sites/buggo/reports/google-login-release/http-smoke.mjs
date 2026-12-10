import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const base='https://game-bug-go.vercel.app',assets=[];
for(const file of ['app.js','framework/google-login.js','framework/google-login-complete.js','auth-complete.html','assets/ranking-characters/crazy-fly.webp']){
 const response=await fetch(base+'/'+file,{signal:AbortSignal.timeout(20000)});assert.equal(response.status,200,file);let remote=Buffer.from(await response.arrayBuffer()),local=await readFile('public/'+file);
 if(!file.endsWith('.webp')){remote=Buffer.from(remote.toString().replaceAll('\r\n','\n'));local=Buffer.from(local.toString().replaceAll('\r\n','\n'));}
 assert.equal(createHash('sha256').update(remote).digest('hex'),createHash('sha256').update(local).digest('hex'));assets.push({file,status:200,matchesCommit:true});
}
const attempt='e'.repeat(64),response=await fetch(base+'/api/auth/google?popup='+attempt,{redirect:'manual',signal:AbortSignal.timeout(20000)});assert.equal(response.status,302);const location=new URL(response.headers.get('location'));assert.equal(location.hostname,'aabbjysxevyoroxbpcwq.supabase.co');assert.equal(new URL(location.searchParams.get('redirect_to')).pathname,'/api/auth/google/callback');const cookies=response.headers.getSetCookie();assert.ok(cookies.some(c=>c.startsWith('buggo_oauth_popup='+attempt)&&c.includes('HttpOnly')));
const failure=await fetch(base+'/api/auth/google/callback?error=access_denied',{redirect:'manual',headers:{cookie:cookies.map(c=>c.split(';')[0]).join('; ')},signal:AbortSignal.timeout(20000)});assert.equal(failure.status,302);assert.equal(failure.headers.get('location'),'/auth-complete.html#attempt='+attempt+'&success=0');assert.ok(!failure.headers.getSetCookie().some(c=>c.startsWith('buggo_login=')));
const result={assets,realPopupOAuthStart:302,correctSupabaseProject:true,realFailureCallbackToBridge:true,noLoginIssuedOnFailure:true};await writeFile('reports/google-login-release/http-results.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
