import test from 'node:test';
import assert from 'node:assert/strict';
import {withRestoredAccount} from '../public/framework/account-ready.js';

test('game mounting waits for restored account before deciding online ownership',async()=>{
  let restore,user=null,mounted=false;
  const ready=new Promise(resolve=>{restore=resolve;});
  const pending=withRestoredAccount(ready,new AbortController().signal,()=>{mounted=true;return user.id;});
  await Promise.resolve();
  assert.equal(mounted,false);
  user={id:42};restore();
  assert.equal(await pending,42);
});

test('leaving the room while restoring an account never mounts a stale game',async()=>{
  let restore,mounted=false;
  const controller=new AbortController();
  const pending=withRestoredAccount(new Promise(resolve=>{restore=resolve;}),controller.signal,()=>{mounted=true;});
  controller.abort();restore();
  assert.equal(typeof await pending,'function');
  assert.equal(mounted,false);
});

test('resolved guest sessions can still mount games',async()=>{
  assert.equal(await withRestoredAccount(Promise.resolve(),new AbortController().signal,()=> 'guest'),'guest');
});
