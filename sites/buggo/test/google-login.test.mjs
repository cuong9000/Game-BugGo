import test from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {createGoogleLogin} from '../public/framework/google-login.js';
test('popup login checks server identity, ignores forged sources and cleans listeners/timer after success',async()=>{
 const owner=new EventTarget(),popup={close(){this.didClose=true;},focus(){}};let interval,account={user:null},success=0,clears=0;
 Object.assign(owner,{crypto:webcrypto,location:{origin:'https://buggo.test'},open(url){this.url=url;return popup;},setInterval(fn){interval=fn;return 1;},clearInterval(){clears++;}});
 const login=createGoogleLogin({owner,getAccount:async()=>account,onSuccess:()=>success++,onStatus(){}});login.start();const attempt=new URL(owner.url,owner.location.origin).searchParams.get('popup');assert.match(attempt,/^[a-f0-9]{64}$/);
 function message(origin,source){const event=new Event('message');Object.assign(event,{origin,source,data:{type:'buggo:google-complete',attempt,success:true}});owner.dispatchEvent(event);}
 message('https://evil.test',popup);message(owner.location.origin,{});await new Promise(r=>setImmediate(r));assert.equal(success,0);
 account={user:{id:1}};message(owner.location.origin,popup);await new Promise(r=>setImmediate(r));assert.equal(success,1);assert.equal(popup.didClose,true);assert.equal(clears,1);await interval();assert.equal(success,1);login.destroy();
});
test('blocked popup leaves current page intact and displays a retry instruction',()=>{
 const messages=[],owner={crypto:webcrypto,open:()=>null};const login=createGoogleLogin({owner,getAccount(){throw Error('not called');},onSuccess(){throw Error('not called');},onStatus:message=>messages.push(message)});login.start();assert.match(messages[0],/chặn cửa sổ/);
});

test('a manually closed OAuth window can be retried without leaving the page',()=>{
 const owner=new EventTarget();let opens=0,clears=0;Object.assign(owner,{crypto:webcrypto,location:{origin:'https://buggo.test'},open(){opens++;return {closed:false,focus(){}};},setInterval(){return 1;},clearInterval(){clears++;}});
 const popups=[];const original=owner.open;owner.open=()=>{const popup=original();popups.push(popup);return popup;};
 const login=createGoogleLogin({owner,getAccount:async()=>({user:null}),onSuccess(){},onStatus(){}});login.start();login.start();assert.equal(opens,1);popups[0].closed=true;login.start();assert.equal(opens,2);assert.equal(clears,1);login.destroy();assert.equal(clears,2);
});

test('expired offline OAuth attempt stops polling without an API request',async()=>{
 const owner=new EventTarget(),originalNow=Date.now;let timer,cleared=0,calls=0;const statuses=[];
 Object.assign(owner,{crypto:webcrypto,location:{origin:'https://buggo.test'},open:()=>({closed:false,focus(){}}),setInterval(fn){timer=fn;return 1;},clearInterval(){cleared++;}});
 const login=createGoogleLogin({owner,getAccount:async()=>{calls++;throw Error('offline');},onSuccess(){},onStatus:message=>statuses.push(message)});
 try{Date.now=()=>1000;login.start();Date.now=()=>302000;await timer();assert.equal(calls,0);assert.equal(cleared,1);assert.match(statuses.at(-1),/hết hạn/);}finally{Date.now=originalNow;login.destroy();}
});
