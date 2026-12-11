import {ScoreBook,levelForXp} from '../framework/core.js';

export const ROACH_RUNNER_RULES='cockroach-runner-v2';
export const RUNNER_CONFIG=Object.freeze({
 step:1/30,life:3,lanes:[-2.35,0,2.35],laneSwitch:.17,jumpDuration:.78,jumpHeight:1.5,
 slideDuration:.72,dashDuration:.45,dashCooldown:3.2,invulnerability:1.5,
 baseSpeed:8,maxSpeed:17.6,speedByLevel:[1,1.08,1.16,1.24,1.32,1.42,1.52,1.62,1.75,1.9],
 segmentLength:12,viewAhead:75,minPatternGap:19,reactionSeconds:.72,
 distancePointEvery:2,xp:[0,90,220,410,650,950,1310,1740,2250,2850],
 food:[['Hạt đường',5,0xffffff,28],['Vụn bánh mì',10,0xe4af70,25],['Hạt cơm',15,0xfff1cd,20],
  ['Bánh quy',20,0xbe8752,16],['Trái cây',30,0xe9835f,10],['Viên kẹo',50,0xd878b9,6],
  ['Phô mai',80,0xffcc43,4],['Thức ăn vàng',150,0xffde34,2],['Bánh vàng',300,0xffb800,1]],
 colors:[0xbc7044,0xc39a5a,0xb96239,0x6bb565,0xe87b42,0x438fcb,0x4acbc9,0x9c6bba,0xe4b838,0x443827]
});
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const TYPES=['box','beam','gap','slipper','broom','water'];
const avoid=(kind,game)=>kind==='beam'?game.slideTime>0:kind==='gap'||kind==='broom'||kind==='box'?game.jumpTime>0:false;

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
  this.nextPattern=25;this.lastSafeLane=1;this.patterns=[];
  this.generateAhead();
 }
 random(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296;}
 get time(){return this.tick*RUNNER_CONFIG.step;}
 get score(){return this.book.points;}
 get speed(){const c=RUNNER_CONFIG;return Math.min(c.maxSpeed,c.baseSpeed*c.speedByLevel[this.level-1]+Math.min(2.4,this.distance/1800));}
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
  const c=RUNNER_CONFIG,speed=this.speed,spacing=Math.max(c.minPatternGap,speed*(c.reactionSeconds+2*c.laneSwitch+.36));
  const choices=[this.lastSafeLane,clamp(this.lastSafeLane+(this.random()<.5?-1:1),0,2)];
  const safeLane=choices[Math.floor(this.random()*choices.length)];
  const available=TYPES.filter((kind,index)=>this.level>=([1,3,3,2,3,3][index]));
  const kind=available[Math.floor(this.random()*available.length)];
  const lanes=[0,1,2].filter(lane=>lane!==safeLane);
  const blocked=this.level>=5&&this.random()<.32?lanes:[lanes[Math.floor(this.random()*lanes.length)]];
  const pattern={distance:this.nextPattern,spacing,safeLane,kind,hazards:blocked.map(lane=>({id:++this.serial,lane,kind,distance:this.nextPattern,resolved:false}))};
  if(!validatePattern(pattern,this.lastSafeLane,speed))throw new Error('Unreachable runner pattern');
  this.lastSafeLane=safeLane;this.nextPattern+=spacing;this.patterns.push({distance:pattern.distance,safeLane,kind});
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
  if(obstacle.kind==='water'){this.combo=0;this.events.push({type:'slow',lane:obstacle.lane});return;}
  this.life--;this.invulnerable=RUNNER_CONFIG.invulnerability;this.combo=0;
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
  const speed=this.speed*(this.dashTime>0?1.48:1);
  this.distance+=speed*dt;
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
