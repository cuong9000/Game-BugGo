import {BoxGeometry,Color,Group,InstancedMesh,Mesh,MeshBasicMaterial,Object3D,RingGeometry} from '../house/vendor.js';

export const VFX_QUALITY=Object.freeze({low:{particles:48,burst:5},medium:{particles:96,burst:9},high:{particles:160,burst:14}});
// Presentation only: no access to the engine, HP, score, timers or random seed.
export class CombatVFX {
 constructor(parent,{quality='high',reduced=false}={}){
  this.root=new Group();parent.add(this.root);this.reduced=reduced;this.quality=quality;this.slow=0;this.cooldown=0;this.hitStop=0;
  this.geometry=new BoxGeometry(1,1,1);this.material=new MeshBasicMaterial({transparent:true,opacity:.8,depthWrite:false});
  this.pool=Array.from({length:160},()=>({life:0,ttl:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,size:0,mist:false}));
  this.instances=new InstancedMesh(this.geometry,this.material,160);this.instances.frustumCulled=false;this.root.add(this.instances);this.dummy=new Object3D();this.color=new Color();
  this.ringGeometry=new RingGeometry(.88,1,36);this.rings=Array.from({length:10},()=>{const material=new MeshBasicMaterial({transparent:true,opacity:0,side:2,depthWrite:false});const mesh=new Mesh(this.ringGeometry,material);mesh.rotation.x=-Math.PI/2;mesh.visible=false;this.root.add(mesh);return {mesh,life:0,ttl:0,range:1};});this.reset();
 }
 reset(){for(const p of this.pool)p.ttl=0;for(const r of this.rings){r.ttl=0;r.mesh.visible=false;}this.hitStop=0;this.update(0);}
 burst(x,z,color,{mist=false,death=false,critical=false}={}){
  const config=VFX_QUALITY[this.quality],count=this.reduced?2:config.burst*(death?2:1);let used=0;
  for(let i=0;i<config.particles&&used<count;i++){const p=this.pool[i];if(p.ttl>0)continue;used++;const angle=Math.random()*Math.PI*2,speed=mist?.5:death?2.1:1.5;
   Object.assign(p,{x,y:mist?.8:.5,z,vx:Math.cos(angle)*speed,vy:mist?.45:1+Math.random()*1.5,vz:Math.sin(angle)*speed,size:mist?.22:death?.12:.055,ttl:mist?.65:death?.55:.32,life:mist?.65:death?.55:.32,mist});
   this.color.setHex(color);this.instances.setColorAt(i,this.color);
  }
  if(this.instances.instanceColor)this.instances.instanceColor.needsUpdate=true;
  if(critical||death)this.wave(x,z,color,death?.8:1.1);
 }
 wave(x,z,color,range=1.2){const r=this.rings.find(r=>r.ttl<=0);if(!r)return;r.life=r.ttl=.45;r.range=range;r.mesh.position.set(x,.07,z);r.mesh.material.color.setHex(color);r.mesh.visible=true;}
 event(e){
  if(e.type==='damage'){this.burst(e.x,e.z,e.critical?0xffcd58:e.source==='pet'?0x80df83:e.source==='spray'?0x8bdf9b:0xffe8b4,{critical:e.critical,death:e.lethal,mist:e.source==='spray'});if(e.critical&&this.cooldown<=0&&!this.reduced){this.hitStop=.045;this.cooldown=.25;}}
  else if(e.type==='attack'&&e.weapon==='spray')this.burst(e.x,e.z,0x86dba7,{mist:true});
  else if(e.type==='bossEnter'||e.type==='levelup'||e.type==='petEvolution')this.wave(e.x??0,e.z??0,0xffca66,2.4);
  else if(e.type==='collect')this.burst(e.x??0,e.z??0,0xbfa3ff);
  else if(e.type==='petTailHit')this.burst(e.to.x,e.to.z,0xc192ff);
 }
 update(dt){
  this.cooldown=Math.max(0,this.cooldown-dt);this.hitStop=Math.max(0,this.hitStop-dt);
  for(let i=0;i<this.pool.length;i++){const p=this.pool[i];p.ttl=Math.max(0,p.ttl-dt);if(p.ttl>0){p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(!p.mist)p.vy-=5*dt;this.dummy.position.set(p.x,p.y,p.z);this.dummy.rotation.set(p.life-p.ttl,i,p.ttl*3);this.dummy.scale.setScalar(p.size*(p.mist?1+(1-p.ttl/p.life)*2:p.ttl/p.life));}else this.dummy.scale.setScalar(0);this.dummy.updateMatrix();this.instances.setMatrixAt(i,this.dummy.matrix);}
  this.instances.instanceMatrix.needsUpdate=true;
  for(const r of this.rings)if(r.ttl>0){r.ttl=Math.max(0,r.ttl-dt);const progress=1-r.ttl/r.life;r.mesh.scale.setScalar(.15+progress*r.range);r.mesh.material.opacity=.55*(1-progress);r.mesh.visible=r.ttl>0;}
 }
 sampleFrame(dt){if(dt<=0||dt>.2)return;this.slow=dt>.028?this.slow+dt:Math.max(0,this.slow-dt);if(this.slow>2){this.quality=this.quality==='high'?'medium':'low';this.slow=0;}}
 dispose(){this.root.removeFromParent();this.geometry.dispose();this.material.dispose();this.instances.dispose();this.ringGeometry.dispose();for(const r of this.rings)r.mesh.material.dispose();}
}
