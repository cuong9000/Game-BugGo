import {NEST_CONFIG,phaseAt,hazardActive,hazardThreat} from './nest-config.js';
export {NEST_CONFIG,hazardActive,hazardThreat} from './nest-config.js';
export const ANT_RULES='ant-colony-v3', ANT_GAME='ant-colony';
export const CONFIG={seconds:120,step:1/30,speed:4.2,
 caps:[1,2,3,5,8,12,16,20,25,30],xp:[0,20,60,120,220,380,600,900,1300,1800],
 names:['Kiến tập sự','Kiến thợ','Nhóm thu thập','Đội vận chuyển','Đàn kiến nhỏ','Đàn kiến trưởng thành','Đội quân kiến','Quân đoàn kiến','Vương quốc kiến','Đế chế kiến'],
 colors:[0xe98951,0xe8ac45,0x79ac57,0x35adab,0x469bda,0xe1b337,0xec772f,0xd95047,0x9763cf,0xffce38],
 obstacles:[{x:-4,z:-2,r:1.5,type:'box'},{x:4,z:2,r:1.3,type:'bottle'},{x:5,z:-6,r:1.6,type:'box'},{x:-7,z:5,r:1,type:'debris'}],
 terrain:[{x:-3,z:5,r:1.8,type:'water'},{x:6,z:6,r:1.4,type:'crack'}],
 food:[['Hạt đường',5,1,0xffffff,30],['Vụn bánh mì',10,1,0xe9b064,25],['Hạt gạo',15,1,0xffedcd,20],['Bánh quy',25,2,0xbf7d38,15],['Trái cây',40,3,0xef7557,10],['Viên kẹo',60,4,0xda79c4,6],['Bánh kem',100,5,0xffd2ad,4],['Thức ăn vàng',200,3,0xffd337,2],['Kho báu',500,8,0xffae24,0]],
 skills:[['Tăng tốc',2,18,5],['Sức mạnh',3,22,5],['Khiên',4,25,8],['Đóng băng',5,25,2],['Nhân đôi',6,28,5],['Nam châm',7,22,5],['Tiếp viện',8,30,0]],
 comboWindow:8,invasionReward:100,survivalPerAnt:5,survivalPerLevel:10};
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function validPoint(p,margin=.4){return Math.abs(p.x)<12-margin&&Math.abs(p.z)<12-margin&&!CONFIG.obstacles.some(o=>distance(o,p)<o.r+margin);}
export function route(from,to,hazards=[]){
 const cell=p=>[clamp(Math.round(p.x),-11,11),clamp(Math.round(p.z),-11,11)], key=p=>p.join(',');
 const start=cell(from),end=cell(to),queue=[start],parents=new Map([[key(start),null]]);let found;
 for(let i=0;i<queue.length;i++){const p=queue[i];if(key(p)===key(end)){found=p;break;}
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const q=[p[0]+dx,p[1]+dz];if(!parents.has(key(q))&&validPoint({x:q[0],z:q[1]},.65)&&!hazards.some(h=>Math.hypot(q[0]-h.x,q[1]-h.z)<h.r+.65&&Math.hypot(q[0]-h.x,q[1]-h.z)<=Math.hypot(p[0]-h.x,p[1]-h.z)+.01)){parents.set(key(q),p);queue.push(q);}}}
 if(!found)return [];const path=[];for(let p=found;parents.get(key(p));p=parents.get(key(p)))path.unshift({x:p[0],z:p[1]});if(validPoint(to,.65))path.push({...to});return path;
}
export class Colony{
 constructor(seed=1){
  this.seed=seed>>>0;this.state='ready';this.tick=0;this.score=0;this.xp=0;this.level=1;this.life=3;this.nest={x:0,z:9};
  this.ants=[this.ant(0)];this.food=[];this.enemies=[];this.events=[];this.serial=0;this.combo=1;this.bestCombo=1;this.delivered=0;this.lastDelivery=-100;this.streak=0;
  this.effects=Array(7).fill(0);this.cooldowns=Array(7).fill(0);this.rain=0;this.nextRain=25+this.random()*15;this.invasion=0;this.invaded=false;this.giant=false;this.invulnerable=0;this.input={x:0,z:0};this.goal=null;this.trace=[];
  this.phase=1;this.nextHazard=15;this.goalRepath=0;this.tutorialComplete=false;this.endBonus=0;
  for(let i=0;i<20;i++)this.spawn();
  for(const spec of NEST_CONFIG.introFood)this.food.push({...spec,id:++this.serial,team:[],status:'ground',born:0,intro:true});
 }
 random(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296;}
 get time(){return this.tick*CONFIG.step;}get remaining(){return Math.max(0,CONFIG.seconds-this.time);}
 get threats(){return this.enemies.filter(hazardThreat);}
 get carrying(){return this.food.find(f=>f.team.includes(this.ants[0].id));}
 get nestProgress(){const start=CONFIG.xp[this.level-1],end=CONFIG.xp[this.level];return end?Math.max(0,Math.min(1,(this.xp-start)/(end-start))):1;}
 ant(i){return {id:i,x:Math.sin(i*2.4)*.5,z:9+Math.cos(i*2.4)*.5,vx:0,vz:0,angle:0,state:'Idle',job:null,path:[],repath:0,bump:0,bumpCooldown:0};}
 emit(type,x=0,z=9,value=0){this.events.push({type,x,z,value});}
 point(){for(let i=0;i<100;i++){const p={x:(this.random()-.5)*21,z:(this.random()-.5)*21};if(validPoint(p,.8)&&distance(p,this.nest)>(this.level===1?NEST_CONFIG.introRadius:2))return p;}return {x:0,z:0};}
 spawn(type){if(this.food.length>=48)return;if(type===undefined){const allowed=CONFIG.food.map((f,i)=>[i,f[2]<=CONFIG.caps[this.level-1]?f[4]:0]);let n=this.random()*allowed.reduce((s,f)=>s+f[1],0);type=allowed.find(f=>(n-=f[1])<0)?.[0]??0;}this.food.push({...this.point(),id:++this.serial,type,team:[],status:'ground',born:this.time});}
 command(c,record=true){if(this.state!=='playing')return;
  if(c.kind==='move'){this.input={x:clamp(c.x,-1,1),z:clamp(c.z,-1,1)};this.goal=null;}
  if(c.kind==='target'){this.input={x:0,z:0};if(!validPoint(c,.65)||this.threats.some(e=>distance(e,c)<e.r+.65)){this.goal=null;this.ants[0].path=[];this.emit('blocked');}else{this.goal={x:c.x,z:c.z};this.ants[0].path=route(this.ants[0],this.goal,this.threats);this.goalRepath=NEST_CONFIG.routeRefresh;if(!this.ants[0].path.length){this.goal=null;this.emit('blocked');}}}
  if(c.kind==='skill')this.skill(c.index);if(record)this.trace.push({tick:this.tick,...c});
 }
 skill(i){if(!Number.isInteger(i)||!CONFIG.skills[i]||this.level<CONFIG.skills[i][1]||this.cooldowns[i]>0)return;this.cooldowns[i]=CONFIG.skills[i][2];this.effects[i]=CONFIG.skills[i][3];if(i===6)while(this.ants.length<CONFIG.caps[this.level-1])this.ants.push(this.ant(++this.serial));this.emit('skill',this.ants[0].x,this.ants[0].z,i);}
 impact(a,p){if(a.bumpCooldown>0||!CONFIG.obstacles.some(o=>distance(o,p)<o.r+.35))return;a.bump=.24;a.bumpCooldown=.4;this.emit('bump',a.x,a.z);}
 move(a,target,speed,dt){let dx=target.x-a.x,dz=target.z-a.z,d=Math.hypot(dx,dz);if(d<.12){a.vx*=.5;a.vz*=.5;return;}dx/=d;dz/=d;const f=1-Math.exp(-dt*10);a.vx+=(dx*speed-a.vx)*f;a.vz+=(dz*speed-a.vz)*f;const step=Math.min(dt,d/Math.max(speed,.01)),nx=a.x+a.vx*step,nz=a.z+a.vz*step,px={x:nx,z:a.z};if(validPoint(px,.35))a.x=nx;else this.impact(a,px);const pz={x:a.x,z:nz};if(validPoint(pz,.35))a.z=nz;else this.impact(a,pz);const angle=Math.atan2(a.vx,a.vz);a.angle+=Math.atan2(Math.sin(angle-a.angle),Math.cos(angle-a.angle))*Math.min(1,dt*10);}
 navigate(a,target,speed,dt){if(a.repath<=0||!a.path.length){a.path=route(a,target,this.threats);a.repath=NEST_CONFIG.routeRefresh;}a.repath-=dt;while(a.path.length&&distance(a,a.path[0])<.3)a.path.shift();if(a.path.length)this.move(a,a.path[0],speed,dt);}
 release(f){for(const id of f.team){const a=this.ants.find(a=>a.id===id);if(a){a.job=null;a.state='Return';a.path=[];}}f.team=[];f.status='ground';if(!validPoint(f,.8))Object.assign(f,this.point());}
 deliver(f){this.streak=this.time-this.lastDelivery<CONFIG.comboWindow?this.streak+1:1;this.lastDelivery=this.time;this.combo=this.streak>=10?10:this.streak>=6?5:this.streak>=3?3:this.streak>=2?2:1;this.bestCombo=Math.max(this.bestCombo,this.combo);const base=CONFIG.food[f.type][1],points=base*this.combo*(this.effects[4]>0?2:1);this.score+=points;this.xp+=base;this.delivered++;this.tutorialComplete=true;this.invulnerable=Math.max(this.invulnerable,NEST_CONFIG.deliveryImmunity);this.emit('deposit',f.x,f.z,points);this.release(f);this.food=this.food.filter(v=>v!==f);
  while(this.level<10&&this.xp>=CONFIG.xp[this.level]){const old=CONFIG.caps[this.level-1];this.level++;for(let i=old;i<CONFIG.caps[this.level-1];i++)this.ants.push(this.ant(++this.serial));this.emit('level',0,9,this.level);}}
 finish(){if(this.state==='over')return;this.state='over';if(this.life>0){this.endBonus=this.ants.length*CONFIG.survivalPerAnt+this.level*CONFIG.survivalPerLevel;this.score+=this.endBonus;}this.emit('end');}
 step(){if(this.state!=='playing')return;const dt=CONFIG.step;this.tick++;if(this.time>=CONFIG.seconds){this.finish();return;}
  this.effects=this.effects.map(v=>Math.max(0,v-dt));this.cooldowns=this.cooldowns.map(v=>Math.max(0,v-dt));this.invulnerable=Math.max(0,this.invulnerable-dt);for(const a of this.ants){a.bump=Math.max(0,a.bump-dt);a.bumpCooldown=Math.max(0,a.bumpCooldown-dt);}
  const phase=phaseAt(this.time);if(phase!==this.phase){this.phase=phase;this.nextHazard=Math.min(this.nextHazard,this.time+2);this.emit('phase',0,9,phase);if(phase===3){this.rain=5;this.emit('rain');}}
  if(this.time>=this.nextRain){this.rain=5;this.nextRain=this.time+30+this.random()*15;this.emit('rain');}this.rain=Math.max(0,this.rain-dt);if(this.tick%15===0&&this.rain>0)this.spawn(this.random()<.4?7:Math.floor(this.random()*3));if(this.tick%45===0&&this.food.length<24)this.spawn();
  if(this.level>=5&&!this.giant){this.giant=true;this.spawn(8);this.emit('giant');}if(this.level>=6&&!this.invaded){this.invaded=true;this.invasion=10;this.emit('invasion');for(let i=0;i<3;i++)this.hazard();}if(this.invasion>0){this.invasion=Math.max(0,this.invasion-dt);if(!this.invasion){this.score+=CONFIG.invasionReward;this.emit('deposit',0,9,CONFIG.invasionReward);}}if(this.time>=this.nextHazard){this.hazard();this.nextHazard=this.time+NEST_CONFIG.phases[this.phase-1].interval;}
  const leader=this.ants[0],speed=(CONFIG.speed+this.level*.15)*(this.effects[0]>0?1.7:1)*(this.invulnerable>0?.7:1),carrying=this.food.find(f=>f.team.includes(leader.id)&&f.status==='carry');let leaderSpeed=speed*(carrying?1/(1+CONFIG.food[carrying.type][2]*.1):1);if(CONFIG.terrain.some(t=>distance(t,leader)<t.r))leaderSpeed*=.55;
  if(this.goal){this.goalRepath-=dt;if(this.goalRepath<=0){leader.path=route(leader,this.goal,this.threats);this.goalRepath=NEST_CONFIG.routeRefresh;}while(leader.path.length&&distance(leader,leader.path[0])<.3)leader.path.shift();if(leader.path.length)this.move(leader,leader.path[0],leaderSpeed,dt);else this.goal=null;}else if(Math.hypot(this.input.x,this.input.z)>.05)this.move(leader,{x:leader.x+this.input.x,z:leader.z+this.input.z},leaderSpeed,dt);else{leader.vx*=.8;leader.vz*=.8;}leader.state=carrying?'Transport':Math.hypot(leader.vx,leader.vz)>.1?'Follow':'Idle';
  for(const a of this.ants.slice(1)){if(a.job!==null)continue;const danger=this.enemies.find(e=>distance(e,a)<e.r+1.3);if(danger){a.state='Escape';this.navigate(a,{x:clamp(a.x+(a.x-danger.x)*2,-10,10),z:clamp(a.z+(a.z-danger.z)*2,-10,10)},speed*1.2,dt);continue;}const near=this.food.find(f=>f.status==='ground'&&CONFIG.food[f.type][2]===1&&distance(a,f)<2.4);if(near){a.state='Search';this.navigate(a,near,speed,dt);}else{a.state='Follow';const i=this.ants.indexOf(a);this.navigate(a,{x:clamp(leader.x+Math.sin(i*2.4)*(.8+Math.sqrt(i)*.35),-10,10),z:clamp(leader.z+Math.cos(i*2.4)*(.8+Math.sqrt(i)*.35),-10,10)},speed,dt);}}
  for(const f of [...this.food]){const spec=CONFIG.food[f.type];if(f.status==='ground'){
   if(this.effects[5]>0&&spec[2]===1&&distance(f,leader)<4){const p={x:f.x+(leader.x-f.x)*dt*3,z:f.z+(leader.z-f.z)*dt*3};if(validPoint(p,.8))Object.assign(f,p);}
   const first=this.ants.find(a=>a.job===null&&distance(a,f)<.85);if(first){const available=this.ants.filter(a=>a.job===null&&distance(a,f)<5).sort((a,b)=>distance(a,f)-distance(b,f)),required=Math.ceil(spec[2]/(this.effects[1]>0?2:1));if(available.length>=required){f.team=available.slice(0,required).map(a=>a.id);f.status='lift';f.lift=0;for(const a of available.slice(0,required)){a.job=f.id;a.state='Assist';a.path=[];}this.emit('pickup',f.x,f.z);}else if(this.time-(f.hintAt??-99)>3){f.hintAt=this.time;this.emit('team',f.x,f.z,required);}}
  }else{const team=f.team.map(id=>this.ants.find(a=>a.id===id)).filter(Boolean);if(team.length!==f.team.length){this.release(f);continue;}if(f.status==='lift'){team.forEach((a,i)=>{a.state='Collect';if(a!==leader)this.navigate(a,{x:f.x+Math.sin(i*6.28/team.length)*.5,z:f.z+Math.cos(i*6.28/team.length)*.5},speed,dt);});if(team.every(a=>distance(a,f)<1.25)){f.lift+=dt;if(f.lift>.35){f.status='carry';team.forEach(a=>a.path=[]);}}}else{const captain=team.includes(leader)?leader:team[0];if(captain!==leader){captain.state='Transport';this.navigate(captain,this.nest,speed/(1+spec[2]*.1),dt);}f.x=captain.x;f.z=captain.z;team.forEach((a,i)=>{if(a!==captain){a.state='Transport';this.navigate(a,{x:f.x+Math.sin(i*6.28/team.length)*.65,z:f.z+Math.cos(i*6.28/team.length)*.65},speed,dt);}});if(distance(f,this.nest)<1.6)this.deliver(f);}}}
  for(let i=0;i<this.ants.length;i++)for(let j=i+1;j<this.ants.length;j++){const a=this.ants[i],b=this.ants[j],d=distance(a,b);if(d>0&&d<.43){const p={x:b.x+(b.x-a.x)/d*.035,z:b.z+(b.z-a.z)/d*.035};if(validPoint(p))Object.assign(b,p);}}
  for(const e of this.enemies){if(this.effects[3]>0)continue;e.age+=dt;
   if(hazardActive(e)&&distance(e,leader)<e.r&&this.invulnerable===0&&this.time>=NEST_CONFIG.learnSeconds&&distance(leader,this.nest)>NEST_CONFIG.safeRadius){
    if(this.effects[2]>0){this.effects[2]=0;this.invulnerable=NEST_CONFIG.respawnImmunity;this.emit('shield',leader.x,leader.z);continue;}
    this.life--;if(this.ants.length>1){const lost=this.ants.pop();for(const f of this.food)if(f.team.includes(lost.id))this.release(f);}for(const f of this.food)if(f.team.includes(leader.id))this.release(f);this.streak=0;this.combo=1;this.emit('hit',leader.x,leader.z,e.kind);
    Object.assign(leader,{x:this.nest.x,z:this.nest.z,vx:0,vz:0,path:[],job:null,state:'Idle'});this.goal=null;this.input={x:0,z:0};this.invulnerable=NEST_CONFIG.respawnImmunity;if(!this.life){this.finish();return;}
   }}
  this.enemies=this.enemies.filter(e=>e.age<NEST_CONFIG.hazardLifetime);
 }
 hazard(){
  const c=NEST_CONFIG;if(this.time<c.learnSeconds||this.enemies.length>=c.maxHazards)return false;
  for(let i=0;i<c.hazardAttempts;i++){
   const p=i===0&&this.random()<.65?{x:this.ants[0].x,z:this.ants[0].z}:this.point();
   if(!validPoint(p,.65)||distance(p,this.nest)<c.safeRadius+c.hazardRadius+.5||this.enemies.some(e=>distance(e,p)<c.hazardRadius*1.1))continue;
   const danger={...p,r:c.hazardRadius,age:0},threats=[...this.threats,danger];
   // Reject a placement that blocks the leader or a loaded teammate's way home.
   if(this.ants.filter((a,index)=>index===0||a.job!==null).some(a=>distance(a,this.nest)>.5&&!route(a,this.nest,threats).length))continue;
   this.enemies.push({...danger,id:++this.serial,kind:Math.floor(this.random()*5)});this.emit('warning',p.x,p.z);return true;
  }
  return false;
 }

}
export function replayAnt(trace,seed){if(!Array.isArray(trace)||trace.length>10000)return null;let previous=-1;
 for(const c of trace){if(!c||!Number.isInteger(c.tick)||c.tick<previous||c.tick>=3600||!['move','target','skill'].includes(c.kind))return null;if(c.kind==='skill'&&(!Number.isInteger(c.index)||c.index<0||c.index>6))return null;if(c.kind!=='skill'&&(!Number.isFinite(c.x)||!Number.isFinite(c.z)||Math.abs(c.x)>12||Math.abs(c.z)>12))return null;previous=c.tick;}
 const g=new Colony(seed);g.state='playing';let i=0;while(g.state==='playing'){while(trace[i]?.tick===g.tick)g.command(trace[i++],false);g.step();g.events.length=0;}if(i!==trace.length)return null;return {score:g.score,level:g.level,caught:g.delivered,seconds:g.time};}
