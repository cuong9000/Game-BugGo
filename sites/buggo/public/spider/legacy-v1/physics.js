// Frozen 32cffce simulation for historical and pending v1 rounds.
export const STEP=1/60;
export const OBJECT_TYPES=Object.freeze(['WoodenBlock','LeafPlatform','BranchPlatform','MushroomBouncePad','MovingMushroom','Spring','WindFan','SporeDraft','RotatingGear','MovingPlatform','ConveyorBelt','Pulley','PressureSwitch','MovingDoor','FallingRock','CrystalObstacle','FloatingBubble','GravitySwitch','AntCarrier','BeetleObstacle','DragonflyWindZone','AutomaticAnchor']);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const clone=value=>structuredClone(value);
export function segmentDistance(a,b,p){const dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dy*t);}
function crossed(a,b,c,d,tolerance){
 const cross=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
 if(cross(a,b,c)*cross(a,b,d)<=0&&cross(c,d,a)*cross(c,d,b)<=0&&Math.max(a[0],b[0])+tolerance>=Math.min(c[0],d[0])&&Math.max(c[0],d[0])+tolerance>=Math.min(a[0],b[0])&&Math.max(a[1],b[1])+tolerance>=Math.min(c[1],d[1])&&Math.max(c[1],d[1])+tolerance>=Math.min(a[1],b[1]))return true;
 return Math.min(segmentDistance(a,b,c),segmentDistance(a,b,d),segmentDistance(c,d,a),segmentDistance(c,d,b))<=tolerance;
}
function pose(entity,time){const p=entity.position??[entity.x,entity.y],m=entity.motion;if(!m)return [...p];const t=time*(m.speed??1)+(m.phase??0);return [p[0]+(m.x??0)*Math.sin(t),p[1]+(m.y??0)*Math.sin(t+(m.yPhase??0))];}
export function validateLevel(spec){
 if(!spec||!Number.isInteger(spec.id)||spec.id<1||spec.id>50)throw Error('Level ID must be 1–50');
 if(spec.roundSeconds!==20)throw Error('Every level must last 20 seconds');
 if(!spec.bodies?.length||!spec.targets?.length||spec.stars?.length!==3)throw Error('A level needs bodies, targets and exactly three stars');
 if(!spec.bodies.some(body=>body.role!=='weight')||!Number.isInteger(spec.world)||spec.world<1||spec.world>5)throw Error('A level needs a fly and a valid chapter');
 for(const body of spec.bodies)if(!['Fly','GoldenFly','FallingRock','Counterweight'].includes(body.type))throw Error('Unknown body type');
 const finitePoint=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);
 const ids=new Set();for(const item of [...spec.bodies,...spec.targets,...spec.objects,...spec.ropes]){if(typeof item.id!=='string'||ids.has(item.id))throw Error('Object IDs must be unique');ids.add(item.id);}
 for(const item of [...spec.bodies,...spec.targets,...spec.objects])if(!finitePoint(item.position))throw Error('Invalid object position');
 for(const p of spec.stars)if(!finitePoint(p))throw Error('Invalid star position');
 for(const rope of spec.ropes)if(!finitePoint(rope.anchor)||!spec.bodies.some(body=>body.id===rope.body)||!(rope.length>0))throw Error('Invalid rope definition');
 for(const item of spec.objects)if(!OBJECT_TYPES.includes(item.type))throw Error('Unknown interactive object: '+item.type);
 if(!finitePoint(spec.gravity))throw Error('Invalid gravity');
 if(spec.gravity.some(value=>Math.abs(value)>30))throw Error('Gravity exceeds the safe simulation range');
 for(const item of [...spec.bodies,...spec.targets,...spec.objects,...spec.ropes]){
  for(const key of['w','h','radius','length','stiffness','damping','boost','restitution','spin','speed','after','breakAfter','lift','linkX','linkY'])if(item[key]!==undefined&&(!Number.isFinite(item[key])||Math.abs(item[key])>150))throw Error('Invalid numeric property: '+key);
  for(const key of['w','h','radius','length','stiffness'])if(item[key]!==undefined&&item[key]<=0)throw Error(key+' must be positive');
  for(const key of['force','velocity','offset','gravity'])if(item[key]!==undefined&&(!finitePoint(item[key])||item[key].some(value=>Math.abs(value)>40)))throw Error('Invalid vector property: '+key);
  if(item.motion)for(const value of Object.values(item.motion))if(!Number.isFinite(value)||Math.abs(value)>12)throw Error('Invalid motion');
 }
 const objectIds=new Set(spec.objects.map(object=>object.id));
 for(const object of spec.objects){if(object.requires&&!objectIds.has(object.requires))throw Error('Unknown activation source');for(const id of object.activates??[])if(!objectIds.has(id))throw Error('Unknown activation target');if(object.linkWeight&&!spec.bodies.some(body=>body.id===object.linkWeight&&body.role==='weight'))throw Error('Unknown counterweight');}
 for(const action of spec.solution?.actions??[])if(!Number.isInteger(action.tick)||action.tick<0||action.tick>=1200||!['cut','pop'].includes(action.kind))throw Error('Invalid reference input');
 return true;
}

