import {waveDifficulty} from './hard-config.js';
import {ScoreBook,levelForXp} from '../framework/core.js';
import {ARENA,BOSS_TYPES,DEFENDER_STEP,ENEMIES,PET_LEVEL_XP,PLAYER_LEVEL_XP,SHOP_RARITY,UPGRADE_POOL,WAVE_SECONDS,WEAPONS} from './config.js';
import {GameplayBalanceConfig,enemyExperience,enemyScore,spawnInterval,spawnPace} from './gameplay-balance-config.js';
import {geckoStage} from './gecko-evolution-config.js';

export const DEFENDER_GAME='home-defender';
export const DEFENDER_RULES='home-defender-v7';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const range=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const finite=v=>Number.isFinite(v);
const weaponPower=level=>1+(level-1)*.55;

export class HomeDefender{
 constructor(seed=1){
  this.seed=seed>>>0;this.state='ready';this.resumeState='playing';this.tick=0;this.wave=1;this.waveTick=0;this.waveRemaining=WAVE_SECONDS[0];
  this.player={x:0,z:0,hp:GameplayBalanceConfig.playerHealth,maxHp:GameplayBalanceConfig.playerHealth,vx:0,vz:0,heading:0,invulnerable:0,slow:0,damage:1,speed:4,armor:0,range:1,magnet:.8,
   attackSpeed:1,dodge:0,critChance:.05,critDamage:1.5,regen:0,regenBank:0,lifeSteal:0,lifeBank:0,knockback:0,luck:0};
  this.input={x:0,z:0};this.book=new ScoreBook();this.xp=0;this.level=1;this.levelChoices=[];this.afterLevel='playing';
  this.pet={owned:false,x:-.8,z:.5,hp:35,maxHp:35,level:1,xp:0,damage:6,range:3.5,cooldown:0,retreat:0,target:null,attackSpeed:1,xpMultiplier:1,
   state:'idle',stateTimer:0,targetId:null,tailTargets:[],tailIndex:0,tailTimer:0,weapon:null};
  this.weapons=[{type:'electric',level:1,cooldown:0}];this.enemies=[];this.projectiles=[];this.crystals=[];this.warnings=[];this.boss=null;
  this.shop=[];this.coins=0;this.kills=0;this.crystalPips=GameplayBalanceConfig.normalCrystalInitialPips;this.completed=0;this.totalDamage=0;this.petDamage=0;this.time=0;this.spawnTimer=GameplayBalanceConfig.initialSpawnSeconds*spawnPace(1)/GameplayBalanceConfig.spawnMultiplier;this.miniBossSpawned=false;
  this.nextId=1;this.events=[];this.trace=[];
 }
 random(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296;}
 get score(){return this.book.points;}
 get bossHp(){return this.boss?.hp??0;}
 start(){if(this.state!=='ready')return false;this.state='playing';this.events.push({type:'wave',wave:1});return true;}
 pause(){if(!['playing','shop','levelup'].includes(this.state))return false;this.resumeState=this.state;this.state='paused';this.input={x:0,z:0};return true;}
 resume(){if(this.state!=='paused')return false;this.state=this.resumeState;return true;}
 command(action,record=true){if(this.state!=='playing'||action?.kind!=='move'||!finite(action.x)||!finite(action.z)||Math.abs(action.x)>1||Math.abs(action.z)>1)return false;
  this.input={x:action.x,z:action.z};if(record)this.trace.push({tick:this.tick,...action});return true;}
 spawnWarning(type,x,z,elite=false){if(this.enemies.length+this.warnings.length>=ARENA.maxEnemies)return false;
  this.warnings.push({type,x,z,elite,age:0});this.events.push({type:'spawnWarning',x,z,kind:type});return true;}
 spawnEnemy(type,x,z,elite=false){const spec=ENEMIES[type];if(!spec)throw new RangeError('Unknown enemy');
  const scale=1+Math.min(1.2,(this.wave-1)*.09),maxHp=Math.round(spec.hp*scale*(elite?2.8:1)*waveDifficulty(this.wave).health);
  const enemy={id:this.nextId++,type,x,z,hp:maxHp,maxHp,speed:spec.speed*(elite?1.12:1)*waveDifficulty(this.wave).speed,damage:spec.damage*(elite?1.4:1),radius:spec.radius*(elite?1.45:1),cooldown:0,slow:0,elite,boss:false};
  this.enemies.push(enemy);return enemy;
 }
 spawnEdge(){const list=['mosquito','ant',...(this.wave>=2?['fly']:[]),...(this.wave>=3?['cockroach']:[]),...(this.wave>=4?['spider']:[]),...(this.wave>=6?['rat']:[]),...(this.wave>=7?['bee']:[])];
  const type=list[Math.floor(this.random()*list.length)],side=Math.floor(this.random()*4),offset=this.random()*2-1;
  const x=side===0?-ARENA.x:side===1?ARENA.x:offset*ARENA.x,z=side===2?-ARENA.z:side===3?ARENA.z:offset*ARENA.z;
  this.spawnWarning(type,x,z,this.wave===8&&this.random()<.3+this.player.luck*.1||this.wave>=9&&this.random()<.16+this.player.luck*.1);
  if(this.wave===9){for(let i=0;i<2;i++){const spread=(this.random()-.5)*2;
   this.spawnWarning(type,clamp(x+(side<2?0:spread),-ARENA.x,ARENA.x),clamp(z+(side>=2?0:spread),-ARENA.z,ARENA.z));
  }}
 }
 spawnBoss(){const keys=Object.keys(BOSS_TYPES),type=keys[Math.floor(this.random()*keys.length)],spec=BOSS_TYPES[type];
  this.boss={id:this.nextId++,type,name:spec.name,x:0,z:-4.4,hp:Math.round(spec.hp*waveDifficulty(this.wave).health),maxHp:Math.round(spec.hp*waveDifficulty(this.wave).health),speed:spec.speed*waveDifficulty(this.wave).speed,damage:spec.damage,radius:1.05,cooldown:0,slow:0,boss:true,
   phase:1,attackIndex:0,attackCooldown:2,warning:null,shield:0};
  this.events.push({type:'bossEnter',name:spec.name,kind:type});
 }
 movePlayer(dt){const p=this.player,input=this.input,length=Math.hypot(input.x,input.z)||1,speed=p.speed*(p.slow>0?.65:1),x=input.x/length*speed,z=input.z/length*speed;
  const blend=1-Math.exp(-12*dt);p.vx+=(x-p.vx)*blend;p.vz+=(z-p.vz)*blend;p.x=clamp(p.x+p.vx*dt,-ARENA.x+.45,ARENA.x-.45);p.z=clamp(p.z+p.vz*dt,-ARENA.z+.45,ARENA.z-.45);
  if(Math.hypot(p.vx,p.vz)>.08)p.heading=Math.atan2(p.vx,p.vz);p.invulnerable=Math.max(0,p.invulnerable-dt);p.slow=Math.max(0,p.slow-dt);
 }
 hurt(amount){const p=this.player;if(p.invulnerable>0||this.state!=='playing')return false;
  if(this.random()<p.dodge){p.invulnerable=.22;this.events.push({type:'dodge'});return false;}
  p.hp=Math.max(0,p.hp-Math.max(1,Math.round(amount*(1-p.armor))));p.invulnerable=.75;this.events.push({type:'hit',hp:p.hp});
  if(p.hp===0){this.state='over';this.events.push({type:'gameOver',score:this.score,wave:this.wave});}return true;
 }
 updateEnemies(dt){const p=this.player;for(const enemy of this.enemies){enemy.cooldown=Math.max(0,enemy.cooldown-dt);enemy.slow=Math.max(0,enemy.slow-dt);
   const dx=p.x-enemy.x,dz=p.z-enemy.z,distance=Math.hypot(dx,dz),rate=enemy.speed*(enemy.slow>0?.45:1);
   if(distance>enemy.radius+.36){enemy.x+=dx/distance*rate*dt;enemy.z+=dz/distance*rate*dt;}
   else if(enemy.cooldown<=0){this.hurt(enemy.damage);enemy.cooldown=1.1;if(this.state==='over')return;}
  }
 }
 chooseTarget(weapon){const spec=WEAPONS[weapon.type],radius=spec.range*this.player.range,eligible=this.enemies.filter(enemy=>range(this.player,enemy)<=radius);
  if(this.boss&&range(this.player,this.boss)<=radius)eligible.push(this.boss);
  eligible.sort((a,b)=>range(this.player,a)-range(this.player,b));
  return eligible[0]??null;
 }
 damageEnemy(enemy,amount,source,knockback=0,visualLevel=1,critical=false,origin=this.player){if(enemy.hp<=0)return;
  const mitigation=enemy.boss?(enemy.shield>0?.55:0):ENEMIES[enemy.type].armor??0;
  const damage=Math.max(1,Math.round(amount*(1-mitigation))),applied=Math.min(enemy.hp,damage);enemy.hp=Math.max(0,enemy.hp-damage);
  if(source==='pet')this.petDamage+=applied;else{this.totalDamage+=applied;this.player.lifeBank+=applied*this.player.lifeSteal;
   if(this.player.lifeBank>=1){const heal=Math.floor(this.player.lifeBank);this.player.lifeBank-=heal;this.player.hp=Math.min(this.player.maxHp,this.player.hp+heal);}}
  if(knockback>0&&!enemy.boss){const dx=enemy.x-origin.x,dz=enemy.z-origin.z,length=Math.hypot(dx,dz)||1;enemy.x+=dx/length*knockback;enemy.z+=dz/length*knockback;}
  this.events.push({type:'damage',x:enemy.x,z:enemy.z,from:{x:origin.x,z:origin.z},value:applied,source,visualLevel,critical,lethal:enemy.hp===0,
   enemyId:enemy.id,radius:enemy.radius,elite:!!enemy.elite,boss:!!enemy.boss,flying:!!ENEMIES[enemy.type]?.flying});
  if(enemy.hp===0)this.kill(enemy);
 }
 kill(enemy){if(enemy.boss){this.xp+=GameplayBalanceConfig.bossExperience*GameplayBalanceConfig.experienceFactor;this.book.award(`boss:${enemy.id}`,500);this.boss=null;this.state='victory';this.completed=10;this.events.push({type:'victory',score:this.score});return;}
  this.enemies=this.enemies.filter(item=>item!==enemy);this.kills++;const spec=ENEMIES[enemy.type];this.book.award(`enemy:${enemy.id}`,enemyScore(spec.score,enemy.elite));
  let value=GameplayBalanceConfig.eliteCrystalValue;
  if(!enemy.elite){this.crystalPips+=GameplayBalanceConfig.normalCrystalPipsPerKill;value=this.crystalPips>=GameplayBalanceConfig.normalCrystalPipsPerDrop?1:0;
   if(value)this.crystalPips-=GameplayBalanceConfig.normalCrystalPipsPerDrop;}
  if(value)this.crystals.push({id:enemy.id,x:enemy.x,z:enemy.z,value,xp:enemyExperience(enemy.type,value)});
  this.events.push({type:'kill',x:enemy.x,z:enemy.z,kind:enemy.type,crystals:value});
 }
 updateWeapons(dt){for(const weapon of this.weapons){if(this.state!=='playing')return;if(weapon.type==='pet')continue;weapon.cooldown=Math.max(0,weapon.cooldown-dt);if(weapon.cooldown>0)continue;
   const spec=WEAPONS[weapon.type],target=this.chooseTarget(weapon);if(!target)continue;
   weapon.cooldown=spec.cooldown/(this.player.attackSpeed*Math.max(1,1+(weapon.level-1)*.18));
   const critical=this.random()<this.player.critChance,damage=spec.damage*weaponPower(weapon.level)*this.player.damage*(critical?this.player.critDamage:1);
   if(spec.mode==='projectile'){
    const dx=target.x-this.player.x,dz=target.z-this.player.z,length=Math.hypot(dx,dz)||1;
    this.projectiles.push({id:this.nextId++,type:weapon.type,x:this.player.x,z:this.player.z,vx:dx/length*spec.projectileSpeed,vz:dz/length*spec.projectileSpeed,
     remaining:spec.range*this.player.range,damage,critical,visualLevel:weapon.level});
   }else if(spec.mode==='pulse'){
    const all=[...this.enemies,...(this.boss?[this.boss]:[])].filter(enemy=>range(this.player,enemy)<=spec.range*this.player.range);
    for(const enemy of all)this.damageEnemy(enemy,damage,weapon.type,this.player.knockback,weapon.level,critical);
   }else if(spec.mode==='arc'||spec.mode==='cone'||spec.mode==='push'){
    const radius=spec.mode==='arc'?1.15:spec.mode==='cone'?1.35:1.2;
    const all=[...this.enemies,...(this.boss?[this.boss]:[])].filter(enemy=>range(enemy,target)<=radius&&range(enemy,this.player)<=spec.range*this.player.range);
    for(const enemy of all.slice(0,spec.mode==='arc'?3:5))this.damageEnemy(enemy,damage,weapon.type,(spec.mode==='push'?.5:0)+this.player.knockback,weapon.level,critical);
   }else{this.damageEnemy(target,damage,weapon.type,(spec.mode==='melee'?.4:0)+this.player.knockback,weapon.level,critical);
    if(spec.mode==='slow'&&target.hp>0)target.slow=Math.max(target.slow,2.5);
    if(spec.mode==='vacuum'&&target.hp>0&&!target.boss){const dx=this.player.x-target.x,dz=this.player.z-target.z,length=Math.hypot(dx,dz)||1;target.x+=dx/length*.5;target.z+=dz/length*.5;target.slow=Math.max(target.slow,1);}
   }
   this.events.push({type:'attack',weapon:weapon.type,visualLevel:weapon.level,from:{x:this.player.x,z:this.player.z},x:target.x,z:target.z,range:spec.range*this.player.range,critical});
  }
 }
 updateProjectiles(dt){for(let i=this.projectiles.length-1;i>=0;i--){const shot=this.projectiles[i],fromX=shot.x,fromZ=shot.z,travel=Math.min(shot.remaining,Math.hypot(shot.vx,shot.vz)*dt);
   const speed=Math.hypot(shot.vx,shot.vz)||1,toX=fromX+shot.vx/speed*travel,toZ=fromZ+shot.vz/speed*travel;
   let impact=null,first=Infinity;for(const enemy of [...this.enemies,...(this.boss?[this.boss]:[])]){
    const ux=toX-fromX,uz=toZ-fromZ,lengthSq=ux*ux+uz*uz||1,t=clamp(((enemy.x-fromX)*ux+(enemy.z-fromZ)*uz)/lengthSq,0,1);
    if(Math.hypot(enemy.x-(fromX+ux*t),enemy.z-(fromZ+uz*t))<=enemy.radius+.18&&t<first){impact=enemy;first=t;}
   }
   if(impact){shot.x=fromX+(toX-fromX)*first;shot.z=fromZ+(toZ-fromZ)*first;this.damageEnemy(impact,shot.damage,shot.type,this.player.knockback,shot.visualLevel,shot.critical);
    this.events.push({type:'projectileHit',weapon:shot.type,x:shot.x,z:shot.z,targetId:impact.id});this.projectiles.splice(i,1);if(this.state!=='playing'){this.projectiles=[];return;}continue;}
   shot.x=toX;shot.z=toZ;shot.remaining-=travel;if(shot.remaining<=0)this.projectiles.splice(i,1);
  }}
 syncPetEvolution(){const pet=this.pet;if(!pet.owned)return;
  const next=levelForXp(pet.xp,PET_LEVEL_XP);if(next!==pet.level){pet.level=next;pet.weapon.level=next;pet.range=geckoStage(next).range;
   this.events.push({type:'petEvolution',level:next,skill:geckoStage(next).skill});}
 }
 updatePet(dt){const pet=this.pet,p=this.player;if(!pet.owned)return;
  const stage=geckoStage(pet.level),all=[...this.enemies,...(this.boss?[this.boss]:[])].filter(enemy=>enemy.hp>0),find=id=>all.find(enemy=>enemy.id===id);
  pet.cooldown=Math.max(0,pet.cooldown-dt);
  if(pet.retreat>0){pet.retreat=Math.max(0,pet.retreat-dt);if(pet.retreat===0){pet.hp=pet.maxHp;pet.state='idle';}return;}
  if(pet.cooldown>.3&&all.some(enemy=>range(pet,enemy)<.5)){pet.hp=Math.max(0,pet.hp-3*dt);
   if(pet.hp===0){pet.retreat=3;pet.state='idle';this.events.push({type:'petRetreat'});return;}}
  if(pet.state==='prepare'){
   pet.stateTimer-=dt;if(pet.stateTimer>0)return;
   const target=find(pet.targetId),targets=stage.skill==='sonic'||stage.skill==='tail'?all.filter(enemy=>range(pet,enemy)<=stage.range+enemy.radius).sort((a,b)=>range(pet,a)-range(pet,b)).slice(0,stage.targets):target&&range(pet,target)<=stage.range+target.radius?[target]:[];
   if(!targets.length){pet.state='follow';return;}
   const critical=this.random()<p.critChance,amount=pet.damage*stage.damage*(critical?p.critDamage:1),from={x:pet.x,z:pet.z};
   pet.cooldown=Math.max(.25,stage.cooldown/pet.attackSpeed);
   this.events.push({type:'petSkill',phase:'attack',skill:stage.skill,level:pet.level,from,to:{x:targets[0].x,z:targets[0].z},range:stage.range,critical});
   if(stage.skill==='tail'){
    pet.tailTargets=targets.map(enemy=>enemy.id);pet.tailIndex=0;pet.tailTimer=0;pet.state='attack';return;
   }
   for(const enemy of targets){if(this.state!=='playing')break;
    if(stage.skill==='tongue')this.events.push({type:'tongue',from,to:{x:enemy.x,z:enemy.z},targetId:enemy.id});
    this.damageEnemy(enemy,amount,'pet',stage.skill==='sonic'?p.knockback*.6:0,pet.level,critical,pet);
   }
   pet.state='recover';pet.stateTimer=.2;return;
  }
  if(pet.state==='attack'){
   const follow={x:p.x-.7,z:p.z+.6},followDistance=range(pet,follow);
   if(followDistance>.4){pet.x+=(follow.x-pet.x)/followDistance*Math.min(followDistance,2.6*dt);pet.z+=(follow.z-pet.z)/followDistance*Math.min(followDistance,2.6*dt);}
   pet.tailTimer+=dt;
   if(pet.tailTimer>=stage.hitInterval&&pet.tailIndex<pet.tailTargets.length){pet.tailTimer-=stage.hitInterval;
    const target=find(pet.tailTargets[pet.tailIndex++]);if(target&&range(pet,target)<=stage.range+target.radius+.6){
     const critical=this.random()<p.critChance,amount=pet.damage*stage.damage*(critical?p.critDamage:1);
     this.events.push({type:'petTailHit',from:{x:pet.x,z:pet.z},to:{x:target.x,z:target.z},targetId:target.id,critical});
     this.damageEnemy(target,amount,'pet',p.knockback*.35,pet.level,critical,pet);
    }
   }
   if(pet.tailIndex>=pet.tailTargets.length){pet.state='recover';pet.stateTimer=.22;this.events.push({type:'petSkill',phase:'return',skill:'tail',level:pet.level,from:{x:pet.x,z:pet.z}});}
   return;
  }
  if(pet.state==='recover'){pet.stateTimer-=dt;if(pet.stateTimer>0)return;pet.state='follow';}
  const target=all.filter(enemy=>range(pet,enemy)<=stage.acquire).sort((a,b)=>range(pet,a)-range(pet,b))[0];
  const goal=target&&pet.cooldown<=0?target:{x:p.x-.7,z:p.z+.6},distance=range(pet,goal);
  if(target&&pet.cooldown<=0&&distance<=stage.range+target.radius){pet.state='prepare';pet.stateTimer=stage.windup;pet.targetId=target.id;
   this.events.push({type:'petSkill',phase:'prepare',skill:stage.skill,level:pet.level,from:{x:pet.x,z:pet.z},to:{x:target.x,z:target.z}});
  }else{pet.state=target&&pet.cooldown<=0?'move':'follow';if(distance>.4){const speed=stage.skill==='bite'?4.1:3.6;pet.x+=(goal.x-pet.x)/distance*Math.min(distance,speed*dt);pet.z+=(goal.z-pet.z)/distance*Math.min(distance,speed*dt);}}
 }
 collectCrystals(){for(let i=this.crystals.length-1;i>=0;i--){const crystal=this.crystals[i];if(range(this.player,crystal)>this.player.magnet)continue;
   const xp=crystal.xp??crystal.value*GameplayBalanceConfig.experienceFactor;
   this.crystals.splice(i,1);this.coins+=crystal.value;this.xp+=xp;if(this.pet.owned){this.pet.xp+=xp*this.pet.xpMultiplier;this.syncPetEvolution();}this.events.push({type:'collect',value:crystal.value});
  }
  if(this.level<PLAYER_LEVEL_XP.length&&this.xp>=PLAYER_LEVEL_XP[this.level]){
   this.level++;this.levelChoices=this.pickChoices(UPGRADE_POOL.filter(item=>this.pet.owned||!['pet','petSpeed','petXp'].includes(item.id)),3);this.afterLevel='playing';this.state='levelup';this.input={x:0,z:0};this.events.push({type:'levelup',level:this.level});
  }
 }
 pickChoices(pool,count){const copy=[...pool],result=[];for(let i=0;i<count&&copy.length;i++){const index=Math.floor(this.random()*copy.length);result.push(copy.splice(index,1)[0]);}return result;}
 upgrade(index,record=true){if(this.state!=='levelup'||!Number.isInteger(index)||index<0||index>=this.levelChoices.length)return false;
  const choice=this.levelChoices[index],p=this.player;
  if(choice.id==='damage')p.damage*=1.2;else if(choice.id==='speed')p.speed*=1.12;
  else if(choice.id==='health'){p.maxHp+=20;p.hp=Math.min(p.maxHp,p.hp+20);}
  else if(choice.id==='armor')p.armor=Math.min(.55,p.armor+.08);
  else if(choice.id==='range')p.range*=1.12;else if(choice.id==='pet')this.pet.damage*=1.2;
  else if(choice.id==='magnet')p.magnet+=.4;
  else if(choice.id==='attackSpeed')p.attackSpeed*=1.12;else if(choice.id==='dodge')p.dodge=Math.min(.45,p.dodge+.05);
  else if(choice.id==='critChance')p.critChance=Math.min(.7,p.critChance+.07);else if(choice.id==='critDamage')p.critDamage+=.2;
  else if(choice.id==='regen')p.regen+=.2;else if(choice.id==='lifeSteal')p.lifeSteal=Math.min(.3,p.lifeSteal+.04);
  else if(choice.id==='knockback')p.knockback+=.16;else if(choice.id==='petSpeed')this.pet.attackSpeed*=1.12;
  else if(choice.id==='petXp')this.pet.xpMultiplier*=1.2;else if(choice.id==='luck')p.luck=Math.min(.5,p.luck+.08);
  this.levelChoices=[];this.state=this.afterLevel;if(record)this.trace.push({tick:this.tick,kind:'upgrade',index});this.events.push({type:'upgrade',kind:choice.id});return true;
 }
 shopOffers(keepLockedPet=false){const pool=[...Object.entries(WEAPONS).map(([type,item])=>({type:'weapon',id:type,name:item.name,cost:item.cost+this.wave*2})),
   {type:'heal',id:'heal',name:'Băng cứu thương',cost:5+this.wave}];
  if(this.pet.owned&&this.pet.level<4)pool.push({type:'pet',id:'pet',name:'Nâng cấp Tắc kè',cost:7+this.wave});
  const petOffer=!this.pet.owned&&!keepLockedPet?{type:'pet',id:'pet',name:'Nhận nuôi Tắc kè',cost:5+this.wave,rarity:'common',locked:false}:null;
  const chosen=this.pickChoices(pool,petOffer?3:4);
  return [...(petOffer?[petOffer]:[]),...chosen.map(item=>{const roll=this.random()+this.player.luck,rarity=roll>.985?'legendary':roll>.84?'rare':roll>.52?'uncommon':'common';
   return {...item,cost:Math.ceil(item.cost*SHOP_RARITY[rarity].cost),rarity,locked:false};})];
 }
 buy(index,record=true){if(this.state!=='shop'||!Number.isInteger(index)||!this.shop[index])return false;
  const item=this.shop[index];if(item.cost>this.coins||item.type==='weapon'&&this.weapons.length>=6||item.type==='pet'&&!this.pet.owned&&this.weapons.length>=6||item.type==='pet'&&this.pet.owned&&this.pet.level>=4)return false;
  this.coins-=item.cost;
  if(item.type==='weapon')this.weapons.push({type:item.id,level:SHOP_RARITY[item.rarity]?.level??1,cooldown:0});
  if(item.type==='heal')this.player.hp=Math.min(this.player.maxHp,this.player.hp+30*(SHOP_RARITY[item.rarity]?.level??1));
  if(item.type==='pet'){if(!this.pet.owned){this.pet.owned=true;this.pet.x=this.player.x-.8;this.pet.z=this.player.z+.5;this.pet.weapon={type:'pet',level:1,cooldown:0};this.weapons.push(this.pet.weapon);this.pet.state='idle';this.pet.range=geckoStage(1).range;this.events.push({type:'petJoin'});}
   else{this.pet.xp+=12*(SHOP_RARITY[item.rarity]?.level??1);this.pet.damage*=1.1;this.syncPetEvolution();}}
  this.shop[index]=null;if(record)this.trace.push({tick:this.tick,kind:'buy',index});this.events.push({type:'buy',kind:item.id});return true;
 }
 merge(record=true){if(this.state!=='shop')return false;
  for(let i=0;i<this.weapons.length;i++)for(let j=i+1;j<this.weapons.length;j++){
   const a=this.weapons[i],b=this.weapons[j];if(a.type!=='pet'&&a.type===b.type&&a.level===b.level&&a.level<4){a.level++;this.weapons.splice(j,1);if(record)this.trace.push({tick:this.tick,kind:'merge'});this.events.push({type:'merge',weapon:a.type,level:a.level});return true;}
  }return false;
 }
 resaleValue(index){const weapon=this.weapons[index];return weapon?.type==='pet'?3:weapon?Math.floor(WEAPONS[weapon.type].cost*weaponPower(weapon.level)*.5):0;}
 sell(index,record=true){if(this.state!=='shop'||!Number.isInteger(index)||index<0||index>=this.weapons.length||this.weapons.length<=1)return false;
  const refund=this.resaleValue(index),[removed]=this.weapons.splice(index,1);this.coins+=refund;
  if(removed.type==='pet'){this.pet.owned=false;this.pet.weapon=null;this.pet.level=1;this.pet.xp=0;this.pet.damage=6;this.pet.range=geckoStage(1).range;this.pet.cooldown=0;this.pet.retreat=0;this.pet.hp=this.pet.maxHp;this.pet.attackSpeed=1;this.pet.xpMultiplier=1;this.pet.state='idle';this.pet.tailTargets=[];this.pet.targetId=null;
   for(const offer of this.shop)if(offer?.type==='pet'){offer.name='Nhận nuôi Tắc kè';offer.cost=5+this.wave;offer.rarity='common';}}
  if(record)this.trace.push({tick:this.tick,kind:'sell',index});return true;
 }
 reroll(record=true){if(this.state!=='shop'||this.coins<3)return false;this.coins-=3;const lockedPet=!this.pet.owned&&this.shop.some(item=>item?.locked&&item.type==='pet'),offers=this.shopOffers(lockedPet);this.shop=this.shop.map(item=>item?.locked?item:offers.shift());if(record)this.trace.push({tick:this.tick,kind:'reroll'});return true;}
 lock(index,record=true){if(this.state!=='shop'||!this.shop[index])return false;this.shop[index].locked=!this.shop[index].locked;if(record)this.trace.push({tick:this.tick,kind:'lock',index});return true;}
 nextWave(record=true){if(this.state!=='shop'||this.wave>=10)return false;
  this.wave++;this.waveTick=0;this.waveRemaining=WAVE_SECONDS[this.wave-1];this.spawnTimer=GameplayBalanceConfig.nextWaveSpawnSeconds*spawnPace(this.wave)/GameplayBalanceConfig.spawnMultiplier;this.miniBossSpawned=false;this.state='playing';this.input={x:0,z:0};
  if(this.wave===10)this.spawnBoss();if(record)this.trace.push({tick:this.tick,kind:'nextWave'});this.events.push({type:'wave',wave:this.wave});return true;
 }
 updateBoss(dt){const boss=this.boss;if(!boss||this.state!=='playing')return;
  boss.shield=Math.max(0,boss.shield-dt);boss.phase=boss.hp>boss.maxHp*.66?1:boss.hp>boss.maxHp*.33?2:3;
  const dx=this.player.x-boss.x,dz=this.player.z-boss.z,length=Math.hypot(dx,dz)||1;
  if(length>boss.radius+1.15){boss.x+=dx/length*boss.speed*(boss.phase===3?1.3:1)*dt;boss.z+=dz/length*boss.speed*(boss.phase===3?1.3:1)*dt;}
  boss.attackCooldown-=dt;
  if(!boss.warning&&boss.attackCooldown<=0){const patterns=BOSS_TYPES[boss.type].attacks,kind=patterns[boss.attackIndex++%patterns.length];
   boss.warning={kind,x:this.player.x,z:this.player.z,age:0,duration:boss.phase===3?.65:.9};boss.attackCooldown=Math.max(1.2,2.7-(boss.phase-1)*.35);
   this.events.push({type:'bossWarning',kind,x:boss.warning.x,z:boss.warning.z});
  }
  if(boss.warning){const warning=boss.warning;warning.age+=dt;if(warning.age>=warning.duration){
    if(['summon','formation'].includes(warning.kind)){for(let i=0;i<2+(boss.phase===3?1:0);i++){
      const angle=this.random()*Math.PI*2,type=boss.type==='ant'?'ant':'mosquito';this.spawnEnemy(type,boss.x+Math.cos(angle)*1.4,boss.z+Math.sin(angle)*1.4);
    }}else if(warning.kind==='shield')boss.shield=3;
    else{if(warning.kind==='charge'||warning.kind==='jump'){boss.x=clamp(warning.x,-ARENA.x+1,ARENA.x-1);boss.z=clamp(warning.z,-ARENA.z+1,ARENA.z-1);}
      if(range(this.player,warning)<(warning.kind==='storm'||warning.kind==='sweep'?2:1.25))this.hurt(boss.damage);
      if(warning.kind==='web'&&range(this.player,warning)<2)this.player.slow=2;
    }
    this.events.push({type:'bossAttack',kind:warning.kind});boss.warning=null;
   }}
 }
 finishWave(){
  this.completed=this.wave;this.book.award(`wave:${this.wave}`,this.wave*20);
  this.enemies=[];this.projectiles=[];this.warnings=[];
  for(const crystal of this.crystals){const xp=crystal.xp??crystal.value*GameplayBalanceConfig.experienceFactor;this.coins+=crystal.value;this.xp+=xp;if(this.pet.owned)this.pet.xp+=xp*this.pet.xpMultiplier;}
  this.crystals=[];if(this.pet.owned)this.syncPetEvolution();
  this.shop=this.shopOffers();this.input={x:0,z:0};
  if(this.level<PLAYER_LEVEL_XP.length&&this.xp>=PLAYER_LEVEL_XP[this.level]){
   this.level++;this.levelChoices=this.pickChoices(UPGRADE_POOL.filter(item=>this.pet.owned||!['pet','petSpeed','petXp'].includes(item.id)),3);this.afterLevel='shop';this.state='levelup';this.events.push({type:'levelup',level:this.level});
  }else this.state='shop';
  this.events.push({type:'shop',wave:this.wave,coins:this.coins});
 }
 step(){if(this.state!=='playing')return;const dt=DEFENDER_STEP;this.tick++;this.time+=dt;this.waveTick++;this.waveRemaining=Math.max(0,WAVE_SECONDS[this.wave-1]-this.waveTick*dt);
  this.movePlayer(dt);
  if(this.player.regen>0&&this.player.hp<this.player.maxHp){this.player.regenBank+=this.player.regen*dt;if(this.player.regenBank>=1){const heal=Math.floor(this.player.regenBank);this.player.regenBank-=heal;this.player.hp=Math.min(this.player.maxHp,this.player.hp+heal);}}
  if(this.wave===5&&!this.miniBossSpawned&&this.waveTick>=Math.round(WAVE_SECONDS[4]*30/2)){
   this.miniBossSpawned=true;const elite=this.spawnEnemy('cockroach',this.player.x>0?-ARENA.x+.8:ARENA.x-.8,this.player.z,true);
   elite.hp*=2;elite.maxHp=elite.hp;elite.damage*=1.2;this.events.push({type:'miniBoss',name:'Gián đầu đàn'});
  }
  this.spawnTimer-=dt;if(this.spawnTimer<=0){this.spawnEdge();this.spawnTimer=spawnInterval(this.wave)+(this.random()-.5)*.15*spawnPace(this.wave)/GameplayBalanceConfig.spawnMultiplier/waveDifficulty(this.wave).density;}
  for(let i=this.warnings.length-1;i>=0;i--){const warning=this.warnings[i];warning.age+=dt;if(warning.age>=ARENA.spawnWarning){this.spawnEnemy(warning.type,warning.x,warning.z,warning.elite);this.warnings.splice(i,1);}}
  this.updateEnemies(dt);if(this.state!=='playing')return;
  this.updateBoss(dt);if(this.state!=='playing')return;
  this.updateWeapons(dt);if(this.state!=='playing')return;
  this.updateProjectiles(dt);if(this.state!=='playing')return;
  this.updatePet(dt);if(this.state!=='playing')return;
  this.collectCrystals();if(this.state!=='playing')return;
  if(this.waveRemaining===0){if(this.wave===10){this.state='over';this.events.push({type:'gameOver',reason:'boss-timeout'});}
   else this.finishWave();}
 }
}

