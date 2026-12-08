import test from 'node:test';
import assert from 'node:assert/strict';
import {HomeDefender,replayHomeDefender} from '../public/home-defender/engine.js';
import {HomeDefender as PreviousHomeDefender,replayHomeDefender as replayPreviousDefender} from '../public/home-defender/engine-v1.js';

test('fresh and restarted sessions begin with 50 HP; healing caps at the real maximum',()=>{
 for(const seed of[1,42]){const game=new HomeDefender(seed);assert.equal(game.player.hp,50);assert.equal(game.player.maxHp,50);game.start();game.hurt(20);assert.equal(game.player.hp,30);
  game.state='shop';game.coins=100;game.shop=[{type:'heal',cost:1,rarity:'common'}];assert.ok(game.buy(0));assert.equal(game.player.hp,50);
  game.state='levelup';game.levelChoices=[{id:'health'}];assert.ok(game.upgrade(0));assert.equal(game.player.maxHp,70);assert.equal(game.player.hp,70);
 }
});

test('50 points of damage ends the new session and freezes the engine at zero HP',()=>{
 const game=new HomeDefender(3);game.start();game.player.dodge=0;assert.ok(game.hurt(50));assert.equal(game.player.hp,0);assert.equal(game.state,'over');const tick=game.tick;game.step();assert.equal(game.tick,tick);assert.equal(game.events.filter(e=>e.type==='gameOver').length,1);
});
import {ARENA,BOSS_TYPES,ENEMIES,WEAPONS,WAVE_SECONDS} from '../public/home-defender/config.js';

const start=seed=>{const game=new HomeDefender(seed);game.start();return game;};

test('360-degree movement, fixed step, bounds and pause are deterministic',()=>{
 const game=start(1);game.command({kind:'move',x:1,z:-1});game.step();
 assert.ok(game.player.x>0&&game.player.z<0&&game.player.x<.2);
 for(let i=0;i<180;i++)game.step();
 assert.ok(game.player.x<ARENA.x&&game.player.z>-ARENA.z);
 const snapshot=[game.tick,game.time,game.waveRemaining,game.player.x,game.score];
 assert.equal(game.pause(),true);for(let i=0;i<60;i++)game.step();
 assert.deepEqual([game.tick,game.time,game.waveRemaining,game.player.x,game.score],snapshot);
 assert.equal(game.resume(),true);game.step();assert.equal(game.tick,snapshot[0]+1);
});

test('weapons and gecko auto-target; kills score once and drop collectible crystal',()=>{
 const game=start(2);game.spawnEdge=()=>{};
 const enemy=game.spawnEnemy('ant',1,0);game.player.invulnerable=Infinity;
 for(let i=0;i<90&&enemy.hp>0;i++)game.step();
 assert.equal(enemy.hp,0);assert.equal(game.kills,1);assert.equal(game.score,Math.round(ENEMIES.ant.score*.4));
 if(game.crystals.length){game.player.x=game.crystals[0].x;game.player.z=game.crystals[0].z;game.step();}
 assert.equal(game.crystals.length,0);assert.ok(game.coins>0);assert.equal(game.pet.xp,0);
 const score=game.score;game.damageEnemy(enemy,100,'electric');assert.equal(game.score,score);
 assert.ok(game.events.some(event=>event.type==='attack'));assert.equal(game.events.some(event=>event.type==='tongue'),false);
});

test('Gecko is absent before purchase and joins only after buying the shop offer',()=>{
 const game=start(26);game.spawnEdge=()=>{};game.weapons=[];
 const prey=game.spawnEnemy('fly',-.8,.5);game.step();assert.equal(game.pet.owned,false);assert.equal(game.events.some(event=>event.type==='tongue'),false);
 game.state='shop';game.coins=30;game.shop=game.shopOffers();assert.equal(game.shop[0].id,'pet');assert.match(game.shop[0].name,/Nhận nuôi/);
 assert.equal(game.buy(0),true);assert.equal(game.pet.owned,true);assert.equal(game.pet.level,1);
 game.state='playing';for(let i=0;i<8;i++)game.updatePet(1/30);
 assert.ok(game.events.some(event=>event.type==='petSkill'&&event.skill==='bite'&&event.phase==='attack'));
 assert.ok(prey.hp<prey.maxHp);assert.equal(game.weapons.filter(weapon=>weapon.type==='pet').length,1);
});

