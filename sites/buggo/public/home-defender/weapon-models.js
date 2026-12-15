import {
 BufferGeometry,CatmullRomCurve3,CylinderGeometry,ExtrudeGeometry,Float32BufferAttribute,
 Group,Mesh,MeshStandardMaterial,Object3D,Shape,SphereGeometry,TorusGeometry,TubeGeometry,Vector3
} from '../house/vendor.js';
import {weaponVisual} from './weapon-visual-config.js';
import {basicColors,drawGear} from './gear-art.js';

export const WEAPON_MODEL_TYPES=Object.freeze(Object.keys(basicColors));
export const weaponPaint=(type,level)=>weaponVisual(level).level===1?basicColors[type]:weaponVisual(level).webglColor;
export const weaponIconPath=(type,level)=>`/assets/home-defender/weapons/${type}-${weaponVisual(level).level}.webp`;

// All surface roles are shared across the collection. The first tier has a
// signature enamel per item. Higher tiers use the existing rarity palette.
const surfaces={
 ink:[0x14233f,.48,.12],slate:[0x395579,.44,.2],silver:[0xacc4da,.27,.48],
 cream:[0xfff0ce,.29,.06],gold:[0xffae19,.3,.33],light:[0x70faff,.18,.08],
 honey:[0xffdb45,.25,.12],coral:[0xfe4d52,.34,.1]
};

function extrude(shape,depth,bevel=.013){
 const g=new ExtrudeGeometry(shape,{depth,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,curveSegments:4,steps:1});
 return g.translate(0,0,-depth/2);
}

function rounded(){
 const s=new Shape();
 s.moveTo(-.29,-.44);s.lineTo(.29,-.44);s.quadraticCurveTo(.44,-.44,.44,-.29);
 s.lineTo(.44,.29);s.quadraticCurveTo(.44,.44,.29,.44);
 s.lineTo(-.29,.44);s.quadraticCurveTo(-.44,.44,-.44,.29);
 s.lineTo(-.44,-.29);s.quadraticCurveTo(-.44,-.44,-.29,-.44);
 return extrude(s,.88,.06);
}

// Bake the rigid parts of one finish into a single indexed geometry. Cloned
// instances and all tiers share it, including the temporary effect models.
function bake(parts){
 const positions=[],normals=[],indices=[];
 for(const {geo,pose} of parts){
  pose.updateMatrix();
  const g=geo.clone().applyMatrix4(pose.matrix);
  const base=positions.length/3;
  positions.push(...g.attributes.position.array);
  normals.push(...g.attributes.normal.array);
  const count=g.index?.count??g.attributes.position.count;
  for(let i=0;i<count;i++)indices.push(base+(g.index?g.index.getX(i):i));
  g.dispose();
 }
 const geometry=new BufferGeometry();
 geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
 geometry.setAttribute('normal',new Float32BufferAttribute(normals,3));
 geometry.setIndex(indices);geometry.computeBoundingSphere();return geometry;
}

function build(type){
 const batches=new Map();
 const sphere=new SphereGeometry(1,16,10),cube=rounded(),cylinder=new CylinderGeometry(1,1,1,20);
 const sources=new Set([sphere,cube,cylinder]);
 function put(geo,role,x,y,z,w=1,h=w,d=w){
  const pose=new Object3D();pose.position.set(x,y,z);pose.scale.set(w,h,d);
  if(!batches.has(role))batches.set(role,[]);
  batches.get(role).push({geo,pose});sources.add(geo);return pose;
 }
 function ring(role,x,y,z,rx,ry,tube){
  const r=(rx+ry)/2;
  return put(new TorusGeometry(r,tube,8,32),role,x,y,z,rx/r,ry/r,1);
 }
 function band(role,x,y,z,r,tube){
  const p=ring(role,x,y,z,r,r,tube);p.rotation.x=Math.PI/2;return p;
 }
 function plate(role,points,x,y,z,depth,bevel){
  const path=new Shape();
  points.forEach(([a,b],i)=>i?path.lineTo(a,b):path.moveTo(a,b));path.closePath();
  return put(extrude(path,depth,bevel),role,x,y,z);
 }
 function star(role,x,y,z,r){
  return plate(role,Array.from({length:10},(_,i)=>{
   const a=i*Math.PI/5,s=i%2?r*.53:r;return [Math.sin(a)*s,Math.cos(a)*s];
  }),x,y,z,.025,.007);
 }
 function path(role,points,r){
  const curve=new CatmullRomCurve3(points.map(p=>new Vector3(...p)));
  return put(new TubeGeometry(curve,Math.max(12,points.length*4),r,8,false),role,0,0,0);
 }
 drawGear(type,{box:put.bind(null,cube),ball:put.bind(null,sphere),rod:put.bind(null,cylinder),ring,band,plate,path,star});
 for(const [role,parts] of batches)batches.set(role,bake(parts));
 for(const geo of sources)geo.dispose();
 return batches;
}

export function createWeaponModels(){
 const models=new Map(),materials=new Map();let disposed=false;
 function material(role,paint){
  const key=role==='paint'?paint:role;
  if(!materials.has(key)){
   const [color,roughness,metalness]=surfaces[role]??[paint,.29,.16];
   const m=new MeshStandardMaterial({color,roughness,metalness});
   if(role==='light'){m.emissive.setHex(0x0edffe);m.emissiveIntensity=.46;}
   m.name=role;materials.set(key,m);
  }
  return materials.get(key);
 }
 function create(type,level=1){
  if(disposed)throw Error('Weapon models already disposed');
  if(!WEAPON_MODEL_TYPES.includes(type))throw Error('Unknown weapon model: '+type);
  const v=weaponVisual(level),root=new Group();
  const paint=weaponPaint(type,level);
  root.name='weapon-'+type;
  root.userData={weaponType:type,visualLevel:v.level,headY:1.05,outline:false,paint};
  if(!models.has(type))models.set(type,build(type));
  for(const [role,geometry] of models.get(type)){
   const node=new Mesh(geometry,material(role,paint));
   node.name=role;node.castShadow=node.receiveShadow=true;root.add(node);
  }
  return root;
 }
 function stats(){
  let geometries=0;for(const model of models.values())geometries+=model.size;
  return {geometries,materials:materials.size};
 }
 function dispose(){
  if(disposed)return;disposed=true;
  for(const model of models.values())for(const geo of model.values())geo.dispose();
  for(const m of materials.values())m.dispose();
  materials.clear();models.clear();
 }
 return {create,stats,dispose};
}
