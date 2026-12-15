import {
  BufferGeometry, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial,
  SphereGeometry, CylinderGeometry, CatmullRomCurve3, TubeGeometry, Vector3
} from '../house/vendor.js';
import {mascotColors, mascotSmile, paintMascotEye} from '../house/mascot-details.js';

// Same pigments and relative face measurements as mouse() in scripts/house-art.mjs.
// The arms, feet and tail follow the kart's seat and steering wheel.
const coat=0x9e9bb9, bodyColor=0x8a88aa, rim=0x7d7b9c, pink=0xf2adb3;
const belly=0xd9d0dc, muzzle=0xdfd6e0, nose=0x4b354f, foot=0xa2a0bd;
const sides=[-1,1];

function attach(parent,name,x=0,y=0,z=0){
 const node=new Group();
 node.name=name;
 node.position.set(x,y,z);
 parent.add(node);
 return node;
}

export function createHouseDriver(driver,{geometry,mesh,tube,batch}){
 const round=geometry('mouse-round',()=>new SphereGeometry(1,32,22));
 const small=geometry('mouse-detail',()=>new SphereGeometry(1,16,10));
 const ball=(root,color,x,y,z,w,h=w,d=w)=>mesh(root,w>.14?round:small,color,x,y,z,w,h,d,'soft');
 const mouse=attach(driver,'mouse-body',0,.865,0);
 ball(mouse,bodyColor,0,.008,-.036,.453,.399,.353);
 ball(mouse,belly,.009,.005,.165,.312,.304,.188);
 const head=attach(driver,'mouse-head',0,1.45,.063);
 ball(head,coat,0,0,0,.534,.457,.423);
 const eyes=[],ears=[],hands=[];
 for(const s of sides){
  const ear=attach(head,'mouse-ear',s*.363,.362,-.098);
  ear.rotation.z=-s*.28;
  ear.rotation.y=-s*.07;
  ball(ear,rim,0,0,0,.291,.327,.13);
  ball(ear,0x9894b4,0,.009,.041,.263,.293,.102);
  ball(ear,0xd88fa1,0,.014,.078,.216,.249,.078);
  ball(ear,pink,0,.012,.091,.204,.232,.068);
  ball(ear,0xf9b9b9,-s*.026,-.036,.114,.149,.171,.051);
  batch(ear,'mouse-ear:'+s,.345);
  ears.push(ear);
  const eye=attach(head,'mouse-eye',s*.183,.094,.309);
  eye.rotation.z=-s*.082;
  paintMascotEye(eye,ball,.166,.051);
  batch(eye,'mouse-eye',.135);
  eyes.push(eye);
  for(let j=0;j<2;j++){
   const y=j*.084-.131;
   tube(head,[[s*.196,y,.39],[s*.38,y+(j-.5)*.036,.43],[s*.58,y+(j-.5)*.093,.45]],.011,0x53445b,'mouse-whisker:'+s+':'+j);
  }
  for(let j=0;j<3;j++)ball(head,0xaa91a2,s*(.143+.027*j),-.126+(j%2)*.027,.477-j*.014,.011);
  const arm=attach(driver,'mouse-arm',s*.279,1.033,.065);
  tube(arm,[[0,0,0],[s*.074,-.032,.153],[-s*.089,-.06,.393]],.082,coat,'mouse-arm:'+s);
  ball(arm,foot,-s*.097,-.061,.411,.101,.095,.09);
  for(let j=-1;j<=1;j++)ball(arm,0xc0b9d1,-s*.09+j*.046,-.041,.466,.034,.045,.043);
  batch(arm,'mouse-paw:'+s,.39);
  hands.push(arm);
  ball(mouse,foot,s*.251,-.18,.343,.133,.092,.178);
 }
 ball(head,muzzle,.005,-.131,.347,.272,.15,.159);
 ball(head,nose,.047,-.068,.487,.106,.068,.074);
 ball(head,0xffede8,.018,-.044,.556,.016,.01,.006);
 const mouth=attach(head,'mouse-smile',.028,-.178,.506);
 mouth.rotation.x=-.19;
 mesh(mouth,geometry('mouse-grin',mascotSmile),mascotColors.mouth,0,0,0,.116,.116,.116);
 ball(mouth,mascotColors.tongue,.009,-.061,.015,.053,.019,.012);
 batch(mouth,'mouse-lips',.37);
 batch(head,'mouse-face',.315);
 batch(mouse,'mouse-torso',.38);

 const tail=attach(driver,'mouse-tail',-.245,.849,-.204);
 const path=[[-.06,0,0],[-.25,.058,-.19],[-.352,.067,-.578],[-.403,.104,-.876],
  [-.542,.188,-1.045],[-.727,.311,-.992],[-.765,.418,-.854]];
 const curve=new CatmullRomCurve3(path.map(p=>new Vector3(...p)));
 const tailGeo=geometry('mouse-tail',()=>{
  const geo=new TubeGeometry(curve,36,.053,10,false);
  const {position,normal,uv}=geo.attributes;
  for(let i=0;i<position.count;i++){
   const delta=.023*uv.getX(i);
   position.setXYZ(i,position.getX(i)-delta*normal.getX(i),position.getY(i)-delta*normal.getY(i),position.getZ(i)-delta*normal.getZ(i));
  }
  return geo;
 });
 mesh(tail,tailGeo,0xe7a1a5,0,0,0);
 ball(tail,0xe7a1a5,...path.at(-1),.031);
 batch(tail,'mouse-tail-skin',.385);

 const wedge=attach(hands[1],'mouse-cheese',-.057,.053,.433);
 const cheese=geometry('mouse-snack',()=>new CylinderGeometry(.296,.296,.145,3));
 mesh(wedge,cheese,0xffc665,0,0,0).rotation.y=-.35;
 for(const [x,z,r] of [[-.036,-.058,.051],[.087,.015,.037],[-.078,.107,.027]]){
  ball(wedge,0xffdf88,x,.073,z,r*1.16,.006,r*1.16);
  ball(wedge,0xf29526,x,.077,z,r,.007,r);
 }
 wedge.rotation.set(.34,-.07,.12);
 batch(wedge,'mouse-snack-color',.32);
 wedge.visible=false;
 return {mouse,head,eyes,ears,hands,mouth,tail,wedge};
}

