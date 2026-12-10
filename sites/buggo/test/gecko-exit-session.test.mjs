import test from 'node:test';
import assert from 'node:assert/strict';
import {connectClassic} from '../public/game.js';
import {PROGRESSION_RULES} from '../public/gameplay/levels.js';

test('completed Gecko exit retries failed reporting and never treats a thrown save as success', async()=>{
  const oldWindow=globalThis.window,oldLocation=globalThis.location;
  const target=new EventTarget(),frame={postMessage(){}};
  globalThis.window=target;globalThis.location={origin:'https://buggo.test'};
  let attempts=0;const outcomes=[];
  const connection=connectClassic({contentWindow:frame},{rules:PROGRESSION_RULES,getUser:()=>({id:'player'}),api:async()=>({id:'round'}),reportRound:async()=>{if(++attempts<3)throw new Error('offline');return {label:'Saved',retry:false};},onOutcome:value=>outcomes.push(value)});
  const message=data=>{const event=new Event('message');Object.assign(event,{data,origin:location.origin,source:frame});target.dispatchEvent(event);};
  try{
    message({type:'start',seed:123});message({type:'finish',trace:{ticks:4500,shots:[]}});
    await new Promise(resolve=>setImmediate(resolve));assert.equal(attempts,1);
    await assert.rejects(connection.saveAndExit({state:'result',trace:null}),/Chưa lưu/);
    assert.equal(attempts,2);assert.equal(outcomes.at(-1).retry,true);
    await connection.saveAndExit({state:'result',trace:null});assert.equal(attempts,3);assert.equal(outcomes.at(-1).retry,false);
    await connection.saveAndExit({state:'result',trace:null});assert.equal(attempts,3,'successful completed save is not duplicated');
  }finally{globalThis.window=oldWindow;globalThis.location=oldLocation;}
});
