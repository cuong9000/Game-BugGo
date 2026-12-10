import {BufferGeometry,Float32BufferAttribute,Group,LineBasicMaterial,LineSegments} from '../house/vendor.js';
import {SpiderSimulation} from './physics.js';

/** Local diagnostics only. Prediction continues the current state without future player inputs. */
export function physicsDebugSnapshot(game,{trajectoryTicks=60,stride=3}={}){
 const snapshot={tick:game.tick,bodies:game.bodies.map(b=>({id:b.id,x:b.x,y:b.y,vx:b.vx,vy:b.vy,radius:b.radius,active:b.active})),anchors:game.ropes.filter(r=>!r.cut).map(r=>{const body=game.bodies.find(b=>b.id===r.body);return {id:r.id,x:r.anchor[0],y:r.anchor[1],bodyX:body.x,bodyY:body.y,length:r.length,tension:r.tension,type:r.type};}),colliders:game.objects.filter(o=>o.active||o.type==='MovingDoor').map(o=>({id:o.id,x:o.x,y:o.y,w:o.w??.8,h:o.h??.2,radius:o.radius,angle:o.angle??o.rotation??0,hazard:['RotatingGear','CrystalObstacle','BeetleObstacle'].includes(o.type)})),targets:game.targets.map(t=>({id:t.id,x:t.x,y:t.y,radius:t.radius??.37})),trajectory:[]};
 const ticks=Number.isFinite(trajectoryTicks)?Math.min(120,Math.max(0,Math.floor(trajectoryTicks))):0;
 if(!ticks||!['ready','playing','paused'].includes(game.state))return snapshot;
 const prediction=new SpiderSimulation(game.spec);Object.assign(prediction,structuredClone(game));prediction.events=[];prediction.trace=[];prediction.state='playing';
 const every=Number.isFinite(stride)?Math.min(30,Math.max(1,Math.floor(stride))):3;
 snapshot.trajectory=prediction.bodies.filter(b=>b.role!=='weight'&&b.active).map(b=>({id:b.id,points:[[b.x,b.y]]}));
 for(let i=0;i<ticks&&prediction.state==='playing';i++){
  prediction.step();
  if((i+1)%every===0||i===ticks-1||prediction.state!=='playing')for(const line of snapshot.trajectory){const b=prediction.bodies.find(b=>b.id===line.id);line.points.push([b.x,b.y]);}
 }
 return snapshot;
}

/** A single owned, fixed-budget line mesh; caller owns frame scheduling and development gating. */
export function createPhysicsDebug(root){
 const group=new Group();group.name='spider-physics-debug';root.add(group);
 const geometry=new BufferGeometry(),capacity=4096*6;
 geometry.setAttribute('position',new Float32BufferAttribute(new Float32Array(capacity),3));
 geometry.setAttribute('color',new Float32BufferAttribute(new Float32Array(capacity),3));
 const material=new LineBasicMaterial({vertexColors:true,transparent:true,opacity:.85,depthTest:false,depthWrite:false,toneMapped:false});
 const lines=new LineSegments(geometry,material);lines.frustumCulled=false;lines.renderOrder=80;group.add(lines);
 const positions=geometry.attributes.position.array,colors=geometry.attributes.color.array;
 let used=0,disposed=false;
 function line(ax,ay,bx,by,color){if(used+6>capacity)return;positions.set([ax,ay,.72,bx,by,.72],used);colors.set([...color,...color],used);used+=6;}
 function circle(x,y,r,color){for(let i=0;i<20;i++){const a=i*Math.PI/10,b=(i+1)*Math.PI/10;line(x+Math.cos(a)*r,y+Math.sin(a)*r,x+Math.cos(b)*r,y+Math.sin(b)*r,color);}}
 function update(game,options){
  if(disposed)return;used=0;const data=physicsDebugSnapshot(game,options);
  for(const b of data.bodies){circle(b.x,b.y,b.radius,[.2,1,.5]);line(b.x,b.y,b.x+b.vx*.14,b.y+b.vy*.14,[.1,.85,1]);}
  for(const r of data.anchors){circle(r.x,r.y,.07,[1,.8,.1]);line(r.x,r.y,r.bodyX,r.bodyY,[1,Math.max(.1,.9-Math.min(1,r.tension/60)),.1]);}
  for(const o of data.colliders){const color=o.hazard?[1,.2,.3]:[.5,.8,1];if(o.radius)circle(o.x,o.y,o.radius,color);else{const c=Math.cos(o.angle),s=Math.sin(o.angle),points=[[-o.w/2,-o.h/2],[o.w/2,-o.h/2],[o.w/2,o.h/2],[-o.w/2,o.h/2]].map(([x,y])=>[o.x+x*c-y*s,o.y+x*s+y*c]);for(let i=0;i<4;i++)line(...points[i],...points[(i+1)%4],color);}}
  for(const t of data.targets)circle(t.x,t.y,t.radius,[1,.6,.2]);
  for(const path of data.trajectory)for(let i=1;i<path.points.length;i++)line(...path.points[i-1],...path.points[i],[1,.4,1]);
  geometry.setDrawRange(0,used/3);geometry.attributes.position.needsUpdate=true;geometry.attributes.color.needsUpdate=true;
  group.userData={tick:data.tick,segments:used/6,bodies:data.bodies.length,anchors:data.anchors.length,colliders:data.colliders.length,trajectoryPoints:data.trajectory.reduce((n,p)=>n+p.points.length,0)};
 }
 function dispose(){if(disposed)return;disposed=true;root.remove(group);group.clear();geometry.dispose();material.dispose();}
 return {group,update,dispose};
}
