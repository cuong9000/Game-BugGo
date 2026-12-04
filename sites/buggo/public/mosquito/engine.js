import {Countdown,ScoreBook,levelForXp} from '../framework/core.js';

export const MOSQUITO_GAME='mosquito-mission';
export const MOSQUITO_RULES='mosquito-mission-v1';
export const MOSQUITO_CONFIG=Object.freeze({
 seconds:120,step:1/30,life:3,bounds:{x:7.4,z:5.5},speed:4.1,acceleration:10,
 dashSpeed:10,dashDuration:.28,dashCooldown:2.4,invulnerability:1.5,
 feedRange:1.12,escapeRange:1.55,alertRate:22,alertDecay:7,handWarning:.78,handRadius:1.5,
 targetDelay:1.3,xp:[0,45,110,210,350,530,750,1020,1350,1750],
 targets:[
  {name:'Cánh tay',x:-3.7,z:-.25,rate:10,alert:1},
  {name:'Bắp chân',x:0,z:.15,rate:15,alert:1},
  {name:'Bàn tay',x:3.5,z:-.15,rate:20,alert:1.12},
  {name:'Vai',x:-2.2,z:-2.1,rate:25,alert:1.22},
  {name:'Cổ',x:2.2,z:-2.15,rate:35,alert:1.42},
  {name:'Mục tiêu vàng',x:0,z:-2.7,rate:60,alert:1.7}
 ],
 colors:[0x9ec9cc,0x7fc2c6,0x66b3b9,0x62c9d4,0x4e9fc0,0xb4a9cc,0xcf9baa,0xe37e83,0xa376d3,0xf0c64b]
});
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const multiplier=alert=>alert<=30?1:alert<=60?1.5:alert<=85?2:3;

