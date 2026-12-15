import {
 Group, Mesh, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial,
 SphereGeometry, CylinderGeometry, CatmullRomCurve3, TubeGeometry, Vector3
} from '../house/vendor.js';
import {mascotSmile,mascotColors,paintMascotEye} from '../house/mascot-details.js';

const legHeights=[.2,.44,.65];

// Keep the moving joints separate, bake the painted pieces of each joint once.
function paintJoint(joint,geometry,finish){
 const parts=joint.children.filter(child=>child.isMesh);
 const pos=[],norm=[],color=[],indices=[];
 for(const part of parts){
  part.updateMatrix();
  const source=part.geometry.clone().applyMatrix4(part.matrix);
  const count=source.attributes.position.count,base=pos.length/3;
  for(const value of source.attributes.position.array)pos.push(value);
  for(const value of source.attributes.normal.array)norm.push(value);
  const {r,g,b}=part.material.color;
  for(let i=0;i<count;i++)color.push(r,g,b);
  for(let i=0;i<(source.index?.count??count);i++)indices.push(base+(source.index?source.index.getX(i):i));
  source.dispose();
  part.removeFromParent();
 }
 for(const [key,values] of [['position',pos],['normal',norm],['color',color]]){
  geometry.setAttribute(key,new Float32BufferAttribute(values,3));
 }
 geometry.setIndex(indices);
 const result=new Mesh(geometry,finish);joint.add(result);return result;
}
export function createRunnerHero(parent,{geo,shape}){
 const node=(parent,name,x=0,y=0,z=0)=>{
  const joint=new Group();joint.name=name;joint.position.set(x,y,z);parent.add(joint);return joint;
 };
 const shell=new MeshStandardMaterial({vertexColors:true,roughness:.24});
 const soft=new MeshStandardMaterial({vertexColors:true,roughness:.385});
 const glass=new MeshStandardMaterial({vertexColors:true,roughness:.13});
 const materials=[shell,soft,glass];
 const bake=(joint,key,finish=shell)=>{
  const geometry=geo['hero-'+key]=new BufferGeometry();
  return paintJoint(joint,geometry,finish);
 };
 geo.dome=new SphereGeometry(1,32,20);
 geo.grin=mascotSmile();
 geo.leg=new CylinderGeometry(.82,1,1,10);
 const ball=(p,c,x,y,z,w,h=w,d=w)=>shape(p,w>.11?'dome':'sphere',c,x,y,z,w,h,d);
 const pipe=(p,key,c,points,r)=>{
  geo[key]=new TubeGeometry(new CatmullRomCurve3(points.map(v=>new Vector3(...v))),16,r,7,false);
  return shape(p,key,c,0,0,0);
 };
 const stick=(parent,color,start,end,r)=>{
  const a=new Vector3(...start),b=new Vector3(...end),dir=b.clone().sub(a);
  const m=shape(parent,'leg',color,...a.lerp(b,.5).toArray(),r,dir.length(),r);
  m.quaternion.setFromUnitVectors(new Vector3(0,1,0),dir.normalize());return m;
 };
 const player=node(parent,'roach-runner'),body=node(player,'body');
 // Match roach() in scripts/house-art.mjs, including its upright stance.
 const face=node(body,'face',0,1.012,.12),eyes=[],feelers=[],legs=[],wings=[];
 const trunk=node(body,'thorax');
 ball(trunk,0xa75227,0,.56,-.14,.49,.6,.51).rotation.x=-.31;
 ball(trunk,0xe99136,0,.53,.15,.35,.45,.274);
 for(const y of [.37,.54,.69])ball(trunk,0xefaa48,0,y,.33,.305,.052,.108);
 bake(trunk,'thorax',soft);

 const skull=node(face,'head');
 ball(skull,0xe7843d,0,0,0,.48,.38,.38);
 for(const side of [-1,1]){
  const eye=node(face,'eye',side*.196,.077,.25);
  eye.rotation.z=-.085*side;
  paintMascotEye(eye,ball,.175,.061);
  bake(eye,'eye'+side,glass);
  eyes.push(eye);
  const pivot=node(face,'antenna',side*.345*.48,.258,-.03);
  const tip=[side*.345*.84,.41,.06];
  pipe(pivot,'antenna-curve'+side,0x925131,[[0,0,0],[side*.345*.34,.27,0],tip],.035);
  ball(pivot,0x925131,...tip,.066,.067,.066);
  bake(pivot,'antenna'+side);
  feelers.push(pivot);

  // Pivot at the shoulders so the two glossy covers part on a jump.
  const wing=node(body,'wing',side*.15,1,-.17);
  const panel=node(wing,'cover',side*.07,-.33,-.08);
  panel.rotation.z=-side*.22;
  ball(panel,side===1?0xa85a30:0xbc6b39,0,0,0,.256,.48,.43);
  // Follow the rear ellipsoid with a pair of fine ridges.
  for(const [i,angle] of [-.24,.29].entries()){
   const arc=[-.97,-.61,-.18,.24,.64,1.08].map(t=>[
    side*.256*Math.sin(angle)*Math.cos(t),.48*Math.sin(t),-.43*Math.cos(angle)*Math.cos(t)
   ]);
   pipe(panel,'ridge'+side+i,side===1?0xb56436:0xc77544,arc,.008);
  }
  bake(panel,'cover'+side);
  wings.push(wing);

  for(const [i,y] of legHeights.entries()){
   const pivot=node(body,'leg',side*.35,y,-.04);
   const knee=[side*.24,.08,.18],toe=[side*.27,-.085,.34];
   stick(pivot,0x723c2e,[0,0,0],knee,.062);
   ball(pivot,0x80432f,...knee,.064);
   stick(pivot,0x723c2e,knee,toe,.052);
   ball(pivot,0x723c2e,...toe,.052,.052,.06);
   bake(pivot,'leg'+side+i,soft);
   legs.push(pivot);
  }
 }
 const mouth=node(face,'smile',.06,-.142,.364);
 mouth.rotation.x=-.155;
 shape(mouth,'grin',mascotColors.mouth,0,0,0,.151);
 ball(mouth,mascotColors.tongue,.012,-.073,.017,.066,.024,.014);
 bake(mouth,'mouth',soft);
 bake(skull,'head',soft);
 body.rotation.y=Math.PI;
 return {player,body,legs,feelers,wings,face,eyes,shell,materials,dispose(){for(const m of materials)m.dispose();}};
}

