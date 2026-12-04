import {Countdown,ScoreBook,levelForXp} from '../framework/core.js';

export const ROACH_GAME='cockroach-survival';
export const ROACH_RULES='cockroach-survival-v1';
export const ROACH_CONFIG=Object.freeze({
 seconds:120,step:1/30,life:3,bounds:10.8,speed:4.65,acceleration:12,
 dashSpeed:12,dashDuration:.32,dashCooldown:2.5,invulnerability:1.5,
 foodCap:22,foodInterval:1.1,hazardFirst:9,hazardInterval:5.3,hazardWarning:1.35,
 hazardRadius:1.7,perfectWindow:2.55,dodgePoints:20,perfectPoints:50,
 survivalPerSecond:2,levelBonus:10,xp:[0,20,55,110,190,300,450,640,880,1180],
 food:[['Hạt đường',5,0xffffff,28],['Vụn bánh mì',10,0xe4af70,25],['Hạt cơm',15,0xfff1cd,20],
  ['Vụn bánh quy',20,0xbe8752,16],['Trái cây',30,0xe9835f,10],['Viên kẹo',50,0xd878b9,6],
  ['Phô mai',80,0xffcc43,4],['Thức ăn vàng',150,0xffde34,2],['Bánh vàng',300,0xffb800,1]],
 colors:[0xbc7044,0xc27b48,0xc38646,0xb96239,0x9c552f,0x9b6b48,0xa75228,0x854029,0x8a65aa,0xf0b72c],
 obstacles:[{x:-4,z:-3,r:1.3},{x:4.5,z:2.7,r:1.5},{x:6,z:-5,r:1.1}],
 hiding:[{x:-7.5,z:5.5,r:1.5},{x:7.8,z:6.3,r:1.35}],hideLimit:3,hideCooldown:7
});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function validRoachPoint(p,margin=.35){return Math.abs(p.x)<ROACH_CONFIG.bounds-margin&&Math.abs(p.z)<ROACH_CONFIG.bounds-margin&&
 !ROACH_CONFIG.obstacles.some(o=>distance(o,p)<o.r+margin);}