export class MosquitoGame{
 constructor(seed=1){
  this.seed=seed>>>0;this.state='ready';this.tick=0;this.clock=new Countdown(MOSQUITO_CONFIG.seconds,MOSQUITO_CONFIG.step);
  this.book=new ScoreBook();this.xp=0;this.level=1;this.life=MOSQUITO_CONFIG.life;this.visits=0;
  this.player={x:0,z:3.4,vx:0,vz:0,angle:Math.PI,mode:'Flying'};
  this.input={x:0,z:0};this.goal=null;this.holding=false;this.pending=0;this.pendingAlert=0;
  this.target={slot:1,id:1,active:true,alert:0,readyAt:0};this.targetSerial=1;
  this.hand=null;this.dashTime=0;this.dashCooldown=0;this.invulnerable=0;this.perfectEscapes=0;
  this.trace=[];this.events=[];
 }
 random(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296;}
 get time(){return this.clock.elapsed(this.tick);}
 get remaining(){return this.clock.remaining(this.tick);}
 get score(){return this.book.points;}
 get spec(){return MOSQUITO_CONFIG.targets[this.target.slot];}
 get nearTarget(){return this.target.active&&distance(this.player,this.spec)<=MOSQUITO_CONFIG.feedRange;}
 command(command,record=true){
  if(this.state!=='playing')return;
  if(command.kind==='move'){
   this.input={x:clamp(command.x,-1,1),z:clamp(command.z,-1,1)};this.goal=null;
  }else if(command.kind==='target'&&Number.isFinite(command.x)&&Number.isFinite(command.z)){
   this.goal={x:clamp(command.x,-MOSQUITO_CONFIG.bounds.x,MOSQUITO_CONFIG.bounds.x),
    z:clamp(command.z,-MOSQUITO_CONFIG.bounds.z,MOSQUITO_CONFIG.bounds.z)};this.input={x:0,z:0};
  }else if(command.kind==='feed'){
   this.holding=!!command.down;
   if(!this.holding&&this.player.mode==='Feeding')this.release();
  }else if(command.kind==='dash'&&this.dashCooldown<=0&&this.player.mode!=='Feeding'){
   this.dashTime=MOSQUITO_CONFIG.dashDuration;this.dashCooldown=MOSQUITO_CONFIG.dashCooldown;
   if(this.player.mode!=='Escaping')this.player.mode='Dash';
   this.events.push({type:'dash',x:this.player.x,z:this.player.z});
  }
  if(record)this.trace.push({tick:this.tick,...command});
 }
 release(){
  this.player.mode='Escaping';this.pendingAlert=this.target.alert;
  this.events.push({type:'escape',x:this.player.x,z:this.player.z});
 }
 discard(){this.book.discard('visit:'+this.target.id);this.pending=0;this.pendingAlert=0;this.holding=false;}
 nextTarget(){
  const roll=this.random();const slot=roll<.08?5:Math.floor(this.random()*5);
  this.target={slot,id:++this.targetSerial,active:false,alert:0,readyAt:this.time+MOSQUITO_CONFIG.targetDelay};
  this.hand=null;
 }
 confirm(){
  if(this.pending<=0)return;
  const id='visit:'+this.target.id,base=Math.floor(this.pending);
  this.book.stage(id,base);const points=this.book.confirm(id,multiplier(this.pendingAlert));
  const perfect=this.pendingAlert>=86&&!!this.hand?.resolved;
  if(perfect){this.book.award('perfect:'+id,100);this.perfectEscapes++;}
  this.xp+=points;this.visits++;this.level=levelForXp(this.xp,MOSQUITO_CONFIG.xp);
  this.events.push({type:perfect?'perfect':'score',x:this.player.x,z:this.player.z,value:points});
  this.pending=0;this.pendingAlert=0;this.holding=false;this.player.mode='Flying';this.nextTarget();
 }
 hit(){
  this.life--;this.invulnerable=MOSQUITO_CONFIG.invulnerability;this.discard();this.player.mode='Hit';
  this.events.push({type:'hit',x:this.player.x,z:this.player.z});this.nextTarget();
  if(!this.life)this.finish();
 }
 finish(){
  if(this.state==='over')return;
  this.discard();this.state='over';this.events.push({type:'end',x:this.player.x,z:this.player.z});
 }
 step(){
  if(this.state!=='playing')return;
  const c=MOSQUITO_CONFIG,dt=c.step;this.tick++;
  if(this.clock.done(this.tick)){this.finish();return;}
  this.dashTime=Math.max(0,this.dashTime-dt);this.dashCooldown=Math.max(0,this.dashCooldown-dt);
  this.invulnerable=Math.max(0,this.invulnerable-dt);
  if(!this.target.active&&this.time>=this.target.readyAt){this.target.active=true;this.events.push({type:'target',x:this.spec.x,z:this.spec.z});}
  const p=this.player;
  if(this.holding&&this.nearTarget&&this.pending===0&&p.mode!=='Escaping'){
   p.mode='Feeding';this.goal=null;this.input={x:0,z:0};this.events.push({type:'feed',x:p.x,z:p.z});
  }
  if(p.mode==='Feeding'){
   if(!this.holding||!this.nearTarget){this.release();}
   else{
    this.pending+=this.spec.rate*dt;
    this.target.alert=Math.min(100,this.target.alert+c.alertRate*this.spec.alert*dt*(1+(this.level-1)*.055));
    if(this.target.alert>=85&&!this.hand){this.hand={x:this.spec.x,z:this.spec.z,age:0,resolved:false};this.events.push({type:'warning',x:this.spec.x,z:this.spec.z});}
   }
  }
  if(p.mode!=='Feeding'){
   let dx=this.input.x,dz=this.input.z;
   if(this.goal){dx=this.goal.x-p.x;dz=this.goal.z-p.z;if(Math.hypot(dx,dz)<.22){this.goal=null;dx=dz=0;}}
   const length=Math.hypot(dx,dz);if(length>1){dx/=length;dz/=length;}
   const load=Math.min(.27,this.pending/280);const speed=c.speed*(1-load)*(this.dashTime>0?c.dashSpeed/c.speed:1)*(1+(this.level-1)*.015);
   const blend=1-Math.exp(-c.acceleration*dt);p.vx+=(dx*speed-p.vx)*blend;p.vz+=(dz*speed-p.vz)*blend;
   p.x=clamp(p.x+p.vx*dt,-c.bounds.x,c.bounds.x);p.z=clamp(p.z+p.vz*dt,-c.bounds.z,c.bounds.z);
   if(Math.hypot(p.vx,p.vz)>.08){const angle=Math.atan2(p.vx,p.vz);p.angle+=Math.atan2(Math.sin(angle-p.angle),Math.cos(angle-p.angle))*Math.min(1,dt*10);}
   if(p.mode!=='Escaping')p.mode=this.dashTime>0?'Dash':'Flying';
  }
  if(this.hand&&!this.hand.resolved){
   this.hand.age+=dt;
   if(this.hand.age>=c.handWarning){
    this.hand.resolved=true;
    if(distance(p,this.hand)<c.handRadius&&this.invulnerable<=0){this.hit();if(this.state==='over')return;}
    else this.events.push({type:'dodge',x:p.x,z:p.z});
   }
  }
  if(this.pending>0&&p.mode==='Escaping'&&distance(p,this.spec)>=c.escapeRange&&(!this.hand||this.hand.resolved))this.confirm();
  if(this.target.active&&p.mode!=='Feeding')this.target.alert=Math.max(0,this.target.alert-c.alertDecay*dt);
 }
}

export function replayMosquito(trace,seed){
 if(!Array.isArray(trace)||trace.length>12000)return null;let previous=-1;
 for(const command of trace){
  if(!command||!Number.isInteger(command.tick)||command.tick<previous||command.tick>=3600||!['move','target','feed','dash'].includes(command.kind))return null;
  if(command.kind==='feed'&&typeof command.down!=='boolean')return null;
  if((command.kind==='move'||command.kind==='target')&&(!Number.isFinite(command.x)||!Number.isFinite(command.z)||Math.abs(command.x)>12||Math.abs(command.z)>12))return null;
  previous=command.tick;
 }
 const game=new MosquitoGame(seed);game.state='playing';let index=0;
 while(game.state==='playing'){
  while(trace[index]?.tick===game.tick)game.command(trace[index++],false);
  game.step();game.events.length=0;
 }
 if(index!==trace.length)return null;
 return {score:game.score,level:game.level,caught:game.visits,seconds:game.time};
}