test('short swatter waits for nearby prey, zapper pulses in a circle and gun bullet travels before impact',()=>{
 const game=start(32);game.spawnEdge=()=>{};game.weapons=[{type:'swatter',level:1,cooldown:0}];
 const distant=game.spawnEnemy('ant',3,0);game.updateWeapons(1/30);assert.equal(distant.hp,distant.maxHp);assert.equal(game.events.some(event=>event.type==='attack'),false);
 const close=game.spawnEnemy('ant',1,0);game.updateWeapons(1/30);assert.ok(close.hp<close.maxHp);
 const pulse=start(33);pulse.spawnEdge=()=>{};pulse.weapons=[{type:'zapper',level:1,cooldown:0}];
 const left=pulse.spawnEnemy('cockroach',-2,0),right=pulse.spawnEnemy('cockroach',2,0),outside=pulse.spawnEnemy('cockroach',5,0);
 pulse.updateWeapons(1/30);assert.ok(left.hp<left.maxHp&&right.hp<right.maxHp);assert.equal(outside.hp,outside.maxHp);
 assert.equal(pulse.events.find(event=>event.type==='attack')?.range,WEAPONS.zapper.range);
 const gun=start(34);gun.spawnEdge=()=>{};gun.weapons=[{type:'gun',level:1,cooldown:0}];const target=gun.spawnEnemy('cockroach',4,0);
 gun.updateWeapons(1/30);assert.equal(target.hp,target.maxHp);assert.equal(gun.projectiles.length,1);
 for(let i=0;i<30&&gun.projectiles.length;i++)gun.updateProjectiles(1/30);
 assert.ok(target.hp<target.maxHp);assert.equal(gun.projectiles.length,0);assert.ok(gun.events.some(event=>event.type==='projectileHit'));
});

test('enemy contact uses temporary invulnerability and Game Over freezes simulation',()=>{
 const game=start(3);game.spawnEdge=()=>{};game.weapons=[];game.pet.retreat=Infinity;
 game.spawnEnemy('cockroach',0,0);game.step();const hp=game.player.hp;
 assert.ok(hp<50);for(let i=0;i<12;i++)game.step();assert.equal(game.player.hp,hp);
 game.player.hp=1;game.player.invulnerable=0;game.enemies[0].cooldown=0;game.step();
 assert.equal(game.state,'over');assert.equal(game.player.hp,0);
 const tick=game.tick;game.step();assert.equal(game.tick,tick);
 assert.equal(game.events.filter(event=>event.type==='gameOver').length,1);
});

test('shop supports buying, six-slot limit, merge, lock and reroll',()=>{
 const game=start(4);game.state='shop';game.coins=100;
 game.shop=[{type:'weapon',id:'electric',name:'Vợt',cost:5,locked:false},{type:'weapon',id:'electric',name:'Vợt',cost:5,locked:false},
  {type:'heal',id:'heal',name:'Băng',cost:5,locked:false},{type:'pet',id:'pet',name:'Bánh',cost:5,locked:false}];
 assert.equal(game.buy(0),true);assert.equal(game.buy(1),true);assert.equal(game.weapons.length,3);
 assert.equal(game.merge(),true);assert.equal(game.weapons.some(item=>item.level===2),true);
 assert.equal(game.lock(2),true);assert.equal(game.shop[2].locked,true);
 assert.equal(game.reroll(),true);assert.equal(game.shop.length,4);assert.equal(game.shop[2].id,'heal');
 game.weapons=Array.from({length:6},()=>({type:'electric',level:1,cooldown:0}));
 game.shop[0]={type:'weapon',id:'spray',name:'Bình',cost:5,locked:false};assert.equal(game.buy(0),false);
 assert.equal(game.sell(1),true);assert.equal(game.weapons.length,5);
});

test('wave 5 introduces one mini boss, wave 8 elites and wave 9 horde warnings',()=>{
 const game=start(18);game.player.invulnerable=Infinity;game.weapons=[];game.pet.retreat=Infinity;
 game.wave=5;game.waveTick=Math.round(WAVE_SECONDS[4]*30/2)-1;game.spawnTimer=100;game.step();
 assert.equal(game.events.filter(event=>event.type==='miniBoss').length,1);
 assert.equal(game.enemies.filter(enemy=>enemy.elite).length,1);
 for(let i=0;i<30;i++)game.step();assert.equal(game.events.filter(event=>event.type==='miniBoss').length,1);
 game.wave=9;game.warnings=[];game.spawnEdge();assert.equal(game.warnings.length,3);
});

