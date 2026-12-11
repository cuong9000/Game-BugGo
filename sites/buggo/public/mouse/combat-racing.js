import {RACING_HARD,sweeperSchedule,chooseAIItem} from './hard-config.js';
import {CheeseRacing,RACE_CONFIG as BASE,TRACK_LENGTH} from './engine.js';
import {sampleRacingTrack} from './track-layout.js';
import {RACE_ASSIST} from './race-accessibility.js';
export const CHEESE_RACING_RULES='cheese-racing-v4';
export {TRACK_LENGTH};
export const trackPosition=sampleRacingTrack;
export const RACERS=Object.freeze([
 {name:'Xám',color:0xa6adb8,speed:1,handling:1,kart:'cheese'},
 {name:'Nâu',color:0x9e735b,speed:1.05,handling:.96,kart:'milk'},
 {name:'Trắng',color:0xf2eee2,speed:.98,handling:1.12,kart:'soda'},
 {name:'Đen',color:0x4e515c,speed:.97,handling:.93,kart:'cookie'},
 {name:'Vàng',color:0xe4b855,speed:1.02,handling:1,kart:'peanut'},
 {name:'Kem',color:0xe6ceb1,speed:.99,handling:1.15,kart:'toy'}
]);
export const ITEMS=Object.freeze({rocket:{name:'Cheese Rocket',color:0xffbf43},acorn:{name:'Acorn Missile',color:0xbd8856},beetle:{name:'Homing Beetle',color:0x67c5b2},tomato:{name:'Tomato Bomb',color:0xf26f5a},shield:{name:'Soap Shield',color:0x9be6ed},honey:{name:'Honey Trap',color:0xeeb646},electric:{name:'Electric Bug',color:0x86beff},golden:{name:'Golden Cheese',color:0xffde75}});
export const RACE_CONFIG=Object.freeze({...BASE,acceleration:RACE_ASSIST.acceleration,laps:5,minimumProgress:-TRACK_LENGTH,manualSteering:true,followTrack:true,turnRate:1.55,roadHalfWidth:4.2,maxLane:3.35,recoveryDistance:5.6,uniformAcceleration:true,edgeStart:3,edgeSpeedFactor:.6,positionBonus:[1000,800,650,500,350,200],ai:RACERS.slice(1).map((r,i)=>({...r,speed:BASE.maxSpeed,lane:(i%3-1)*2.4}))});
const wrap=d=>((d+TRACK_LENGTH/2)%TRACK_LENGTH+TRACK_LENGTH)%TRACK_LENGTH-TRACK_LENGTH/2;
export class CombatRacing extends CheeseRacing {
 get position(){const p=trackPosition(this.progress,this.lane);return{...p,heading:this.heading??p.heading};}
 constructor(seed=1){super(seed,RACE_CONFIG);this.rank=6;this.item=null;this.energy=0;this.shield=0;this.invulnerable=0;this.stun=0;this.jump=0;this.trick=false;this.rocketCharge=0;this.launched=false;this.serial=0;this.projectiles=[];this.traps=[];this.itemBoxes=Array.from({length:18},(_,i)=>({id:i,progress:i===0?TRACK_LENGTH*.12:(i+1)*TRACK_LENGTH/6,lane:i<3?0:(i%3-1)*1.2,taken:false}));this.ai.forEach(r=>Object.assign(r,{stun:0,shield:0,invulnerable:0,nextItem:12+this.random()*6}));this.nextRamp=TRACK_LENGTH*RACE_ASSIST.rampFractions[0];this.bumpCooldown=0;this.wallTime=0;this.bestProgress=-12.8;this.stuckFor=0;this.catIndex=0;this.cat=null;this.catHits=0;this.hazardSchedule=sweeperSchedule(TRACK_LENGTH);this.warnedSweepers=new Set();}
 generateCheese(){this.cheese=[];for(let lap=0;lap<5;lap++)for(let slot=0;slot<14;slot++){const type=lap===0?0:slot%7===6?3:slot%3===0?2:Math.floor(this.random()*2),lane=lap===0?0:slot%4===0?0:(this.random()<.5?-.95:.95);this.cheese.push({id:`${lap}:${slot}`,progress:lap*TRACK_LENGTH+(slot+1)*TRACK_LENGTH/15,lane:lap>0&&slot===8?(lap%2?-RACING_HARD.sideCheeseLane:RACING_HARD.sideCheeseLane):lane,type,collected:false});}}
 start(){if(this.state!=='ready')return;this.progress=-12.8;this.heading=trackPosition(this.progress,this.lane).heading;this.itemBoxes.forEach((b,i)=>{b.progress=TRACK_LENGTH*(i<3?[.12,.45,.85][i]:1+Math.floor((i-3)/4)+((i-3)%4+1)/5);b.lane=i<3?0:(i%3-1)*1.2;});this.ai.forEach((r,i)=>{r.progress=-7.6+5.2*Math.floor(i/3);r.lane=[-2.4,0,2.4][i%3];});super.start();}
 command(c,record=true){if(this.state!=='playing')return;
  if(c.kind==='item'){this.useItem(this,this.item);this.item=null;if(record)this.trace.push({tick:this.tick,...c});}
  else if(c.kind==='cheeseTurbo'){if(this.energy>=10){this.energy-=10;this.nitroTime=3;this.shield=3;this.events.push({type:'combatBoost',color:0xffdc62});}if(record)this.trace.push({tick:this.tick,...c});}
  else if(c.kind==='trick'){if(this.jump>.2){this.trick=true;this.events.push({type:'trick'});}if(record)this.trace.push({tick:this.tick,...c});}
  else super.command(c,record);
 }
 collect(item){const before=this.picked;super.collect(item);if(this.picked>before)this.energy=Math.min(10,this.energy+1);}
 recover(){this.lane=0;this.lateralSpeed=0;this.heading=trackPosition(this.progress).heading;this.speed=Math.min(Math.max(0,this.speed),3);this.wallTime=0;this.stuckFor=0;this.bestProgress=this.progress;this.events.push({type:'recover'});}
 advancePlayerMotion(dt){const c=this.config,reference=trackPosition(this.progress,this.lane),steer=this.stun>0?0:this.input.steer,reverse=this.speed<0?-1:1;
  const desired=-steer*(this.input.drift?RACE_ASSIST.driftLateralSpeed:RACE_ASSIST.lateralSpeed)*Math.min(1,Math.abs(this.speed)/3)*reverse;
  this.lateralSpeed+=(desired-this.lateralSpeed)*(1-Math.exp(-dt*RACE_ASSIST.grip));
  const lane=this.lane+this.lateralSpeed*dt;this.lane=Math.max(-c.maxLane,Math.min(c.maxLane,lane));
  if(Math.abs(lane)>c.maxLane&&this.bumpCooldown<=0){this.wallTime=RACE_ASSIST.wallSlow;this.lane=Math.sign(lane)*(c.maxLane-.45);this.lateralSpeed=-Math.sign(lane)*1.2;this.speed=Math.min(this.speed,RACE_ASSIST.wallSpeed);this.bumpCooldown=.8;this.events.push({type:'bump',...reference});}
  if(this.wallTime>0)this.speed=Math.min(this.speed,RACE_ASSIST.wallSpeed);
  const multiplier=this.driftBoost>0&&Math.abs(this.lane)<c.edgeStart?1.13:1;
  this.progress=Math.max(c.minimumProgress,Math.min(this.finishDistance,this.progress+this.speed*dt*multiplier));
  const yaw=Math.max(-.3,Math.min(.3,Math.atan2(this.lateralSpeed,Math.max(3,Math.abs(this.speed)))));this.heading=trackPosition(this.progress,this.lane).heading+yaw;
 }
 hit(target,kind){if(target.invulnerable>0)return;const p=trackPosition(target.progress,target.lane);if(target.shield>0){target.shield=0;this.events.push({type:'shieldBreak',...p});return;}
  target.stun=kind==='honey'?.7:1.1;target.invulnerable=2;target.speed*=.35;
  if(target===this){const lost=Math.min(this.cargoWeight,3);this.cargoWeight-=lost;this.pendingCheese=Math.max(0,this.pendingCheese-lost*5);this.lost+=lost;}
  this.events.push({type:'combatHit',...p,kind,target:target===this?'player':'ai'});
 }
 useItem(owner,type){if(!ITEMS[type])return;const p=trackPosition(owner.progress,owner.lane);this.events.push({type:'itemUse',kind:type,...p});
  if(type==='shield'){owner.shield=5;return;}if(type==='golden'||type==='rocket'){owner.nitroTime=type==='golden'?3:2.2;owner.shield=type==='golden'?3:owner.shield;return;}
  if(type==='honey'){if(this.traps.length<12)this.traps.push({id:++this.serial,progress:owner.progress-1,lane:owner.lane,ttl:6,owner});return;}
  if(type==='electric'){for(const target of [this,...this.ai])if(target!==owner&&Math.abs(wrap(target.progress-owner.progress))<7)this.hit(target,type);return;}
  if(this.projectiles.length<18){const target=[this,...this.ai].filter(r=>r!==owner&&r.progress>owner.progress).sort((a,b)=>a.progress-b.progress)[0];this.projectiles.push({id:++this.serial,kind:type,progress:owner.progress+.7,lane:owner.lane,ttl:3,owner,target,speed:type==='beetle'?17:22});}
 }
 step(){if(this.state!=='playing')return;const dt=RACE_CONFIG.step,old=this.progress;
  this.wallTime=Math.max(0,this.wallTime-dt);
  for(const r of this.ai){const gap=r.progress-this.progress;r.lane+=(Math.sin(this.time*.32+r.nextItem)*2.1-r.lane)*dt*.35;if(this.lap===1&&gap>7)r.speed=Math.min(r.speed,this.config.maxSpeed*.7);}
  if(this.countdown>0){if(this.input.throttle>0)this.rocketCharge+=dt;else this.rocketCharge=0;}
  for(const r of [this,...this.ai]){r.shield=Math.max(0,r.shield-dt);r.invulnerable=Math.max(0,r.invulnerable-dt);r.stun=Math.max(0,r.stun-dt);}
  const input=this.input;this.input={...input,throttle:input.throttle<0?-1:1};if(this.stun>0)this.input={throttle:0,steer:0,drift:false};super.step();this.input=input;
  if(this.countdown>0||this.state!=='playing')return;
  if(!this.launched){this.launched=true;if(this.rocketCharge>.15&&this.rocketCharge<1){this.nitroTime=1.7;this.events.push({type:'rocketStart'});}else if(this.rocketCharge>1.8){this.stun=.75;this.speed=0;this.events.push({type:'burnout'});}}
  this.bumpCooldown=Math.max(0,this.bumpCooldown-dt);
  // Inner-lane shortcut trades speed for a moving sweeper at the exit.
  const sector=(this.progress%TRACK_LENGTH)/TRACK_LENGTH;this.shortcut=sector>.53&&sector<.67&&this.lane<-1.7;
  if(this.shortcut)this.progress=Math.max(this.config.minimumProgress,Math.min(this.finishDistance,this.progress+this.speed*Math.cos(this.heading-trackPosition(this.progress).heading)*dt*.12));
  this.hazardLane=Math.sin(this.time*1.6)*1.8;
  this.hazardProgress=this.hazardSchedule.find(p=>p>=this.progress-.7)??this.hazardSchedule.at(-1);
  if(this.lap>=2)for(const p of this.hazardSchedule){const ahead=p-this.progress;
   if(ahead>0&&ahead<=Math.max(3,this.speed)*RACING_HARD.hazardWarning&&!this.warnedSweepers.has(p)){this.warnedSweepers.add(p);this.events.push({type:'hazardWarning',progress:p,lane:this.hazardLane});}
   if(this.bumpCooldown===0&&Math.abs(ahead)<.7&&Math.abs(this.lane-this.hazardLane)<.7&&this.jump===0){this.hit(this,'acorn');this.bumpCooldown=1;}
  }
  for(const r of this.ai){if(r.finishedAt!==null)continue;if(this.lap>=2&&!r.hardItems){r.nextItem=this.time+Math.max(0,r.nextItem-this.time)/RACING_HARD.aiItemRate;r.hardItems=true;}if(this.time>=r.nextItem){const kind=this.lap>=2?chooseAIItem(r,[this,...this.ai],this.projectiles,()=>this.random()):Object.keys(ITEMS)[Math.floor(this.random()*8)];this.useItem(r,kind);r.nextItem=this.time+(9+this.random()*8)/(this.lap>=2?RACING_HARD.aiItemRate:1);}}
  for(const b of this.itemBoxes)if(!b.taken&&old<b.progress&&this.progress>=b.progress&&Math.abs(this.lane-b.lane)<1.2){b.taken=true;if(!this.item){const choices=Object.keys(ITEMS);this.item=choices[Math.floor(this.random()*choices.length)];this.events.push({type:'itemPickup',kind:this.item});}}
  for(const shot of this.projectiles){shot.ttl-=dt;shot.progress+=shot.speed*dt;if(shot.kind==='beetle'&&shot.target)shot.lane+=(shot.target.lane-shot.lane)*Math.min(1,dt*4);
   for(const r of [this,...this.ai])if(r!==shot.owner&&Math.abs(r.progress-shot.progress)<1&&Math.abs(r.lane-shot.lane)<.9){this.hit(r,shot.kind);if(shot.kind==='tomato')for(const other of [this,...this.ai])if(other!==r&&Math.abs(other.progress-r.progress)<3&&Math.abs(other.lane-r.lane)<2)this.hit(other,'tomato');shot.ttl=0;break;}}
  this.projectiles=this.projectiles.filter(p=>p.ttl>0);
  for(const t of this.traps){t.ttl-=dt;for(const r of [this,...this.ai])if(r!==t.owner&&Math.abs(wrap(r.progress-t.progress))<.8&&Math.abs(r.lane-t.lane)<.8){this.hit(r,'honey');t.ttl=0;break;}}this.traps=this.traps.filter(t=>t.ttl>0);
  for(const r of this.ai)if(this.bumpCooldown===0&&Math.abs(r.progress-this.progress)<.8&&Math.abs(r.lane-this.lane)<.65){this.speed*=.9;this.bumpCooldown=.7;this.events.push({type:'bump',...this.position});}
  if(this.progress>=this.nextRamp){this.nextRamp+=TRACK_LENGTH*.5;this.jump=.95;this.trick=false;this.events.push({type:'jump'});}
  if(this.jump>0){this.jump=Math.max(0,this.jump-dt);if(this.jump===0){if(this.trick)this.nitroTime=1.2;this.events.push({type:'landing',trick:this.trick});}}
  this.rank=1+this.ai.filter(r=>r.progress>this.progress).length;
  if(this.progress>this.bestProgress+.1){this.bestProgress=this.progress;this.stuckFor=0;}else if(this.input.throttle>=0&&this.stun<=0)this.stuckFor+=dt;
  if(this.stuckFor>=RACE_ASSIST.recoverySeconds)this.recover();
  const catAt=RACE_ASSIST.catProgress[this.catIndex];if(!this.cat&&catAt!==undefined&&this.progress>=TRACK_LENGTH*catAt){this.cat={age:0,lane:this.lane,hit:false};this.catIndex++;this.events.push({type:'catWarning'});}
  if(this.cat){this.cat.age+=dt;if(this.cat.age>=RACE_ASSIST.catWarning&&!this.cat.hit){this.cat.hit=true;if(Math.abs(this.lane-this.cat.lane)<.85){this.hit(this,'cat');this.catHits++;}else this.events.push({type:'catDodge'});}if(this.cat.age>RACE_ASSIST.catWarning+RACE_ASSIST.catDuration){this.cat=null;this.events.push({type:'catEnd'});}}
 }
}

export function replayCombatRacing(trace,seed){
 if(!Array.isArray(trace)||trace.length>12000)return null;
 let previous=-1;
 for(const command of trace){
  if(!command||!Number.isInteger(command.tick)||command.tick<previous||command.tick>=18000||
   !['drive','nitro','reset','item','cheeseTurbo','trick'].includes(command.kind))return null;
  const keys=command.kind==='drive'?['tick','kind','throttle','steer','drift']:['tick','kind'];
  if(Object.keys(command).some(key=>!keys.includes(key)))return null;
  if(command.kind==='drive'&&(!Number.isFinite(command.throttle)||Math.abs(command.throttle)>1||
   !Number.isFinite(command.steer)||Math.abs(command.steer)>1||typeof command.drift!=='boolean'))return null;
  previous=command.tick;
 }
 const game=new CombatRacing(seed);game.start();let index=0;
 while(game.state==='playing'&&game.tick<18000){
  while(trace[index]?.tick===game.tick)game.command(trace[index++],false);
  game.step();game.events.length=0;
 }
 if(game.state!=='over'||index!==trace.length)return null;
 return {score:game.score,level:game.level,caught:game.picked,seconds:game.time};
}
