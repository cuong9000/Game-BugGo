import {Countdown,ScoreBook,levelForXp} from '../framework/core.js';

export const MOSQUITO_HEIST_RULES='mosquito-heist-v2';
export const HEIST_CONFIG=Object.freeze({
 seconds:120,step:1/30,life:3,bounds:{x:7.5,yMin:.65,yMax:5.2,z:5.7},
 speed:4.2,verticalSpeed:3.2,acceleration:11,dashSpeed:10,dashDuration:.3,dashCooldown:2.5,
 approachRange:2.2,feedRange:1.55,landingDuration:.38,escapeRange:2.15,
 alertRate:22,alertDecay:7,globalFeedRate:3,globalFaceRate:4,globalDecay:2,globalHideDecay:12,globalVisitGain:5,globalHitGain:18,globalLocalScale:.35,
 capacity:70,handWarning:.8,handRadius:1.5,invulnerability:1.5,targetDelay:1.25,
 xp:[0,45,110,210,350,530,750,1020,1350,1750],
 targets:[
  {name:'Cánh tay',x:-3.25,y:1.68,z:-.35,rate:10,alert:1,normal:[0,1,0]},
  {name:'Bắp chân',x:0,y:1.68,z:.15,rate:15,alert:1,normal:[0,1,0]},
  {name:'Bàn tay',x:3.15,y:1.68,z:-.25,rate:20,alert:1.12,normal:[0,1,0]}
 ],
 hiding:[{x:-6.5,y:2,z:3.8,r:1.35},{x:6.4,y:2,z:3.5,r:1.3}],
 colors:[0x9ec9cc,0x7fc2c6,0x66b3b9,0x62c9d4,0x4e9fc0,0xb4a9cc,0xcf9baa,0xe37e83,0xa376d3,0xf0c64b]
});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const multiplier=alert=>alert<=30?1:alert<=60?1.5:alert<=85?2:alert<100?3:1;

