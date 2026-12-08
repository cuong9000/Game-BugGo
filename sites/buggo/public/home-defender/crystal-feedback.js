export class CrystalFeedback{
 constructor(parent,createCrystal){this.pool=Array.from({length:16},()=>{const mesh=createCrystal(1);mesh.visible=false;parent.add(mesh);return{mesh,ttl:0,life:.38,x:0,z:0};});}
 collect(from){const p=this.pool.find(p=>p.ttl<=0);if(!p)return;p.x=from.x;p.z=from.z;p.ttl=p.life;p.mesh.position.set(from.x,0,from.z);p.mesh.visible=true;}
 update(dt,target,reduced=false){for(const p of this.pool){if(p.ttl<=0)continue;p.ttl=Math.max(0,p.ttl-dt);const t=1-p.ttl/p.life,ease=1-(1-t)**3;
  p.mesh.position.set(p.x+(target.x-p.x)*ease,reduced?0:Math.sin(t*Math.PI)*.75,p.z+(target.z-p.z)*ease);
  p.mesh.scale.setScalar(1-t*.65);p.mesh.rotation.y+=dt*8;p.mesh.visible=p.ttl>0;
 }}
 reset(){for(const p of this.pool){p.ttl=0;p.mesh.visible=false;}}
 dispose(){for(const p of this.pool)p.mesh.removeFromParent();this.pool.length=0;}
}
