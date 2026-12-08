import {ScoreBook,levelForXp} from '../framework/core.js';
import {advanceRacerSpeed} from './speed-rules.js';

export const MOUSE_GAME='cheese-heist';
export const CHEESE_RACING_RULES='cheese-racing-v2';
export const RACE_CONFIG=Object.freeze({
 step:1/30,countdown:3,laps:2,radius:14,roadHalfWidth:2.5,checkpoints:6,
 acceleration:7.2,brake:11,drag:1.15,maxSpeed:11.5,reverseSpeed:2.8,
 steering:5.2,lateralGrip:5.5,driftGrip:2.2,driftMinSpeed:4,
 driftThresholds:[.55,1.2,2],driftBoosts:[.65,1.1,1.6],
 nitroDuration:2.2,nitroExtraSpeed:5,nitroAcceleration:9,nitroUse:.35,nitroGain:.18,
 cargoCapacity:30,offroadSpeed:5.2,recoveryDistance:3.9,
 ai:[{name:'Mít',speed:7.3,lane:-1.1,color:0x61adb9},{name:'Bông',speed:8.15,lane:1.05,color:0xe78f9b},{name:'Tí',speed:8.7,lane:0,color:0xe1b44c}],
 cheese:[{name:'Vụn',score:5,weight:1},{name:'Miếng nhỏ',score:10,weight:2},{name:'Lát',score:20,weight:3},{name:'Tam giác',score:50,weight:5}],
 positionBonus:[1000,750,500,300],xp:[0,180,420,730,1110,1560,2090,2700,3400,4200],
 colors:[0xadb4ba,0x9caab7,0x8da3b7,0x79abb8,0x74b9a2,0x8abf71,0xc6ac61,0xdd9669,0xae86bf,0xf0d073]
});
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
export const TRACK_LENGTH=2*Math.PI*RACE_CONFIG.radius;
const finishDistance=TRACK_LENGTH*RACE_CONFIG.laps;
export function trackPosition(progress,lane=0){const theta=progress/RACE_CONFIG.radius;return {x:(RACE_CONFIG.radius+lane)*Math.cos(theta),z:(RACE_CONFIG.radius+lane)*Math.sin(theta),heading:theta===0?0:-theta};}

