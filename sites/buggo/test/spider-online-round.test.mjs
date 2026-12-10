import test from 'node:test';
import assert from 'node:assert/strict';
import {openSpiderRound} from '../public/spider/online-round.js';
const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return {promise,resolve,reject};};
function setup(){const pending=deferred(),controller=new AbortController(),calls=[],delays=[];let clock=0,user={id:'player'};const session=openSpiderRound({api:async(path,method,payload)=>{calls.push({path,payload});return path==='rounds'?pending.promise:{rank:2};},ownerId:'player',getUser:()=>user,level:2,rules:'spider-web-master-v2',signal:controller.signal,now:()=>clock,delay:async ms=>{delays.push(ms);clock+=ms;}});return {session,pending,controller,calls,delays,setClock:x=>clock=x,setUser:x=>user=x};}

test('slow round creation does not prevent caller continuing and eventual save uses its own immutable trace',async()=>{
 const s=setup();await Promise.resolve();assert.equal(s.calls[0].path,'rounds');
 const trace=[{tick:0,kind:'cut',id:'a'}],save=s.session.save(trace,2);trace[0].id='changed';assert.equal(s.calls.length,1);
 s.setClock(4000);s.pending.resolve({id:'round-two'});assert.deepEqual(await save,{rank:2});assert.deepEqual(s.delays,[2000]);assert.deepEqual(s.calls[1],{path:'scores',payload:{id:'round-two',trace:[{tick:0,kind:'cut',id:'a'}]}});
 assert.equal(s.session.save([],99),save);assert.equal(s.calls.length,2);
});
test('normal response can save immediately once actual gameplay has already covered replay duration',async()=>{
 const s=setup();s.pending.resolve({id:'fast'});await s.session.ready;s.setClock(3000);await s.session.save([],2);assert.deepEqual(s.delays,[]);assert.equal(s.calls[1].payload.id,'fast');
});
test('concurrent puzzles keep round IDs and score traces separate even when replies arrive out of order',async()=>{
 const a=setup(),b=setup();const first=a.session.save([{id:'old'}],1),second=b.session.save([{id:'new'}],1);b.pending.resolve({id:'new-round'});await second;a.pending.resolve({id:'old-round'});await first;assert.equal(a.calls[1].payload.id,'old-round');assert.equal(b.calls[1].payload.id,'new-round');assert.deepEqual(a.calls[1].payload.trace,[{id:'old'}]);
});
test('failed round, account change and disposed game never submit a score',async()=>{
 const fail=setup();fail.pending.reject(new Error('offline'));assert.equal((await fail.session.ready).error.message,'offline');await assert.rejects(fail.session.save([],1),/offline/);assert.equal(fail.calls.length,1);
 const changed=setup();changed.pending.resolve({id:'old-owner'});changed.setUser({id:'other'});await assert.rejects(changed.session.save([],1),/Tài khoản/);assert.equal(changed.calls.length,1);
 const disposed=setup();await Promise.resolve();disposed.controller.abort();disposed.pending.resolve({id:'closed'});await assert.rejects(disposed.session.save([],1),/Tài khoản|đã đóng/);assert.equal(disposed.calls.length,1);
});
test('disposing while a deferred submission waits cancels its timer and prevents the score request',async()=>{
 const controller=new AbortController(),calls=[];const session=openSpiderRound({api:async path=>{calls.push(path);return {id:'slow-save'};},ownerId:'player',getUser:()=>({id:'player'}),level:1,rules:'spider-web-master-v2',signal:controller.signal});await session.ready;
 const save=session.save([],10);await Promise.resolve();controller.abort();await assert.rejects(save,/đã đóng/);assert.deepEqual(calls,['rounds']);
});
