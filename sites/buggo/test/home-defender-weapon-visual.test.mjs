import test from 'node:test';
import assert from 'node:assert/strict';
import {WeaponVisualConfig,weaponVisual} from '../public/home-defender/weapon-visual-config.js';
import {itemArt} from '../public/home-defender/item-art.js';
import {LEVEL_COLORS} from '../public/home-defender/inventory-slots.js';
import {HomeDefender} from '../public/home-defender/engine.js';

const weapons=['electric','spray','swatter','vacuum','zapper','wind','trap','gun'];

test('five weapon visual stages share the requested colors without changing the level cap',()=>{
 assert.deepEqual([1,2,3,4,5].map(level=>WeaponVisualConfig[level].color),['#000000','#219653','#1976D2','#9333EA','#E6A000']);
 assert.deepEqual(LEVEL_COLORS,[...Object.values(WeaponVisualConfig).map(stage=>stage.color)]);
 assert.equal(weaponVisual(0).level,1);assert.equal(weaponVisual(99).level,5);
 const game=new HomeDefender(8);game.state='shop';game.weapons=[{type:'electric',level:4,cooldown:0},{type:'electric',level:4,cooldown:0}];
 assert.equal(game.merge(),false);
});

test('all eight weapon silhouettes render black unfilled Basic art and colored surfaces at higher levels',()=>{
 for(const id of weapons){
  const basic=itemArt(id,1);
  assert.match(basic,/data-weapon-level="1"/);
  assert.match(basic,/<svg[^>]+fill="none" stroke="#000000"/);
  assert.doesNotMatch(basic,/defender-weapon-surface/);
  for(const level of [2,3,4,5]){
   const art=itemArt(id,level),stage=WeaponVisualConfig[level];
   assert.match(art,new RegExp(`data-weapon-level="${level}"`));
   assert.ok(art.includes(`fill="${stage.fill}"`));
   assert.ok(art.includes(`stroke="${stage.stroke}"`));
  }
 }
 assert.doesNotMatch(itemArt('heal',5),/data-weapon-level/);
 assert.doesNotMatch(itemArt('pet',5),/data-weapon-level/);
});

test('attack, impact and projectile events carry the firing weapon level as visual metadata',()=>{
 const melee=new HomeDefender(9);melee.start();melee.spawnEdge=()=>{};melee.weapons=[{type:'swatter',level:3,cooldown:0}];melee.spawnEnemy('ant',.8,0);melee.updateWeapons(1/30);
 assert.equal(melee.events.find(event=>event.type==='attack')?.visualLevel,3);
 assert.equal(melee.events.find(event=>event.type==='damage')?.visualLevel,3);
 const ranged=new HomeDefender(10);ranged.start();ranged.spawnEdge=()=>{};ranged.weapons=[{type:'gun',level:4,cooldown:0}];ranged.spawnEnemy('cockroach',4,0);ranged.updateWeapons(1/30);
 assert.equal(ranged.projectiles[0]?.visualLevel,4);
 for(let i=0;i<30&&ranged.projectiles.length;i++)ranged.updateProjectiles(1/30);
 assert.equal(ranged.events.find(event=>event.type==='damage')?.visualLevel,4);
});