export class RoachGame{
 constructor(seed=1){
  this.seed=seed>>>0;this.state='ready';this.tick=0;this.clock=new Countdown(ROACH_CONFIG.seconds,ROACH_CONFIG.step);
  this.book=new ScoreBook();this.xp=0;this.level=1;this.life=ROACH_CONFIG.life;this.collected=0;
  this.player={x:0,z:6,vx:0,vz:0,angle:0,mode:'Idle'};this.input={x:0,z:0};this.goal=null;
  this.food=[];this.hazards=[];this.events=[];this.serial=0;this.trace=[];
  this.dashTime=0;this.dashCooldown=0;this.invulnerable=0;this.hideTime=0;this.hideCooldown=0;
  this.dodgeStreak=0;this.bestDodge=0;this.lastDodge=-100;this.nextHazard=ROACH_CONFIG.hazardFirst;
  for(let i=0;i<16;i++)this.spawnFood();
 }
 random(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296;}
 get time(){return this.clock.elapsed(this.tick);}
 get remaining(){return this.clock.remaining(this.tick);}
 get score(){return this.book.points;}
 point(){for(let n=0;n<120;n++){const p={x:(this.random()-.5)*19,z:(this.random()-.5)*19};
   if(validRoachPoint(p,.7)&&distance(p,this.player)>2)return p;}return {x:0,z:0};}
 spawnFood(type){if(this.food.length>=ROACH_CONFIG.foodCap)return;
  if(type===undefined){let weight=this.random()*ROACH_CONFIG.food.reduce((sum,item)=>sum+item[3],0);
   type=ROACH_CONFIG.food.findIndex(item=>(weight-=item[3])<0);if(type<0)type=0;}
  this.food.push({...this.point(),id:++this.serial,type,born:this.time});
 }
 command(command,record=true){if(this.state!=='playing')return;
  if(command.kind==='move'){
   this.input={x:clamp(command.x,-1,1),z:clamp(command.z,-1,1)};this.goal=null;
  }else if(command.kind==='target'&&validRoachPoint(command,.5)){
   this.goal={x:command.x,z:command.z};this.input={x:0,z:0};
  }else if(command.kind==='dash'&&this.dashCooldown<=0&&this.player.mode!=='Hide'){
   this.dashTime=ROACH_CONFIG.dashDuration;this.dashCooldown=ROACH_CONFIG.dashCooldown;
   this.events.push({type:'dash',x:this.player.x,z:this.player.z});
  }
  if(record)this.trace.push({tick:this.tick,...command});
 }
 hazard(){
  const target={x:clamp(this.player.x+(this.random()-.5)*1.5,-9,9),z:clamp(this.player.z+(this.random()-.5)*1.5,-9,9)};
  this.hazards.push({...target,id:++this.serial,age:0,resolved:false,kind:'slipper',r:ROACH_CONFIG.hazardRadius});
  this.events.push({type:'warning',...target});
 }
 finish(){if(this.state==='over')return;
  this.state='over';if(this.life>0)this.book.award('survival',Math.floor(this.time)*ROACH_CONFIG.survivalPerSecond+this.level*ROACH_CONFIG.levelBonus);
  this.events.push({type:'end',x:this.player.x,z:this.player.z});
 }
 step(){if(this.state!=='playing')return;const dt=ROACH_CONFIG.step;this.tick++;
  if(this.clock.done(this.tick)){this.finish();return;}
  this.dashTime=Math.max(0,this.dashTime-dt);this.dashCooldown=Math.max(0,this.dashCooldown-dt);
  this.invulnerable=Math.max(0,this.invulnerable-dt);this.hideCooldown=Math.max(0,this.hideCooldown-dt);
  const p=this.player,hiddenZone=ROACH_CONFIG.hiding.find(zone=>distance(p,zone)<zone.r);
  if(hiddenZone&&this.hideCooldown<=0&&this.hideTime<ROACH_CONFIG.hideLimit){this.hideTime+=dt;p.mode='Hide';}
  else{if(this.hideTime>0){this.hideTime=0;this.hideCooldown=ROACH_CONFIG.hideCooldown;}p.mode=this.dashTime>0?'Dash':'Run';}
  let dx=this.input.x,dz=this.input.z;
  if(this.goal){dx=this.goal.x-p.x;dz=this.goal.z-p.z;if(Math.hypot(dx,dz)<.28){this.goal=null;dx=dz=0;}}
  const length=Math.hypot(dx,dz);if(length>1){dx/=length;dz/=length;}
  const speed=(ROACH_CONFIG.speed+this.level*.13)*(this.dashTime>0?ROACH_CONFIG.dashSpeed/ROACH_CONFIG.speed:1)*(p.mode==='Hide'?.28:1);
  const blend=1-Math.exp(-ROACH_CONFIG.acceleration*dt);p.vx+=(dx*speed-p.vx)*blend;p.vz+=(dz*speed-p.vz)*blend;
  const nx=p.x+p.vx*dt,nz=p.z+p.vz*dt;
  if(validRoachPoint({x:nx,z:p.z}))p.x=nx;else p.vx=0;
  if(validRoachPoint({x:p.x,z:nz}))p.z=nz;else p.vz=0;
  if(Math.hypot(p.vx,p.vz)>.1){const angle=Math.atan2(p.vx,p.vz);p.angle+=Math.atan2(Math.sin(angle-p.angle),Math.cos(angle-p.angle))*Math.min(1,dt*12);}
  if(length<.05&&this.dashTime<=0&&p.mode!=='Hide')p.mode='Idle';
  if(p.mode!=='Hide')for(const food of [...this.food])if(distance(p,food)<.75){
   const value=ROACH_CONFIG.food[food.type][1];this.book.award('food:'+food.id,value);
   this.xp+=value;this.collected++;this.food=this.food.filter(item=>item!==food);
   const next=levelForXp(this.xp,ROACH_CONFIG.xp);
   if(next!==this.level){this.level=next;this.events.push({type:'level',x:p.x,z:p.z,value:next});}
   this.events.push({type:'food',x:food.x,z:food.z,value});
  }
  if(this.tick%Math.round(ROACH_CONFIG.foodInterval/ROACH_CONFIG.step)===0&&this.food.length<ROACH_CONFIG.foodCap)this.spawnFood();
  if(this.level>=2&&this.time>=this.nextHazard){this.hazard();this.nextHazard=this.time+Math.max(2.8,ROACH_CONFIG.hazardInterval-this.level*.24);}
  for(const h of this.hazards){h.age+=dt;if(h.resolved||h.age<ROACH_CONFIG.hazardWarning)continue;
   h.resolved=true;const d=distance(p,h),near=d<h.r+ROACH_CONFIG.perfectWindow;
   if(d<h.r&&p.mode!=='Hide'&&this.invulnerable<=0){this.life--;this.invulnerable=ROACH_CONFIG.invulnerability;
    this.dodgeStreak=0;this.events.push({type:'hit',x:p.x,z:p.z});if(!this.life){this.finish();return;}}
   else if(near&&p.mode!=='Hide'){
    const perfect=this.dashTime>0&&d>=h.r&&d<h.r+1.15;
    this.dodgeStreak=this.time-this.lastDodge<8?this.dodgeStreak+1:1;this.lastDodge=this.time;
    this.bestDodge=Math.max(this.bestDodge,this.dodgeStreak);
    const points=this.book.award('dodge:'+h.id,perfect?ROACH_CONFIG.perfectPoints:ROACH_CONFIG.dodgePoints);
    this.events.push({type:perfect?'perfect':'dodge',x:p.x,z:p.z,value:points});
   }
  }
  this.hazards=this.hazards.filter(h=>h.age<ROACH_CONFIG.hazardWarning+.65);
 }
}

export function replayRoach(trace,seed){
 if(!Array.isArray(trace)||trace.length>12000)return null;let previous=-1;
 for(const command of trace){
  if(!command||!Number.isInteger(command.tick)||command.tick<previous||command.tick>=3600||!['move','target','dash'].includes(command.kind))return null;
  if(command.kind!=='dash'&&(!Number.isFinite(command.x)||!Number.isFinite(command.z)||Math.abs(command.x)>12||Math.abs(command.z)>12))return null;
  previous=command.tick;
 }
 const game=new RoachGame(seed);game.state='playing';let index=0;
 while(game.state==='playing'){
  while(trace[index]?.tick===game.tick)game.command(trace[index++],false);
  game.step();game.events.length=0;
 }
 if(index!==trace.length)return null;
 return {score:game.score,level:game.level,caught:game.collected,seconds:game.time};
}