export class SpiderSimulation{
 constructor(spec){this.reset(spec);}
 reset(spec=this.spec){
  this.spec=clone(spec);this.level=spec.id;this.state='ready';this.tick=0;this.cuts=0;this.events=[];this.trace=[];this.result=null;this.lossReason=null;this.gravity=[...spec.gravity];this.captureOrder=[];
  this.bodies=spec.bodies.map(body=>({...clone(body),x:body.position[0],y:body.position[1],vx:body.velocity?.[0]??0,vy:body.velocity?.[1]??0,radius:body.radius??.14,caught:false,active:true,bubble:null,visited:[]}));
  this.ropes=spec.ropes.map(rope=>({...clone(rope),anchor:[...rope.anchor],origin:[...rope.anchor],cut:false,created:0,tension:0}));
  this.objects=spec.objects.map(object=>({...clone(object),x:object.position[0],y:object.position[1],vx:0,vy:0,state:object.requires?'inactive':'idle',active:!object.requires,open:0,used:false,cooldown:{}}));
  this.stars=spec.stars.map((point,id)=>({point:[...point],id,collected:false}));this.targets=spec.targets.map(target=>({...clone(target),x:target.position[0],y:target.position[1],caught:0}));
 }
 get primary(){return this.bodies.find(body=>body.role!=='weight');}get x(){return this.primary.x;}get y(){return this.primary.y;}get vx(){return this.primary.vx;}get vy(){return this.primary.vy;}
 get remaining(){return Math.max(0,20-this.tick*STEP);}get time(){return this.tick*STEP;}
 start(){if(this.state!=='ready')return false;this.state='playing';return true;}
 pause(){if(this.state!=='playing')return false;this.state='paused';return true;}
 resume(){if(this.state!=='paused')return false;this.state='playing';return true;}
 restart(){this.reset();this.start();}
 cut(id,automatic=false){const rope=this.ropes.find(item=>item.id===id);if(this.state!=='playing'||!rope||rope.cut)return false;rope.cut=true;if(!automatic){this.cuts++;this.trace.push({tick:this.tick,kind:'cut',id});}this.events.push({type:automatic?'ropeBreak':'cut',id,point:[...rope.anchor]});return true;}
 cutStroke(a,b,tolerance=.13){if(this.state!=='playing')return [];const ids=[];for(const rope of this.ropes){const body=this.bodies.find(body=>body.id===rope.body);if(!rope.cut&&body.active&&!body.caught&&crossed(a,b,rope.anchor,[body.x,body.y],tolerance)&&this.cut(rope.id))ids.push(rope.id);}return ids;}
 pop(id){const object=this.objects.find(item=>item.id===id&&item.type==='FloatingBubble');if(this.state!=='playing'||!object||object.state==='popped')return false;object.state='popped';object.active=false;for(const body of this.bodies)if(body.bubble===id)body.bubble=null;this.trace.push({tick:this.tick,kind:'pop',id});this.events.push({type:'pop',id});return true;}
 tap(point){const bubble=this.objects.find(item=>item.type==='FloatingBubble'&&item.state!=='popped'&&Math.hypot(item.x-point[0],item.y-point[1])<(item.radius??.5));return bubble?this.pop(bubble.id):false;}
 signal(id,source){const object=this.objects.find(item=>item.id===id);if(!object||object.state==='active')return;object.active=true;object.state='active';this.events.push({type:'switch',id,source});for(const next of object.activates??[])this.signal(next,id);}
 lose(reason){if(this.state!=='playing')return;this.state='lost';this.lossReason=reason;this.events.push({type:'lost',reason});}
 visit(body,object,type){const key=type+':'+object.id;if(body.visited.includes(key))return;body.visited.push(key);this.events.push({type,id:object.id,body:body.id});}
 updateObjects(time,dt){
  for(const object of this.objects){const previous=[object.x,object.y],p=pose(object,time);object.x=p[0];object.y=p[1];object.angle=(object.rotation??0)+(object.spin??0)*time;
   if(object.type==='MovingDoor'&&object.active&&object.state==='active'){object.open=Math.min(1,object.open+dt*(object.openSpeed??2));object.x+=(object.offset?.[0]??1.8)*object.open;object.y+=(object.offset?.[1]??0)*object.open;}
   if(object.linkWeight){const weight=this.bodies.find(body=>body.id===object.linkWeight);if(weight){const d=weight.position[1]-weight.y;object.x+=d*(object.linkX??0);object.y+=d*(object.linkY??1);if(d>.05&&!object.used){object.used=true;this.events.push({type:'pulley',id:object.id});}}}
   object.vx=(object.x-previous[0])/dt;object.vy=(object.y-previous[1])/dt;
  }
  for(const target of this.targets){const p=pose(target,time);target.x=p[0];target.y=p[1];}
  for(const rope of this.ropes){const p=pose({position:rope.origin,motion:rope.motion},time);rope.avx=(p[0]-rope.anchor[0])/dt;rope.avy=(p[1]-rope.anchor[1])/dt;rope.anchor=p;
   if(!rope.cut&&rope.type==='fragile'&&time-rope.created>=(rope.breakAfter??.7))this.cut(rope.id,true);
  }
 }
 collide(body,object,dt){
  if((!object.active&&object.type!=='MovingDoor')||['WindFan','DragonflyWindZone','SporeDraft','AutomaticAnchor','Pulley','FloatingBubble'].includes(object.type))return;
  const c=Math.cos(object.angle??0),s=Math.sin(object.angle??0),dx=body.x-object.x,dy=body.y-object.y,lx=dx*c+dy*s,ly=-dx*s+dy*c;
  const hw=(object.w??.8)/2,hh=(object.h??.2)/2;let nx,ny,penetration;
  if(object.radius){const d=Math.hypot(dx,dy);if(d>object.radius+body.radius)return;nx=dx/(d||1);ny=dy/(d||1);penetration=object.radius+body.radius-d;}
  else{const qx=clamp(lx,-hw,hw),qy=clamp(ly,-hh,hh),ex=lx-qx,ey=ly-qy,d=Math.hypot(ex,ey);if(d>body.radius)return;
   let ax=ex/(d||1),ay=ey/(d||1);penetration=body.radius-d;
   if(d<.00001){if(hw-Math.abs(lx)<hh-Math.abs(ly)){ax=Math.sign(lx)||1;ay=0;penetration+=hw-Math.abs(lx);}else{ax=0;ay=Math.sign(ly)||1;penetration+=hh-Math.abs(ly);}}
   nx=ax*c-ay*s;ny=ax*s+ay*c;
  }
  if(['RotatingGear','CrystalObstacle','BeetleObstacle'].includes(object.type)){this.lose('hazard');return;}
  if(['PressureSwitch','GravitySwitch'].includes(object.type)){
   if(!object.used){object.used=true;object.state='active';this.events.push({type:object.type==='GravitySwitch'?'gravity':'switch',id:object.id});for(const id of object.activates??[])this.signal(id,object.id);if(object.type==='GravitySwitch')this.gravity=[...(object.gravity??[0,10.8])];}return;
  }
  body.x+=nx*(penetration+.0001);body.y+=ny*(penetration+.0001);
  const vn=(body.vx-object.vx)*nx+(body.vy-object.vy)*ny;
  if(vn<0){const bounce=['MushroomBouncePad','MovingMushroom','Spring'].includes(object.type),ready=this.time-(object.cooldown[body.id]??-10)>.14;
   const impulse=-(1+(bounce?(object.restitution??.9):.03))*vn+(bounce&&ready?(object.boost??3):0);body.vx+=nx*impulse;body.vy+=ny*impulse;
   if(bounce&&ready){object.cooldown[body.id]=this.time;object.deformedAt=this.time;this.events.push({type:'bounce',id:object.id,body:body.id});}
   this.visit(body,object,bounce?'pad':'platform');
  }
  if(ny>.5){if(object.type==='ConveyorBelt')body.vx+=((object.speed??2)+object.vx-body.vx)*Math.min(1,dt*8);body.x+=object.vx*dt;body.vx*=Math.pow(.992,dt/STEP);}
 }
 integrate(body,dt){
  if(body.caught||!body.active)return;const prev=[body.x,body.y];let ax=this.gravity[0],ay=this.gravity[1];
  for(const object of this.objects){
   if(!object.active)continue;
   if(['WindFan','DragonflyWindZone','SporeDraft'].includes(object.type)&&Math.abs(body.x-object.x)<(object.w??2)/2&&Math.abs(body.y-object.y)<(object.h??2)/2){ax+=object.force?.[0]??0;ay+=object.force?.[1]??0;this.visit(body,object,'wind');}
   if(object.type==='FloatingBubble'&&object.state!=='popped'){
    if(!body.bubble&&length([body.x,body.y],[object.x,object.y])<(object.radius??.45)){body.bubble=object.id;object.state='carrying';this.visit(body,object,'bubble');}
    if(body.bubble===object.id){ay+=object.lift??16;body.vx*=Math.pow(.90,dt/STEP);object.x=body.x;object.y=body.y;}
   }
   if(object.type==='AutomaticAnchor'&&!object.used&&this.time>=(object.after??0)&&length([body.x,body.y],[object.x,object.y])<(object.range??1.4)&&body.role!=='weight'){
    object.used=true;const id='auto-'+object.id;this.ropes.push({id,body:body.id,anchor:[object.x,object.y],origin:[object.x,object.y],length:Math.max(.25,length([body.x,body.y],[object.x,object.y])),type:object.ropeType??'distance',stiffness:object.stiffness??32,cut:false,created:this.time,avx:0,avy:0,tension:0});this.events.push({type:'attach',id,body:body.id});
   }
  }
  for(const rope of this.ropes)if(!rope.cut&&rope.body===body.id&&rope.type==='elastic'){
   const dx=body.x-rope.anchor[0],dy=body.y-rope.anchor[1],d=Math.hypot(dx,dy)||1,extension=Math.max(0,d-rope.length),radial=body.vx*dx/d+body.vy*dy/d;
   const force=Math.max(0,extension*(rope.stiffness??30)+radial*(rope.damping??1));ax-=force*dx/d;ay-=force*dy/d;rope.tension=force;if(force>4)this.visit(body,rope,'elastic');
  }
  body.vx=clamp((body.vx+ax*dt)*Math.pow(.999,dt/STEP),-14,14);body.vy=clamp((body.vy+ay*dt)*Math.pow(.999,dt/STEP),-14,14);body.x+=body.vx*dt;body.y+=body.vy*dt;
  for(let i=0;i<5;i++)for(const rope of this.ropes){if(rope.cut||rope.body!==body.id||rope.type==='elastic')continue;const dx=body.x-rope.anchor[0],dy=body.y-rope.anchor[1],d=Math.hypot(dx,dy);if(d<=rope.length||d<.00001)continue;
   const nx=dx/d,ny=dy/d;body.x=rope.anchor[0]+nx*rope.length;body.y=rope.anchor[1]+ny*rope.length;const vn=(body.vx-(rope.avx??0))*nx+(body.vy-(rope.avy??0))*ny;if(vn>0){body.vx-=vn*nx;body.vy-=vn*ny;}rope.tension=Math.max(0,vn/dt);
  }
  for(const object of this.objects)this.collide(body,object,dt);
  if(body.role==='weight'){if(body.y<.16){body.y=.16;body.vy=0;}return;}
  for(const star of this.stars)if(!star.collected&&segmentDistance(prev,[body.x,body.y],star.point)<.29){star.collected=true;this.events.push({type:'star',id:star.id,body:body.id});}
  for(const target of this.targets)if((!target.accepts||target.accepts.includes(body.id)||target.accepts.includes(body.type))&&segmentDistance(prev,[body.x,body.y],[target.x,target.y])<(target.radius??.37)){
   const order=this.spec.captureOrder;if(order&&order[this.captureOrder.length]!==body.id){this.lose('order');return;}
   body.caught=true;body.active=false;target.caught++;this.captureOrder.push(body.id);this.events.push({type:'catch',body:body.id,target:target.id});break;
  }
  for(const rock of this.bodies)if(rock.role==='weight'&&rock.type==='FallingRock'&&Math.hypot(body.x-rock.x,body.y-rock.y)<body.radius+rock.radius){this.lose('rock');return;}
  if(!body.caught&&(body.y<.05||body.y>8.3||Math.abs(body.x)>5.3))this.lose('floor');
 }
 step(){
  if(this.state!=='playing')return;this.tick++;if(this.tick>=1200){this.lose('timeout');return;}
  const substeps=Math.max(2,Math.ceil(Math.max(...this.bodies.map(body=>Math.hypot(body.vx,body.vy)))*STEP/.08)),dt=STEP/substeps;
  for(let sub=0;sub<substeps&&this.state==='playing';sub++){this.updateObjects((this.tick-1)*STEP+(sub+1)*dt,dt);for(const body of this.bodies)this.integrate(body,dt);}
  if(this.state==='playing'&&this.bodies.filter(body=>body.role!=='weight').every(body=>body.caught)){
   this.state='won';const stars=this.stars.filter(star=>star.collected).length;this.result={stars,cuts:this.cuts,perfect:stars===3&&this.cuts<=(this.spec.optimalCuts??99)};this.events.push({type:'win',...this.result});
  }
 }
}

export function replaySolution(spec,{record=false}={}){
 const game=new SpiderSimulation(spec),path=[];game.start();const actions=spec.solution?.actions??[];
 while(game.state==='playing'&&game.tick<1200){for(const action of actions)if(action.tick===game.tick)game[action.kind](action.id);if(record)path.push({tick:game.tick,bodies:game.bodies.filter(body=>body.role!=='weight').map(body=>({id:body.id,x:body.x,y:body.y,vx:body.vx,vy:body.vy,caught:body.caught}))});game.step();}
 return {game,path};
}
