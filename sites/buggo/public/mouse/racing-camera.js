import {Vector3} from '../house/vendor.js';
import {trackPosition} from './combat-racing.js';
export function createRacingCamera(){
 const position=new Vector3(),velocity=new Vector3(),target=new Vector3(),targetVelocity=new Vector3(),desired=new Vector3(),look=new Vector3();let initialized=false;
 function spring(value,speed,end,dt,omega){const f=Math.exp(-omega*dt);for(const axis of ['x','y','z']){const delta=value[axis]-end[axis],c=speed[axis]+omega*delta;value[axis]=end[axis]+(delta+c*dt)*f;speed[axis]=(speed[axis]-omega*c*dt)*f;}}
 return{reset(){initialized=false;velocity.set(0,0,0);targetVelocity.set(0,0,0);},update(camera,game,room,width,height,dt,reduced,blockers=[]){
  const scale=.12,p=game.position,mobile=width/height<1,boost=!reduced&&(game.nitroTime>0||game.driftBoost>0),behind=trackPosition(game.progress-(mobile?12:11.5),game.lane*.35),ahead=trackPosition(game.progress+8.5,game.lane*.25);
  if(game.config.manualSteering&&!game.config.followTrack){ahead.x=p.x+Math.sin(p.heading)*8.5;ahead.z=p.z+Math.cos(p.heading)*8.5;ahead.y=p.y;}
  const dx=p.x-ahead.x,dz=p.z-ahead.z,length=Math.hypot(dx,dz)||1,distance=(mobile?11.5:10.8)+(boost?.7:0);
  desired.set(room.x+(p.x+dx/length*distance)*scale,room.y+.18+(p.y+(mobile?6.2:5.8))*scale,(p.z+dz/length*distance)*scale);
  look.set(room.x+ahead.x*scale,room.y+.18+(ahead.y+2.5)*scale,ahead.z*scale);
  if(!initialized){position.copy(desired);target.copy(look);initialized=true;}else{spring(position,velocity,desired,Math.min(dt,.1),6);spring(target,targetVelocity,look,Math.min(dt,.1),8);}
  if(!game.config.followTrack)for(const b of blockers){const x=(position.x-room.x)/scale,z=position.z/scale,y=(position.y-room.y-.18)/scale,dx=x-b.x,dz=z-b.z,d=Math.hypot(dx,dz),radius=b.r+.25;if(y<b.height+.25&&d<radius){position.x=room.x+(b.x+(d?dx/d:1)*radius)*scale;position.z=(b.z+(d?dz/d:0)*radius)*scale;velocity.x=velocity.z=0;}}
  camera.position.copy(position);camera.lookAt(target);camera.near=.035;camera.far=80;
  const fov=(mobile?65:67)+(boost?12:0);camera.fov+=(fov-camera.fov)*(initialized?1-Math.exp(-Math.max(dt,.016)*7):1);camera.updateProjectionMatrix();
 }};
}

// Front three-quarter view of the actual kart at the starting line.
// The next chase-camera projection update removes the off-axis framing.
export function frameMousePortrait(camera,game,room,width,height,time,reduced){
 const aspect=width/height,wide=aspect>1.05;
 const p=game.position;
 const yaw=p.heading+.54+(reduced?0:.038*Math.sin(time*.77));
 const targetX=room.x+p.x*.12,targetY=room.y+.18+(p.y+1.21)*.12,targetZ=p.z*.12;
 const distance=.12*5.95;
 camera.position.set(targetX+Math.sin(yaw)*distance,targetY+.12*1.42,targetZ+Math.cos(yaw)*distance);
 camera.lookAt(targetX,targetY,targetZ);
 camera.near=.035;
 camera.far=80;
 const span=wide?Math.max(3.68,5.5/aspect):Math.max(5.87,3.6/aspect);
 camera.fov=2*Math.atan(span/12.23)*180/Math.PI;
 camera.updateProjectionMatrix();
 camera.projectionMatrix.elements[8]=wide?-.425:0;
 camera.projectionMatrix.elements[9]=wide ? .053 : -.418;
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}
