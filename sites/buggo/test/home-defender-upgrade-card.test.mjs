import test from 'node:test';
import assert from 'node:assert/strict';
import {UPGRADE_POOL} from '../public/home-defender/config.js';
import {HomeDefender} from '../public/home-defender/engine.js';
import {UpgradeCard,UpgradeIconConfig} from '../public/home-defender/upgrade-card.js';

test('every current Level Up choice has distinct filled art and a single accessible card action',()=>{
 assert.deepEqual(Object.keys(UpgradeIconConfig).sort(),UPGRADE_POOL.map(choice=>choice.id).sort());
 const drawings=new Set();
 for(const [index,choice] of UPGRADE_POOL.entries()){
  const card=UpgradeCard(choice,index);
  assert.match(card,/^<button type="button" class="defender-upgrade-card"/);
  assert.equal((card.match(/<button/g)||[]).length,1);
  assert.ok(card.includes(`data-upgrade-id="${choice.id}"`));
  assert.ok(card.includes('<svg class="defender-upgrade-icon"'));
  assert.ok(card.includes('fill="url(#defender-upgrade-'));
  assert.ok(card.includes(`aria-label="${choice.name}, ${choice.detail}"`));
  drawings.add(UpgradeIconConfig[choice.id].drawing);
 }
 assert.equal(drawings.size,UPGRADE_POOL.length);
});

test('selecting a Level Up card applies its stat exactly once and records one upgrade',()=>{
 const game=new HomeDefender(29);game.start();game.state='levelup';game.afterLevel='playing';game.levelChoices=[UPGRADE_POOL.find(choice=>choice.id==='damage'),UPGRADE_POOL.find(choice=>choice.id==='speed'),UPGRADE_POOL.find(choice=>choice.id==='health')];
 const before=game.player.damage;
 assert.equal(game.upgrade(0),true);
 assert.equal(game.upgrade(0),false);
 assert.equal(game.player.damage,before*1.2);
 assert.equal(game.trace.filter(event=>event.kind==='upgrade').length,1);
 assert.equal(game.state,'playing');
});
