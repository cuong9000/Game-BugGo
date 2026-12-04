import test from 'node:test';
import assert from 'node:assert/strict';
import {HomeDefender,replayHomeDefender} from '../public/home-defender/engine.js';
import {createEquipmentSlots,EQUIPMENT_SLOTS,placeEquipment,reconcileEquipmentSlots} from '../public/home-defender/inventory-slots.js';

test('six visual equipment slots retain their positions after selling and merging',()=>{
 const game=new HomeDefender(4);game.state='shop';game.coins=100;
 let slots=createEquipmentSlots(game.weapons);
 assert.equal(slots.length,EQUIPMENT_SLOTS);
 assert.deepEqual(slots.slice(1),Array(5).fill(null));

 game.shop=[{type:'weapon',id:'spray',cost:8,rarity:'common'}];
 assert.equal(game.buy(0),true);
 slots=placeEquipment(slots,game.weapons.at(-1),4);
 assert.equal(slots[1],null);assert.equal(slots[4],game.weapons[1]);
 const coins=game.coins,refund=game.resaleValue(0);
 assert.equal(game.sell(0),true);slots=reconcileEquipmentSlots(slots,game.weapons);
 assert.equal(game.coins,coins+refund);
 assert.equal(slots[0],null);assert.equal(slots[4],game.weapons[0]);

 game.shop=[{type:'weapon',id:'spray',cost:8,rarity:'common'}];
 assert.equal(game.buy(0),true);slots=placeEquipment(slots,game.weapons.at(-1),1);
 assert.equal(game.merge(),true);slots=reconcileEquipmentSlots(slots,game.weapons);
 assert.equal(slots[4].level,2);assert.equal(slots[1],null);
 assert.equal(game.weapons.length,1);
 assert.equal(game.sell(0),false);
});

test('equipment visual slots never add a seventh weapon or change replay commands',()=>{
 const game=new HomeDefender(5);game.state='shop';game.coins=1000;
 let slots=createEquipmentSlots(game.weapons);
 for(let index=1;index<EQUIPMENT_SLOTS;index++){
  game.shop=[{type:'weapon',id:'gun',cost:1,rarity:'common'}];
  assert.equal(game.buy(0),true);slots=placeEquipment(slots,game.weapons.at(-1),index);
 }
 assert.equal(slots.filter(Boolean).length,6);
 assert.throws(()=>placeEquipment(slots,{type:'spray',level:1}),RangeError);
 game.shop=[{type:'weapon',id:'spray',cost:1,rarity:'common'}];
 assert.equal(game.buy(0),false);assert.equal(game.weapons.length,6);
 assert.equal(game.trace.filter(item=>item.kind==='buy').length,5);
 assert.equal(replayHomeDefender([{tick:0,kind:'buy',index:0}],5),null);
});