export class MosquitoHeist{
 constructor(seed=1){
  this.seed=seed>>>0;this.state='ready';this.tick=0;this.clock=new Countdown(HEIST_CONFIG.seconds,HEIST_CONFIG.step);
  this.book=new ScoreBook();this.xp=0;this.level=1;this.life=HEIST_CONFIG.life;this.visits=0;this.perfectEscapes=0;
  this.player={x:0,y:2.2,z:3.6,vx:0,vy:0,vz:0,mode:'Exploration',heading:Math.PI};
  this.input={x:0,y:0,z:0};this.holding=false;this.pending=0;this.pendingAlert=0;
  this.alerts=[0,0,0];this.target={slot:1,id:1,active:true,readyAt:0};this.serial=1;
  this.landing=0;this.landingFrom=null;this.hand=null;this.dashTime=0;this.dashCooldown=0;this.globalAlert=0;this.capacityWarned=false;
  this.invulnerable=0;this.trace=[];this.events=[];
 }
 random(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296;}
 get time(){return this.clock.elapsed(this.tick);}
 get remaining(){return this.clock.remaining(this.tick);}
 get score(){return this.book.points;}
 get spec(){return HEIST_CONFIG.targets[this.target.slot];}
 get alert(){return this.alerts[this.target.slot];}
 get nearTarget(){return this.target.active&&distance(this.player,this.spec)<=HEIST_CONFIG.feedRange;}
 command(command,record=true){
  if(this.state!=='playing')return;
  if(command.kind==='move'&&['x','y','z'].every(key=>Number.isFinite(command[key]))){
   this.input={x:clamp(command.x,-1,1),y:clamp(command.y,-1,1),z:clamp(command.z,-1,1)};
  }else if(command.kind==='feed'){
   this.holding=!!command.down;
   if(this.holding&&this.nearTarget&&['Exploration','Approach','Hide'].includes(this.player.mode)){
    this.player.mode='Landing';this.landing=0;this.landingFrom={x:this.player.x,y:this.player.y,z:this.player.z};
    this.events.push({type:'landing',x:this.spec.x,y:this.spec.y,z:this.spec.z});
   }else if(!this.holding){
    if(this.player.mode==='Landing'){this.player.mode='Approach';this.landing=0;}
    else if(this.player.mode==='Feeding')this.release();
   }
  }else if(command.kind==='dash'&&this.dashCooldown<=0&&!['Feeding','Landing'].includes(this.player.mode)){
   this.dashTime=HEIST_CONFIG.dashDuration;this.dashCooldown=HEIST_CONFIG.dashCooldown;
   this.events.push({type:'dash',x:this.player.x,y:this.player.y,z:this.player.z});
  }
  if(record)this.trace.push({tick:this.tick,...command});
 }
 release(){this.player.mode='Escape';this.pendingAlert=this.alert;
  this.events.push({type:'escape',x:this.player.x,y:this.player.y,z:this.player.z});}
 discard(){this.book.discard('visit:'+this.target.id);this.pending=0;this.pendingAlert=0;this.holding=false;this.capacityWarned=false;}
 nextTarget(){const previous=this.target.slot;
  this.target={slot:(previous+1+Math.floor(this.random()*2))%3,id:++this.serial,active:false,
   readyAt:this.time+HEIST_CONFIG.targetDelay};this.hand=null;}
 confirm(){if(this.pending<=0)return;
  const id='visit:'+this.target.id,base=Math.floor(this.pending);
  this.book.stage(id,base);const points=this.book.confirm(id,multiplier(this.pendingAlert));
  const perfect=this.pendingAlert>=86&&this.pendingAlert<100&&!!this.hand?.resolved;
  if(perfect){this.book.award('perfect:'+id,100);this.perfectEscapes++;}
  this.xp+=points;this.visits++;this.level=levelForXp(this.xp,HEIST_CONFIG.xp);
  this.globalAlert=clamp(this.globalAlert+HEIST_CONFIG.globalVisitGain,0,100);
  this.events.push({type:perfect?'perfect':'score',x:this.player.x,y:this.player.y,z:this.player.z,value:points});
  this.pending=0;this.pendingAlert=0;this.holding=false;this.capacityWarned=false;this.player.mode='Exploration';this.nextTarget();
 }
 hit(){this.life--;this.invulnerable=HEIST_CONFIG.invulnerability;this.globalAlert=clamp(this.globalAlert+HEIST_CONFIG.globalHitGain,0,100);this.discard();this.player.mode='Hit';
  this.events.push({type:'hit',x:this.player.x,y:this.player.y,z:this.player.z});this.nextTarget();
  if(!this.life)this.finish();}
 finish(){if(this.state==='over')return;this.discard();this.state='over';this.events.push({type:'end'});}
 step(){if(this.state!=='playing')return;
  const c=HEIST_CONFIG,dt=c.step,p=this.player;this.tick++;
  if(this.clock.done(this.tick)){this.finish();return;}
  this.dashTime=Math.max(0,this.dashTime-dt);this.dashCooldown=Math.max(0,this.dashCooldown-dt);
  this.invulnerable=Math.max(0,this.invulnerable-dt);
  if(p.mode==='Feeding')this.globalAlert=clamp(this.globalAlert+c.globalFeedRate*dt,0,100);
  else{const face=Math.hypot(p.x,p.y-1.3,p.z+3.05)<2.1;
   this.globalAlert=clamp(this.globalAlert+(face?c.globalFaceRate:-(p.mode==='Hide'?c.globalHideDecay:c.globalDecay))*dt,0,100);}
  for(let index=0;index<this.alerts.length;index++){
   if(p.mode!=='Feeding'||index!==this.target.slot)this.alerts[index]=Math.max(0,this.alerts[index]-c.alertDecay*dt);
  }
  if(!this.target.active&&this.time>=this.target.readyAt){this.target.active=true;this.events.push({type:'target',x:this.spec.x,y:this.spec.y,z:this.spec.z});}
  if(p.mode==='Landing'){
   if(!this.holding||!this.target.active){p.mode='Approach';this.landing=0;}
   else{this.landing+=dt;const t=Math.min(1,this.landing/c.landingDuration),smooth=t*t*(3-2*t);
    p.x=this.landingFrom.x+(this.spec.x-this.landingFrom.x)*smooth;
    p.y=this.landingFrom.y+(this.spec.y+.18-this.landingFrom.y)*smooth;
    p.z=this.landingFrom.z+(this.spec.z+.18-this.landingFrom.z)*smooth;
    p.vx=p.vy=p.vz=0;if(t>=1){p.mode='Feeding';this.events.push({type:'feed',x:p.x,y:p.y,z:p.z});}}
  }
  if(p.mode==='Feeding'){
   if(!this.holding){this.release();}
   else{
    this.pending=Math.min(c.capacity,this.pending+this.spec.rate*dt);
    if(this.pending>=c.capacity&&!this.capacityWarned){this.capacityWarned=true;this.events.push({type:'full',x:p.x,y:p.y,z:p.z});}
    this.alerts[this.target.slot]=Math.min(100,this.alert+c.alertRate*this.spec.alert*dt*(1+(this.level-1)*.05)*(1+this.globalAlert/100*c.globalLocalScale));
    if(this.alert>=85&&!this.hand){this.hand={x:this.spec.x,y:this.spec.y,z:this.spec.z,age:0,resolved:false};
     this.events.push({type:'warning',x:this.spec.x,y:this.spec.y,z:this.spec.z});}
    if(this.alert>=100)this.release();
   }
  }
  if(!['Feeding','Landing'].includes(p.mode)){
   let dx=this.input.x,dy=this.input.y,dz=this.input.z;
   const length=Math.hypot(dx,dy,dz);if(length>1){dx/=length;dy/=length;dz/=length;}
   const load=Math.min(.2,this.pending/250),speed=c.speed*(1-load)*(this.dashTime>0?c.dashSpeed/c.speed:1);
   const blend=1-Math.exp(-c.acceleration*dt);
   p.vx+=(dx*speed-p.vx)*blend;p.vy+=(dy*c.verticalSpeed*(this.dashTime>0?1.4:1)-p.vy)*blend;p.vz+=(dz*speed-p.vz)*blend;
   p.x=clamp(p.x+p.vx*dt,-c.bounds.x,c.bounds.x);p.y=clamp(p.y+p.vy*dt,c.bounds.yMin,c.bounds.yMax);
   p.z=clamp(p.z+p.vz*dt,-c.bounds.z,c.bounds.z);
   // The bed and sleeper occupy the low central volume; target anchors sit above its surface.
   if(Math.abs(p.x)<4.7&&p.z>-4.35&&p.z<1.4&&p.y<1.55)p.y=1.55;
   if(Math.hypot(p.vx,p.vz)>.08){const angle=Math.atan2(p.vx,p.vz);
    p.heading+=Math.atan2(Math.sin(angle-p.heading),Math.cos(angle-p.heading))*Math.min(1,dt*10);}
   const hidden=c.hiding.some(zone=>distance(p,zone)<zone.r);
   if(p.mode==='Escape'){}else if(hidden)p.mode='Hide';
   else if(this.target.active&&distance(p,this.spec)<c.approachRange)p.mode='Approach';
   else p.mode='Exploration';
  }
  if(this.hand&&!this.hand.resolved){this.hand.age+=dt;
   if(this.hand.age>=c.handWarning){this.hand.resolved=true;
    if(distance(p,this.hand)<c.handRadius&&this.invulnerable<=0){this.hit();if(this.state==='over')return;}
    else this.events.push({type:'dodge',x:p.x,y:p.y,z:p.z});}}
  if(this.pending>0&&p.mode==='Escape'&&distance(p,this.spec)>=c.escapeRange&&(!this.hand||this.hand.resolved))this.confirm();
 }
}

export function replayMosquitoHeist(trace,seed){
 if(!Array.isArray(trace)||trace.length>12000)return null;let previous=-1;
 for(const command of trace){if(!command||!Number.isInteger(command.tick)||command.tick<previous||command.tick>=3600||
  !['move','feed','dash'].includes(command.kind))return null;
  if(command.kind==='feed'&&typeof command.down!=='boolean')return null;
  if(command.kind==='move'&&(['x','y','z'].some(key=>!Number.isFinite(command[key])||Math.abs(command[key])>1)))return null;
  previous=command.tick;}
 const game=new MosquitoHeist(seed);game.state='playing';let index=0;
 while(game.state==='playing'){
  while(trace[index]?.tick===game.tick)game.command(trace[index++],false);
  game.step();game.events.length=0;}
 if(index!==trace.length)return null;
 return {score:game.score,level:game.level,caught:game.visits,seconds:game.time};
}