export function animateHouseDriver(kart,{time,speed,steer=0,hit,boost,won,reduced,preview}){
 const t=reduced?0:time, motion=Math.min(1,Math.abs(speed)/12);
 const tilt=preview ? .064*Math.sin(t*2.37) : hit ? Math.sin(t*25)*.1 : won ? Math.sin(t*7)*.08 : 0;
 kart.head.rotation.set(preview ? -.086+.021*Math.cos(t*2) : -.035*motion,
  preview ? .33+.077*Math.sin(t*1.54) : -.23*steer, reduced?0:tilt);
 kart.mouse.scale.y=1+.018*Math.sin(t*3);
 for(const [i,ear] of kart.ears.entries()){
  const s=i?1:-1;
  ear.rotation.z=-s*.28+(reduced?0:Math.sin(t*11+i)*motion*.04+Math.sin(t*3+i)*.022);
 }
 const blink=reduced?0:Math.max(0,1-Math.abs(t%4.26-3.12)/.108);
 for(const eye of kart.eyes)eye.scale.y=(1-.935*blink)*(hit?1.08:1);
 kart.tail.rotation.y=reduced?0:Math.sin(t*4)*.096-steer*.153;
 kart.mouth.scale.y=boost||won?1.18:preview?1.05:.87;
 kart.wedge.visible=!!preview;
 kart.hands[1].rotation.set(preview?-.166+.035*Math.sin(t*3):0,preview ? .92 : 0,0);
}

// Keep each independent joint in one draw, with per-vertex albedo and shared finishes.
export function batchPaintedParts(parent,geometry,materials,key,roughness,exclude=[]){
 const parts=parent.children.filter(node=>node.isMesh&&!node.isInstancedMesh&&!node.children.length&&!exclude.includes(node)&&!node.material.vertexColors);
 if(!parts.length)return;
 const merged=geometry(key,()=>{
  const positions=[],normals=[],colors=[],indices=[];
  for(const part of parts){
   part.updateMatrix();
   const source=part.geometry.clone().applyMatrix4(part.matrix);
   const offset=positions.length/3,count=source.attributes.position.count;
   for(const v of source.attributes.position.array)positions.push(v);
   for(const v of source.attributes.normal.array)normals.push(v);
   const {r,g,b}=part.material.color;
   for(let i=0;i<count;i++)colors.push(r,g,b);
   for(let i=0;i<(source.index?.count??count);i++)indices.push(offset+(source.index?source.index.getX(i):i));
   source.dispose();
  }
  const result=new BufferGeometry();
  for(const [name,data] of [['position',positions],['normal',normals],['color',colors]]){
   result.setAttribute(name,new Float32BufferAttribute(data,3));
  }
  result.setIndex(indices);
  return result;
 });
 for(const part of parts)part.removeFromParent();
 const finish='painted:'+roughness;
 if(!materials.has(finish))materials.set(finish,new MeshStandardMaterial({vertexColors:true,roughness}));
 const mesh=new Mesh(merged,materials.get(finish));
 mesh.castShadow=mesh.receiveShadow=true;
 parent.add(mesh);
}
