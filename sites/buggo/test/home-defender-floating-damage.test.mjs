import test from 'node:test';
import assert from 'node:assert/strict';
import {HomeDefender} from '../public/home-defender/engine.js';
import {damageTextKind,FloatingDamageText} from '../public/home-defender/floating-damage-text.js';

test('damage events report HP actually lost after armor and at the killing blow',()=>{
 const game=new HomeDefender(12);game.start();
 const armored=game.spawnEnemy('cockroach',1,0);
 game.damageEnemy(armored,10,'electric',0,2,true);
 const first=game.events.at(-1);
 assert.equal(first.value,Math.round(10*(1-.18)));
 assert.equal(first.critical,true);assert.equal(first.lethal,false);
 assert.equal(first.enemyId,armored.id);assert.equal(armored.hp,armored.maxHp-first.value);
 const remaining=armored.hp;
 game.damageEnemy(armored,1000,'pet');
 const final=game.events.find(event=>event.type==='damage'&&event.lethal);
 assert.equal(final.value,remaining);assert.equal(final.source,'pet');assert.equal(armored.hp,0);
 assert.equal(game.totalDamage,first.value);assert.equal(game.petDamage,remaining);
});

test('critical weapon hits retain their classification without changing damage rules',()=>{
 const game=new HomeDefender(13);game.start();game.player.critChance=1;
 const enemy=game.spawnEnemy('cockroach',1,0);game.updateWeapons(1/30);
 const hit=game.events.find(event=>event.type==='damage');
 assert.ok(hit);assert.equal(hit.critical,true);
 assert.equal(hit.value,enemy.maxHp-enemy.hp);
});

test('floating damage reuses a bounded DOM pool and keeps lethal text after its target is gone',()=>{
 const oldDocument=globalThis.document,children=[];
 globalThis.document={createElement:()=>({hidden:true,style:{},remove(){children.splice(children.indexOf(this),1);}})};
 try{
  const pool=new FloatingDamageText({append(node){children.push(node);}},{capacity:3,random:()=>.5});
  for(let i=0;i<20;i++)pool.spawn({x:0,z:0,radius:.4,value:i+1,source:'electric',lethal:i===19},100);
  assert.equal(children.length,3);assert.equal(pool.entries.filter(entry=>entry.active).length,3);
  for(let i=0;i<10;i++)pool.spawn({x:0,z:0,radius:.4,value:100+i,source:'electric'},110);
  assert.ok(children.some(node=>node.textContent==='-20'&&!node.hidden));
  pool.update(500,(_x,_y,_z,out)=>{out.x=100;out.y=80;out.visible=true;});
  assert.ok(children.some(node=>node.textContent==='-20'&&!node.hidden&&node.className.includes('is-lethal')));
  pool.update(950,(_x,_y,_z,out)=>{out.visible=true;});
  assert.ok(children.every(node=>node.hidden));
  pool.dispose();assert.equal(children.length,0);
 }finally{globalThis.document=oldDocument;}
});

test('damage number color priority covers lethal, critical Pet, Pet, DOT and normal',()=>{
 assert.deepEqual([
  damageTextKind({lethal:true,critical:true,source:'pet'}),damageTextKind({critical:true,source:'pet'}),damageTextKind({source:'pet'}),
  damageTextKind({source:'poison'}),damageTextKind({critical:true}),damageTextKind({source:'electric'})
 ],['lethal','critical','pet','dot','critical','normal']);
});
test('presentation-only resource gains use a plus sign and player injuries retain actual negative HP',()=>{
 const previous=globalThis.document,children=[];globalThis.document={createElement:()=>({style:{},remove(){}})};
 try{const pool=new FloatingDamageText({append(n){children.push(n);}},{capacity:2,random:()=>.5});
  pool.spawn({x:0,z:0,value:3,presentationReward:true},0);pool.spawn({x:0,z:0,value:7,source:'player'},0);
  assert.equal(children[0].textContent,'+3');assert.match(children[0].className,/is-crystal/);
  assert.equal(children[1].textContent,'-7');assert.match(children[1].className,/is-player/);pool.dispose();
 }finally{globalThis.document=previous;}
});