export class CheeseRacing{
 constructor(seed=1,config=RACE_CONFIG){
  this.config=config;this.finishDistance=TRACK_LENGTH*config.laps;
  this.seed=seed>>>0;this.state='ready';this.tick=0;this.book=new ScoreBook();
  this.progress=0;this.lane=0;this.lateralSpeed=0;this.speed=0;this.input={throttle:0,steer:0,drift:false};
  this.lap=1;this.nextCheckpoint=1;this.lastCheckpoint=0;this.rank=4;this.finishRank=null;
  this.driftTime=0;this.driftBoost=0;this.nitro=0;this.nitroTime=0;this.driftCount=0;
  this.cargoWeight=0;this.pendingCheese=0;this.deliveredCheese=0;this.picked=0;this.lost=0;this.perfectDelivery=false;
  this.level=1;this.stars=0;this.events=[];this.trace=[];
  this.ai=config.ai.map((spec,index)=>({...spec,speed:config.uniformAcceleration?0:spec.speed+(this.random()-.5)*.3,progress:-(index+1)*1.3,finishedAt:null}));
  this.cheese=[];this.generateCheese();
 }
 random(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296;}
 get time(){return Math.max(0,(this.tick-Math.ceil(RACE_CONFIG.countdown/RACE_CONFIG.step))*RACE_CONFIG.step);}
 get countdown(){return Math.max(0,RACE_CONFIG.countdown-this.tick*RACE_CONFIG.step);}
 get score(){return this.book.points;}
 get position(){return trackPosition(this.progress,this.lane);}
 get complete(){return this.progress>=this.finishDistance;}
 start(){if(this.state!=='ready')return;this.state='playing';this.events.push({type:'countdown'});}
 generateCheese(){for(let lap=0;lap<this.config.laps;lap++)for(let slot=0;slot<14;slot++){
  const type=slot%7===6?3:slot%3===0?2:Math.floor(this.random()*2);
  const lane=slot%4===0?0:(this.random()<.5?-.95:.95);
  this.cheese.push({id:`${lap}:${slot}`,progress:lap*TRACK_LENGTH+(slot+1)*TRACK_LENGTH/15,lane,type,collected:false});
 }}
 command(command,record=true){if(this.state!=='playing')return;
  if(command.kind==='drive'&&Number.isFinite(command.throttle)&&Number.isFinite(command.steer)&&typeof command.drift==='boolean'){
   this.input={throttle:clamp(command.throttle,-1,1),steer:clamp(command.steer,-1,1),drift:command.drift};
  }else if(command.kind==='nitro'&&this.nitro>=RACE_CONFIG.nitroUse&&this.nitroTime<=0){
   this.nitro-=RACE_CONFIG.nitroUse;this.nitroTime=RACE_CONFIG.nitroDuration;this.events.push({type:'nitro'});
  }else if(command.kind==='reset'){
   if(this.progress<this.lastCheckpoint||Math.abs(this.lane)>RACE_CONFIG.roadHalfWidth+.5){
    this.progress=Math.max(0,this.lastCheckpoint);this.lane=0;this.lateralSpeed=0;this.speed=0;
    this.events.push({type:'recover'});
   }
  }
  if(record)this.trace.push({tick:this.tick,...command});
 }
 collect(item){if(item.collected)return;const spec=RACE_CONFIG.cheese[item.type];
  if(this.cargoWeight+spec.weight>RACE_CONFIG.cargoCapacity){this.events.push({type:'full'});return;}
  item.collected=true;this.cargoWeight+=spec.weight;this.pendingCheese+=spec.score;this.picked++;
  this.events.push({type:'cheese',value:spec.score,progress:item.progress,lane:item.lane});
 }
 finish(){if(this.state==='over')return;this.progress=this.finishDistance;this.state='over';
  this.finishRank=1+this.ai.filter(racer=>racer.finishedAt!==null&&racer.finishedAt<=this.time).length;this.rank=this.finishRank;
  this.deliveredCheese=this.pendingCheese;this.cargoWeight=0;this.pendingCheese=0;
  this.book.award('delivery',this.deliveredCheese);this.book.award('position',this.config.positionBonus[this.finishRank-1]);
  this.perfectDelivery=this.picked>=8&&this.lost===0;if(this.perfectDelivery)this.book.award('perfect-delivery',100);
  this.level=levelForXp(this.score,RACE_CONFIG.xp);
  this.stars=this.finishRank===1&&this.deliveredCheese>=100?3:this.finishRank<=2&&this.deliveredCheese>=60?2:1;
  this.events.push({type:'finish',rank:this.rank,score:this.score});
 }
 step(){if(this.state!=='playing')return;const c=this.config,dt=c.step;this.tick++;if(this.countdown>0)return;
  const oldProgress=this.progress,offroad=Math.abs(this.lane)>c.roadHalfWidth;
  const cargoPenalty=c.uniformAcceleration?1:1-.1*this.cargoWeight/c.cargoCapacity;
  const uniformSpeed=c.uniformAcceleration?advanceRacerSpeed(this.speed,{lane:this.lane,boost:this.nitroTime>0,driftBoost:this.driftBoost>0,stunned:this.stun>0,throttle:this.input.throttle},c):null;
  const boost=this.nitroTime>0?c.nitroExtraSpeed:0,maxSpeed=(offroad?c.offroadSpeed:c.maxSpeed)*cargoPenalty+boost;
  this.nitroTime=Math.max(0,this.nitroTime-dt);this.driftBoost=Math.max(0,this.driftBoost-dt);
  const acceleration=this.input.throttle>=0?c.acceleration*this.input.throttle*cargoPenalty+(this.nitroTime>0?c.nitroAcceleration:0):-c.brake*Math.abs(this.input.throttle);
  this.speed=clamp(this.speed+(acceleration-Math.sign(this.speed)*c.drag)*dt,-c.reverseSpeed,maxSpeed+(this.driftBoost>0?2.5:0));
  if(uniformSpeed!==null)this.speed=uniformSpeed;
  if(!this.input.throttle&&Math.abs(this.speed)<c.drag*dt)this.speed=0;
  const drifting=this.input.drift&&Math.abs(this.input.steer)>.2&&this.speed>c.driftMinSpeed&&!offroad;
  if(drifting)this.driftTime+=dt;
  else if(this.driftTime>0){const tier=c.driftThresholds.reduce((count,threshold)=>count+(this.driftTime>=threshold),0);
   if(tier){this.driftCount++;this.driftBoost=c.driftBoosts[tier-1];this.nitro=clamp(this.nitro+c.nitroGain*tier,0,1);this.book.award(`drift:${Math.floor(this.progress/8)}`,tier*15);this.events.push({type:'drift',tier});}
   this.driftTime=0;
  }
  if(c.manualSteering)this.advancePlayerMotion(dt);else{
  const grip=drifting?c.driftGrip:c.lateralGrip;
  this.lateralSpeed+=(this.input.steer*c.steering*(.45+.55*Math.abs(this.speed)/c.maxSpeed)-this.lateralSpeed*grip-this.lane*.65)*dt;
  this.lane=clamp(this.lane+this.lateralSpeed*dt,-(c.maxLane??c.recoveryDistance),c.maxLane??c.recoveryDistance);
  if(Math.abs(this.lane)>=c.recoveryDistance){this.lane=Math.sign(this.lane)*c.roadHalfWidth;this.lateralSpeed=0;this.speed=Math.min(this.speed,3);this.events.push({type:'recover'});}
  const onEdge=c.uniformAcceleration&&Math.abs(this.lane)>=c.edgeStart;if(onEdge)this.speed=Math.min(this.speed,c.maxSpeed*c.edgeSpeedFactor);
  this.progress=Math.max(c.minimumProgress??0,Math.min(this.finishDistance,this.progress+this.speed*dt*(this.driftBoost>0&&!onEdge?1.13:1)));
  }
  for(const racer of this.ai){if(racer.finishedAt!==null)continue;
   if(c.uniformAcceleration){racer.speed=advanceRacerSpeed(racer.speed,{lane:racer.lane,boost:racer.nitroTime>0,stunned:racer.stun>0},c);racer.nitroTime=Math.max(0,(racer.nitroTime??0)-dt);}
   racer.progress=Math.min(this.finishDistance,racer.progress+racer.speed*dt*(c.uniformAcceleration?1:1+.015*Math.sin(this.time*1.4+racer.speed)));
   if(racer.progress>=this.finishDistance)racer.finishedAt=this.time;
  }
  this.rank=1+this.ai.filter(racer=>racer.progress>this.progress).length;
  if(this.progress>oldProgress){const stepDistance=TRACK_LENGTH/c.checkpoints;
   while(this.nextCheckpoint<=c.laps*c.checkpoints&&this.progress>=this.nextCheckpoint*stepDistance){
    this.lastCheckpoint=this.nextCheckpoint*stepDistance;
    if(this.nextCheckpoint%c.checkpoints===0){this.lap=Math.min(c.laps,Math.floor(this.nextCheckpoint/c.checkpoints)+1);this.events.push({type:'lap',lap:this.lap});}
    else this.events.push({type:'checkpoint',index:this.nextCheckpoint});
    this.nextCheckpoint++;
   }
   for(const item of this.cheese)if(!item.collected&&item.progress>oldProgress&&item.progress<=this.progress&&Math.abs(this.lane-item.lane)<.9)this.collect(item);
  }
  if(this.complete&&this.nextCheckpoint>c.laps*c.checkpoints)this.finish();
 }
}

export function replayCheeseRacing(trace,seed){if(!Array.isArray(trace)||trace.length>12000)return null;let previous=-1;
 for(const command of trace){if(!command||!Number.isInteger(command.tick)||command.tick<previous||command.tick>=18000||!['drive','nitro','reset'].includes(command.kind))return null;
  if(command.kind==='drive'&&(typeof command.drift!=='boolean'||!Number.isFinite(command.throttle)||!Number.isFinite(command.steer)||Math.abs(command.throttle)>1||Math.abs(command.steer)>1))return null;
  previous=command.tick;
 }
 const game=new CheeseRacing(seed);game.start();let index=0;
 while(game.state==='playing'&&game.tick<18000){while(trace[index]?.tick===game.tick)game.command(trace[index++],false);game.step();game.events.length=0;}
 if(game.state!=='over'||index!==trace.length)return null;
 return {score:game.score,level:game.level,caught:game.picked,seconds:game.time};
}
