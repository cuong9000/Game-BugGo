import {mascotSmile} from '../house/mascot-details.js';
import {
 BoxGeometry,CircleGeometry,Color,CylinderGeometry,InstancedMesh,Matrix4,
 MeshBasicMaterial,MeshStandardMaterial,Object3D,RingGeometry,SphereGeometry
} from '../house/vendor.js';

export const dark=0x10192e,iron=0x293b55,steel=0x6380a1,silver=0xb8d0e0,brass=0xffa71b,
 amber=0xffdb49,red=0xf13628,ice=0x5affff,mint=0x54ff93,pi=Math.PI,sides=[-1,1];

// Static scenery and moving parts use separate instance buffers. One draw
// per shape and finish, even when all thirty workers are on screen.
export function createFoundryKit(world,compact=false){
 const enamel=new MeshStandardMaterial({roughness:.34,metalness:.15});
 const carapace=new MeshStandardMaterial({roughness:.275,metalness:.025});
 const metal=new MeshStandardMaterial({roughness:.42,metalness:.32});
 const lit=new MeshBasicMaterial({toneMapped:false});
 const shade=new MeshBasicMaterial({color:0x030915,transparent:true,opacity:.45,depthWrite:false});
 const n=compact?16:24;
 const shapes={
  smile:[mascotSmile(),carapace],
  chitin:[new SphereGeometry(1,compact?12:18,compact?7:11),carapace],
  closeChitin:[new SphereGeometry(1,32,22),carapace],
  box:[new BoxGeometry(),metal],strip:[new BoxGeometry(),lit],
  shell:[new SphereGeometry(1,compact?10:14,compact?6:8),enamel],
  portrait:[new SphereGeometry(1,n,compact?10:15),enamel],
  bead:[new SphereGeometry(1,8,5),enamel],lamp:[new SphereGeometry(1,18,12),lit],
  dot:[new SphereGeometry(1,9,6),lit],
  tube:[new CylinderGeometry(1,1,1,n),metal],hex:[new CylinderGeometry(1,1,1,6),metal],
  rod:[new CylinderGeometry(1,1,1,7),metal],fang:[new CylinderGeometry(.04,1,1,8),enamel],
  ring:[new RingGeometry(.946,1,56),lit],arc:[new RingGeometry(.885,1,9,1,0,pi*.35),lit],
  shadow:[new CircleGeometry(1,22),shade]
 };
 const groups=[],pose=new Object3D(),color=new Color();
 function batch(name){
  const buffers=new Map(),stack=[new Matrix4()];
  let depth=0,closeUp=false;
  function push(x,y,z,yaw=0,size=1,pitch=0,roll=0){
   pose.position.set(x,y,z);pose.rotation.set(pitch,yaw,roll,'YXZ');pose.scale.setScalar(size);pose.updateMatrix();
   const parent=stack[depth++];
   (stack[depth]??=new Matrix4()).multiplyMatrices(parent,pose.matrix);
  }
  function pop(){depth--;}
  function put(kind,tint,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0){
   // The menu camera is close. At playing distance the smaller meshes
   // keep the full colony affordable without changing any joint motion.
   if(kind==='chitin'&&closeUp)kind='closeChitin';
   if(kind==='shell'&&closeUp)kind='portrait';
   if(kind==='lamp'&&!closeUp)kind='dot';
   let mesh=buffers.get(kind);
   if(!mesh||mesh.count===mesh.instanceMatrix.count){
    const next=new InstancedMesh(...shapes[kind],mesh?2*mesh.count:32);
    next.name=name+'-'+kind;next.frustumCulled=false;next.count=mesh?.count??0;
    if(mesh){
     next.instanceMatrix.array.set(mesh.instanceMatrix.array);
     next.setColorAt(0,color);next.instanceColor.array.set(mesh.instanceColor.array);
     world.remove(mesh);mesh.dispose();
    }
    world.add(next);buffers.set(kind,next);mesh=next;
   }
   pose.position.set(x,y,z);pose.rotation.set(rx,ry,rz,'YXZ');pose.scale.set(w,h,d);
   pose.updateMatrix();pose.matrix.premultiply(stack[depth]);
   mesh.setMatrixAt(mesh.count,pose.matrix);mesh.setColorAt(mesh.count++,color.setHex(tint));
  }
  function shadow(x,z,w,d=w*.84,y=.014){put('shadow',0xffffff,x,y,z,w,d,1,-pi/2);}
  function begin(preview=false){closeUp=preview;for(const m of buffers.values())m.count=0;}
  function end(){
   if(depth!==0)throw Error('Unbalanced transform in '+name);
   for(const m of buffers.values()){
    m.visible=m.count>0;
    if(!m.visible)continue;
    for(const attr of [m.instanceMatrix,m.instanceColor]){
     attr.clearUpdateRanges();attr.addUpdateRange(0,m.count*attr.itemSize);attr.needsUpdate=true;
    }
   }
  }
  groups.push(buffers);
  return {push,pop,put,shadow,begin,end};
 }
 function dispose(){
  for(const group of groups)for(const mesh of group.values()){world.remove(mesh);mesh.dispose();}
  for(const [geometry] of Object.values(shapes))geometry.dispose();
  for(const material of [enamel,carapace,metal,lit,shade])material.dispose();
 }
 return {batch,dispose};
}
