import {ScoreBook,levelForXp} from '../framework/core.js';

import {RUNNER_CONFIG,speedAt,distanceAt,timeAt,areaAt,RUNNER_AREAS,nextMilestone} from './runner-config.js';
export {RUNNER_CONFIG} from './runner-config.js';
export const ROACH_RUNNER_RULES='cockroach-runner-v4';
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const avoid=(kind,game)=>game.dashTime>0&&RUNNER_CONFIG.dashThrough.includes(kind)||
 (kind==='beam'?game.slideTime>0:kind!=='hand'&&game.y>=RUNNER_CONFIG.jumpClearance);

export function validatePattern(pattern,previousSafe,speed){
 if(!pattern||!Array.isArray(pattern.hazards)||pattern.hazards.some(item=>item.lane<0||item.lane>2))return false;
 const blocked=new Set(pattern.hazards.map(item=>item.lane));
 const safe=[0,1,2].filter(lane=>!blocked.has(lane));
 const needed=RUNNER_CONFIG.reactionSeconds+Math.abs(pattern.safeLane-previousSafe)*RUNNER_CONFIG.laneSwitch;
 return safe.includes(pattern.safeLane)&&safe.length>0&&pattern.spacing/speed>=needed;
}

export class RoachRunner{
 constructor(seed=1){
  this.seed=seed>>>0;this.state='ready';this.tick=0;this.book=new ScoreBook();
  this.life=RUNNER_CONFIG.life;this.level=1;this.xp=0;this.distance=0;this.collected=0;
  this.lane=1;this.targetLane=1;this.x=0;this.jumpTime=0;this.slideTime=0;this.dashTime=0;this.dashCooldown=0;this.invulnerable=0;
  this.lastLaneDistance=-100;this.lastActionDistance=-100;this.combo=0;this.bestCombo=0;this.comboAt=0;
  this.perfectDodge=0;this.obstacles=[];this.food=[];this.events=[];this.trace=[];this.serial=0;
  this.nextPattern=distanceAt(35);this.lastSafeLane=1;this.patterns=[];this.lastCollision=null;
  this.nextGoal=nextMilestone(0);this.area=0;this.chaseNext=RUNNER_CONFIG.chaseAt;this.chaseRemaining=0;
  for(const lesson of RUNNER_CONFIG.tutorial){const distance=distanceAt(lesson.at);this.obstacles.push({id:++this.serial,lane:1,kind:lesson.kind,distance,resolved:false,cue:lesson.cue});
   this.food.push(...[7,4].map(offset=>({id:++this.serial,lane:1,distance:distance-offset,type:1,collected:false})));}
  this.generateAhead();
 }
 random(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296;}
 get time(){return this.tick*RUNNER_CONFIG.step;}
 get score(){return this.book.points;}
 get speed(){return speedAt(this.time);}
 get y(){if(!this.jumpTime)return 0;const progress=1-this.jumpTime/RUNNER_CONFIG.jumpDuration;return Math.sin(progress*Math.PI)*RUNNER_CONFIG.jumpHeight;}
 command(command,record=true){if(this.state!=='playing')return;
  if(command.kind==='lane'&&Number.isInteger(command.direction)&&Math.abs(command.direction)===1){
   const next=clamp(this.targetLane+command.direction,0,2);
   if(next!==this.targetLane){this.targetLane=next;this.lastLaneDistance=this.distance;this.events.push({type:'lane',lane:next});}
  }else if(command.kind==='jump'&&!this.jumpTime&&!this.slideTime){
   this.jumpTime=RUNNER_CONFIG.jumpDuration;this.lastActionDistance=this.distance;this.events.push({type:'jump'});
  }else if(command.kind==='slide'&&!this.slideTime&&!this.jumpTime){
   this.slideTime=RUNNER_CONFIG.slideDuration;this.lastActionDistance=this.distance;this.events.push({type:'slide'});
  }else if(command.kind==='dash'&&this.dashCooldown<=0){
   this.dashTime=RUNNER_CONFIG.dashDuration;this.dashCooldown=RUNNER_CONFIG.dashCooldown;this.events.push({type:'dash'});
  }
  if(record)this.trace.push({tick:this.tick,...command});
 }
 foodType(){let weight=this.random()*RUNNER_CONFIG.food.reduce((sum,item)=>sum+item[3],0);
  let type=RUNNER_CONFIG.food.findIndex(item=>(weight-=item[3])<0);return type<0?0:type;}
 makePattern(){
  const c=RUNNER_CONFIG,at=timeAt(this.nextPattern),speed=speedAt(at+4),cadence=at<90?3.3-(at-30)/60*.6:Math.max(2.15,2.7-(at-90)/240*.55),spacing=Math.max(c.minPatternGap,speed*cadence*c.patternGapFactor);
  const choices=[this.lastSafeLane,clamp(this.lastSafeLane+(this.random()<.5?-1:1),0,2)];
  const safeLane=choices[Math.floor(this.random()*choices.length)];
  const available=RUNNER_AREAS[areaAt(this.nextPattern)].kinds;
  if(at>=this.chaseNext&&!this.chaseRemaining){this.chaseRemaining=c.chaseLength;this.chaseNext=at+c.chaseEvery;}
  const chase=this.chaseRemaining>0,kind=chase?'hand':available[Math.floor(this.random()*available.length)];
  if(chase)this.chaseRemaining--;
  const lanes=[0,1,2].filter(lane=>lane!==safeLane);
  const blocked=!chase&&at>=c.combinationAt&&this.random()<Math.min(c.combinationChance.maximum,c.combinationChance.initial+(at-30)/c.combinationChance.rampSeconds)?lanes:[lanes[Math.floor(this.random()*lanes.length)]];
  const pattern={distance:this.nextPattern,spacing,safeLane,kind,hazards:blocked.map((lane,index)=>({id:++this.serial,lane,kind:index?available[(available.indexOf(kind)+1)%available.length]:kind,distance:this.nextPattern,resolved:false,chase}))};
  if(!validatePattern(pattern,this.lastSafeLane,speed))throw new Error('Unreachable runner pattern');
  this.lastSafeLane=safeLane;this.nextPattern+=spacing;this.patterns.push({distance:pattern.distance,safeLane,kind,spacing});
  this.obstacles.push(...pattern.hazards);
  for(const offset of [9,6,3])this.food.push({id:++this.serial,lane:safeLane,distance:pattern.distance-offset,type:this.foodType(),collected:false});
 }
 generateAhead(){while(this.nextPattern<this.distance+RUNNER_CONFIG.viewAhead)this.makePattern();}
 reward(id,base){
  const multiplier=this.combo>=19?10:this.combo>=9?5:this.combo>=4?3:this.combo>=1?2:1;
  const points=this.book.award(id,base,multiplier);if(points){this.combo++;this.bestCombo=Math.max(this.bestCombo,this.combo);this.comboAt=this.time;}
  return points;
 }
 hit(obstacle){
  if(this.invulnerable>0)return;
  if(obstacle.cue&&this.time<RUNNER_CONFIG.practiceUntil&&RUNNER_CONFIG.protectLastTutorialLife&&this.life===1){this.invulnerable=RUNNER_CONFIG.invulnerability;this.combo=0;this.events.push({type:'practice',kind:obstacle.cue});return;}
  this.life--;this.invulnerable=RUNNER_CONFIG.invulnerability;this.combo=0;
  this.lastCollision=obstacle.kind;
  this.events.push({type:'hit',lane:obstacle.lane,kind:obstacle.kind});
  if(!this.life){this.state='over';this.events.push({type:'end'});}
 }
 step(){
  if(this.state!=='playing')return;
  const c=RUNNER_CONFIG,dt=c.step,oldDistance=this.distance;this.tick++;
  this.jumpTime=Math.max(0,this.jumpTime-dt);this.slideTime=Math.max(0,this.slideTime-dt);
  this.dashTime=Math.max(0,this.dashTime-dt);this.dashCooldown=Math.max(0,this.dashCooldown-dt);
  this.invulnerable=Math.max(0,this.invulnerable-dt);
  if(this.combo&&this.time-this.comboAt>4)this.combo=0;
  // Dash breaks light obstacles instead of accelerating into unseen hazards.
  const speed=this.speed;
  this.distance+=speed*dt;
  if(this.distance>=this.nextGoal){this.events.push({type:'milestone',value:this.nextGoal});this.nextGoal=nextMilestone(this.distance);}
  const area=areaAt(this.distance);if(area!==this.area){this.area=area;this.events.push({type:'area',value:area});}
  for(const obstacle of this.obstacles)if(!obstacle.warned&&!obstacle.resolved&&obstacle.distance-this.distance<this.speed*(obstacle.chase?3.2:2.8)){
   obstacle.warned=true;if(obstacle.cue||obstacle.chase)this.events.push({type:'cue',kind:obstacle.cue??'chase',lane:obstacle.lane});
  }
  const desired=c.lanes[this.targetLane],step=(c.lanes[1]-c.lanes[0])/c.laneSwitch*dt;
  this.x+=clamp(desired-this.x,-step,step);if(Math.abs(this.x-desired)<.001){this.x=desired;this.lane=this.targetLane;}
  const marker=Math.floor(this.distance/c.distancePointEvery),previous=Math.floor(oldDistance/c.distancePointEvery);
  for(let n=previous+1;n<=marker;n++){this.book.award('distance:'+n,1);this.xp++;}
  for(const food of this.food)if(!food.collected&&food.distance<=this.distance){
   food.collected=true;if(food.distance>oldDistance&&Math.abs(this.x-c.lanes[food.lane])<.85){
    const base=c.food[food.type][1],points=this.reward('food:'+food.id,base);this.xp+=base;this.collected++;
    this.events.push({type:'food',lane:food.lane,value:points});
   }
  }
  for(const obstacle of this.obstacles)if(!obstacle.resolved&&obstacle.distance<=this.distance){
   obstacle.resolved=true;if(obstacle.distance<=oldDistance)continue;
   const nearby=Math.abs(this.x-c.lanes[obstacle.lane])<.8;
   if(nearby){if(!avoid(obstacle.kind,this))this.hit(obstacle);
    else {const points=this.reward('dodge:'+obstacle.id,obstacle.kind==='slipper'?50:40);this.perfectDodge++;
     this.events.push({type:'perfect',lane:obstacle.lane,value:points});}}
   else if(Math.abs(this.x-c.lanes[obstacle.lane])<c.lanes[1]-c.lanes[0]+.6&&this.distance-this.lastLaneDistance<3){
    const points=this.reward('dodge:'+obstacle.id,obstacle.kind==='slipper'?50:30);this.perfectDodge++;
    this.events.push({type:'perfect',lane:obstacle.lane,value:points});
   }
   if(this.state==='over')break;
  }
  this.obstacles=this.obstacles.filter(item=>item.distance>this.distance-4);
  this.food=this.food.filter(item=>item.distance>this.distance-4);
  this.patterns=this.patterns.filter(item=>item.distance>this.distance-4);
  const next=levelForXp(this.xp,c.xp);if(next!==this.level){this.level=next;this.events.push({type:'level',value:next});}
  if(this.state==='playing')this.generateAhead();
 }
}

export function replayRoachRunner(trace,seed){
 if(!Array.isArray(trace)||trace.length>30000)return null;let previous=-1;
 for(const command of trace){if(!command||!Number.isInteger(command.tick)||command.tick<previous||command.tick>=216000||
  !['lane','jump','slide','dash'].includes(command.kind)||
  (command.kind==='lane'&&(!Number.isInteger(command.direction)||Math.abs(command.direction)!==1)))return null;previous=command.tick;}
 const game=new RoachRunner(seed);game.state='playing';let index=0;
 while(game.state==='playing'&&game.tick<216000){while(trace[index]?.tick===game.tick)game.command(trace[index++],false);
  game.step();game.events.length=0;}
 if(game.state!=='over'||index!==trace.length)return null;
 return {score:game.score,level:game.level,caught:game.collected,seconds:game.time,distance:game.distance,
  perfectDodge:game.perfectDodge,bestCombo:game.bestCombo};
}