export function poseRunner(hero,game,time,preview,reduced,flashing){
 const {body,face,legs,eyes,feelers,wings}=hero;
 const t=reduced?0:time,dash=game.dashTime>0;
 const tucked=game.jumpTime>0||game.slideTime>0;
 const stride=game.distance*2.38;
 body.rotation.y=preview?-.28+.044*Math.sin(t*1.6):Math.PI;
 face.rotation.y=preview?.036+.05*Math.sin(t*1.43):0;
 face.rotation.x=preview?-.06+.024*Math.cos(t*2.3):tucked?.112:0;
 const blink=Math.max(0,1-Math.abs(t%4.3-3.6)/.10);
 for(const eye of eyes)eye.scale.y=1-blink*.936;
 for(const [i,pivot] of feelers.entries()){
  const side=i?1:-1;
  pivot.rotation.z=reduced?0:side*.065*Math.sin(t*4.5+i);
  pivot.rotation.x=game.state==='over'?-.49:preview?.035*Math.cos(t*3+i):dash?-.94:-.47+.08*Math.sin(t*8+i);
  wings[i].rotation.y=-side*(game.jumpTime>0?.42:dash?.18:0);
 }
 // The lowest feet touch the track. The upper pairs swing like the house resident.
 const moving=!preview&&game.state!=='over'&&!reduced&&!tucked;
 for(const [i,leg] of legs.entries()){
  const phase=stride+(i%2)*Math.PI;
  const step=moving?Math.sin(phase):0;
  leg.rotation.x=tucked&&!reduced?-.46:i%3===0?.18+step*.068:step*.45;
  leg.rotation.y=(i<3?-1:1)*((preview?0:.31)+step*.26);
  leg.position.y=legHeights[i%3]+(moving?Math.max(0,Math.cos(phase))*.093:0);
  leg.position.z=-.04+step*.15;
 }
 for(const material of hero.materials){
  material.emissive.setHex(flashing?0xff8232:dash?0x006e86:0);
 }
}