test('build upgrades affect combat and rarity changes purchased weapon tier',()=>{
 const game=start(21);game.spawnEdge=()=>{};game.weapons=[];
 game.state='levelup';game.levelChoices=[{id:'attackSpeed'}];assert.equal(game.upgrade(0),true);assert.ok(game.player.attackSpeed>1);
 game.player.dodge=1;assert.equal(game.hurt(10),false);assert.equal(game.player.hp,50);
 game.player.dodge=0;game.player.invulnerable=0;assert.equal(game.hurt(20),true);
 game.player.invulnerable=Infinity;game.player.lifeSteal=.5;
 const target=game.spawnEnemy('cockroach',0,0);game.damageEnemy(target,20,'electric');assert.ok(game.player.hp>30);assert.ok(game.player.hp<=50);
 game.state='shop';game.coins=100;game.shop=[{type:'weapon',id:'spray',cost:10,rarity:'rare',locked:false}];
 assert.equal(game.buy(0),true);assert.equal(game.weapons[0].level,2);
});

test('all ten authored wave durations advance through shop; boss timeout ends once',()=>{
 const game=start(5);game.player.invulnerable=Infinity;game.spawnEdge=()=>{};game.weapons=[];game.pet.retreat=Infinity;
 for(let wave=1;wave<=9;wave++){
  for(let i=0;i<WAVE_SECONDS[wave-1]*30+2&&game.state==='playing';i++)game.step();
  while(game.state==='levelup')game.upgrade(0);
  assert.equal(game.state,'shop');assert.equal(game.completed,wave);assert.equal(game.enemies.length,0);
  assert.equal(game.nextWave(),true);assert.equal(game.wave,wave+1);
 }
 assert.ok(game.boss);assert.equal(Object.keys(BOSS_TYPES).includes(game.boss.type),true);
 for(let i=0;i<3000&&game.state==='playing';i++)game.step();
 assert.equal(game.state,'over');assert.equal(game.wave,10);assert.equal(game.completed,9);
 assert.equal(game.events.filter(event=>event.type==='gameOver').length,1);
});

test('five distinct final bosses can be defeated without awarding twice',()=>{
 const keys=Object.keys(BOSS_TYPES);assert.equal(keys.length,5);assert.equal(Object.keys(WEAPONS).length,8);
 for(let index=0;index<keys.length;index++){
  const game=start(index+10);game.wave=10;game.random=()=>index/keys.length;game.spawnBoss();
  assert.equal(game.boss.type,keys[index]);assert.equal(BOSS_TYPES[keys[index]].attacks.length,3);
  const boss=game.boss;game.damageEnemy(boss,boss.hp+1000,'electric');
  assert.equal(game.state,'victory');assert.equal(game.completed,10);
  const score=game.score;game.damageEnemy(boss,1000,'electric');assert.equal(game.score,score);
  assert.equal(game.events.filter(event=>event.type==='victory').length,1);
 }
});

test('server replay reproduces a complete run and rejects altered shop commands',()=>{
 const game=start(42);
 for(let i=0;i<16000&&game.state!=='over'&&game.state!=='victory';i++){
  if(game.state==='playing')game.step();else if(game.state==='levelup')game.upgrade(0);else if(game.state==='shop')game.nextWave();
  game.events.length=0;
 }
 assert.ok(['over','victory'].includes(game.state));
 assert.deepEqual(replayHomeDefender(game.trace,42),{score:game.score,level:game.level,caught:game.kills,seconds:game.time,wave:game.completed,victory:game.state==='victory'});
 assert.equal(replayHomeDefender([...game.trace,{tick:game.tick,kind:'buy',index:0}],42),null);
 assert.equal(replayHomeDefender([{tick:0,kind:'move',x:2,z:0}],42),null);
});

test('v1 replay remains valid after the new Pet and weapon rules',()=>{
 const old=new PreviousHomeDefender(42);old.start();
 for(let i=0;i<16000&&old.state!=='over'&&old.state!=='victory';i++){
  if(old.state==='playing')old.step();else if(old.state==='levelup')old.upgrade(0);else if(old.state==='shop')old.nextWave();old.events.length=0;
 }
 assert.ok(['over','victory'].includes(old.state));
 assert.equal(replayPreviousDefender(old.trace,42)?.score,old.score);
});
