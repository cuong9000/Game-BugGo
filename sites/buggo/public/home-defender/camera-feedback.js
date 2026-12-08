// Never advances or pauses simulation time. Reduced motion/settings gate all camera motion.
export class CameraFeedback{
 constructor(){this.shake=0;this.arrival=0;}
 event(e){if(e.type==='hit')this.shake=Math.max(this.shake,.14);if(e.type==='damage'&&e.critical)this.shake=Math.max(this.shake,.09);if(e.type==='bossEnter'){this.arrival=1;this.shake=.2;}}
 reset(){this.shake=0;this.arrival=0;}
 update(dt,time,camera,{enabled=true,reduced=false}={}){this.shake=Math.max(0,this.shake-dt);this.arrival=Math.max(0,this.arrival-dt);
  if(!enabled||reduced)return;
  const strength=this.shake*.07;camera.position.x+=Math.sin(time*78)*strength;camera.position.y+=Math.cos(time*92)*strength*.6;
  camera.fov-=Math.sin(this.arrival*Math.PI)*1.3;
 }
}