export function replayHomeDefender(trace,seed){
 if(!Array.isArray(trace)||trace.length>12000||!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff)return null;
 let previous=-1;
 for(const action of trace){if(!action||!Number.isInteger(action.tick)||action.tick<previous||action.tick>20000)return null;
  if(action.kind==='move'){if(!finite(action.x)||!finite(action.z)||Math.abs(action.x)>1||Math.abs(action.z)>1)return null;}
  else if(['upgrade','buy','sell','lock'].includes(action.kind)){if(!Number.isInteger(action.index)||action.index<0||action.index>5)return null;}
  else if(!['merge','reroll','nextWave'].includes(action.kind))return null;
  previous=action.tick;
 }
 const game=new HomeDefender(seed);game.start();let cursor=0;
 for(let steps=0;steps<=20000;steps++){
  while(trace[cursor]?.tick===game.tick){const action=trace[cursor++];let valid=false;
   if(action.kind==='move')valid=game.command(action,false);
   else if(action.kind==='upgrade')valid=game.upgrade(action.index,false);
   else if(action.kind==='buy')valid=game.buy(action.index,false);
   else if(action.kind==='sell')valid=game.sell(action.index,false);
   else if(action.kind==='lock')valid=game.lock(action.index,false);
   else if(action.kind==='merge')valid=game.merge(false);
   else if(action.kind==='reroll')valid=game.reroll(false);
   else if(action.kind==='nextWave')valid=game.nextWave(false);
   if(!valid)return null;
  }
  if(game.state==='over'||game.state==='victory')return cursor===trace.length?{score:game.score,level:game.level,caught:game.kills,seconds:game.time,wave:game.completed,victory:game.state==='victory'}:null;
  if(game.state!=='playing')return null;
  game.step();game.events.length=0;
 }
 return null;
}
