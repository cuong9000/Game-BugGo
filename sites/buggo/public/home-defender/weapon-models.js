import {Color,CylinderGeometry,EdgesGeometry,ExtrudeGeometry,Group,LineBasicMaterial,LineSegments,Mesh,MeshStandardMaterial,Shape,SphereGeometry,TorusGeometry} from '../house/vendor.js';
import {weaponVisual} from './weapon-visual-config.js';

export const WEAPON_MODEL_TYPES=Object.freeze(['electric','spray','swatter','vacuum','zapper','wind','trap','gun']);
export const weaponIconPath=(type,level)=>`/assets/home-defender/weapons/${type}-${weaponVisual(level).level}.webp`;

// One geometry/material library for held weapons, attack props and offline UI art.
// Never reads game RNG or modifies weapon/combat state.
export function createWeaponModels(){
 const geometries=new Map(),materials=new Map();let disposed=false;
 function geometry(key,make){if(!geometries.has(key))geometries.set(key,make());return geometries.get(key);}
 const rounded=new Shape();rounded.moveTo(-.34,-.5);rounded.lineTo(.34,-.5);rounded.quadraticCurveTo(.5,-.5,.5,-.34);rounded.lineTo(.5,.34);rounded.quadraticCurveTo(.5,.5,.34,.5);rounded.lineTo(-.34,.5);rounded.quadraticCurveTo(-.5,.5,-.5,.34);rounded.lineTo(-.5,-.34);rounded.quadraticCurveTo(-.5,-.5,-.34,-.5);
 const round=geometry('round',()=>{const g=new ExtrudeGeometry(rounded,{depth:.8,bevelEnabled:true,bevelSize:.08,bevelThickness:.1,bevelSegments:2,steps:1,curveSegments:4});g.translate(0,0,-.4);return g;});
 const sphere=geometry('sphere',()=>new SphereGeometry(1,12,8)),cylinder=geometry('cylinder',()=>new CylinderGeometry(1,1,1,12)),torus=geometry('torus',()=>new TorusGeometry(1,.1,6,24));
 function material(level,role){const key=level+':'+role;if(materials.has(key))return materials.get(key);const v=weaponVisual(level);let m;
  if(v.outline)m=new LineBasicMaterial({color:0x000000,toneMapped:false});
  else{const color=role==='accent'?v.color:role==='shade'?new Color(v.color).multiplyScalar(.5):role==='grip'?'#354651':role==='metal'?'#cadfe1':role==='light'?'#fff4cc':role==='energy'?v.color:'#f4eedc';
   m=new MeshStandardMaterial({color,roughness:role==='grip'?.88:.4,metalness:role==='metal'?.55:.12});if(role==='energy'){m.emissive.set(v.color);m.emissiveIntensity=v.glow*.65;}}
  materials.set(key,m);return m;
 }
 function create(type,level=1){
  if(disposed)throw Error('Weapon models already disposed');if(!WEAPON_MODEL_TYPES.includes(type))throw Error('Unknown weapon model: '+type);
  const v=weaponVisual(level),root=new Group();root.name='weapon-'+type;root.userData={weaponType:type,visualLevel:v.level,headY:1.05,outline:v.outline};
  function part(parent,geo,role,x,y,z,sx,sy=sx,sz=sx){
   const g=v.outline?geometry('edges:'+geo.uuid,()=>new EdgesGeometry(geo,24)):geo;
   const node=v.outline?new LineSegments(g,material(v.level,'outline')):new Mesh(g,material(v.level,role));node.position.set(x,y,z);node.scale.set(sx,sy,sz);node.name=role;node.castShadow=!v.outline;node.receiveShadow=!v.outline;parent.add(node);return node;
  }
  const box=(role,x,y,z,sx,sy,sz)=>part(root,round,role,x,y,z,sx,sy,sz);
  const ball=(role,x,y,z,sx,sy=sx,sz=sx)=>part(root,sphere,role,x,y,z,sx,sy,sz);
  const rod=(role,x,y,z,sx,sy,sz=sx)=>part(root,cylinder,role,x,y,z,sx,sy,sz);
  const ring=(role,x,y,z,sx,sy=sx,sz=sx)=>part(root,torus,role,x,y,z,sx,sy,sz);
  if(type==='electric'||type==='swatter'){
   rod('grip',0,.21,0,.095,.44);rod('accent',0,.49,0,.065,.24);ring('metal',0,.2,0,.1,.1,.1).rotation.x=Math.PI/2;
   for(const y of [.08,.16,.24])ring('shade',0,y,0,.095,.095,.06).rotation.x=Math.PI/2;
   ring('accent',0,1.03,0,.36,.45,.75);ring('shade',0,1.03,-.045,.32,.41,.6);
   if(type==='electric'){
    for(const x of [-.2,-.1,0,.1,.2])box('metal',x,1.03,0,.013,.68,.025);
    for(const y of [.78,.91,1.04,1.17,1.3])box('metal',0,y,.018,.52,.013,.025);
    box('energy',0,.48,.085,.09,.12,.04);ball('light',0,.53,.085,.025);
   }else{
    box('accent',0,1.03,-.025,.51,.66,.07);
    for(const x of [-.15,0,.15])for(const y of [.85,1.02,1.19])ball('grip',x,y,.025,.039,.048,.012);
   }
  }else if(type==='spray'){
   rod('accent',0,.47,0,.24,.77);ball('accent',0,.84,0,.24,.11,.24);rod('metal',0,.12,0,.24,.07);box('cream',0,.46,.217,.3,.3,.025);
   rod('shade',0,.9,0,.1,.16);box('grip',.08,1.03,0,.3,.13,.19);box('accent',-.07,1.1,0,.2,.07,.17);
   rod('metal',.26,1.02,0,.055,.2).rotation.z=Math.PI/2;ball('energy',.34,1.02,0,.055);
   for(const x of [-.065,.065])box('shade',x,.45,.24,.018,.18,.02);
  }else if(type==='gun'){
   box('accent',0,.64,.03,.58,.39,.55);box('grip',-.05,.3,-.09,.22,.48,.26).rotation.x=-.18;
   rod('metal',0,.68,.5,.12,.54).rotation.x=Math.PI/2;ring('shade',0,.68,.79,.12);
   box('light',0,.91,.05,.2,.09,.2);box('shade',0,.42,.2,.3,.08,.33);ball('energy',0,.7,.8,.07,.07,.025);
   for(const x of [-.31,.31])box('cream',x,.65,.04,.035,.15,.3);
   box('energy',0,.66,-.26,.18,.17,.05);
  }else if(type==='vacuum'){
   ball('accent',-.12,.49,-.04,.33,.4,.29);box('cream',-.12,.54,.23,.36,.32,.04);
   for(const x of [-.35,.11])rod('grip',x,.17,-.03,.12,.07).rotation.z=Math.PI/2;
   ring('grip',.19,.65,.05,.23,.3,.8);box('metal',.36,.55,.05,.13,.6,.13).rotation.z=-.23;
   const nozzle=rod('accent',.43,.3,.31,.17,.42);nozzle.rotation.x=Math.PI/2;ring('shade',.43,.3,.54,.18);
   box('grip',-.12,.96,-.02,.34,.12,.16);ball('energy',-.12,.58,.27,.1,.08,.025);
  }else if(type==='zapper'){
   rod('shade',0,.12,0,.32,.17);rod('accent',0,.91,0,.3,.15);rod('grip',0,1.06,0,.045,.16);
   ring('grip',0,1.15,0,.13).rotation.y=Math.PI/2;
   for(const x of [-.21,.21])for(const z of [-.16,.16])rod('metal',x,.54,z,.025,.72);
   rod('energy',0,.54,0,.09,.64);for(const y of [.3,.46,.62,.78])ring('accent',0,y,0,.28,.28,.14).rotation.x=Math.PI/2;
   box('light',0,.12,.29,.11,.07,.025);
  }else if(type==='wind'){
   box('grip',0,.11,0,.55,.17,.36);rod('shade',0,.37,0,.07,.44);ring('accent',0,.92,0,.42,.42,1.1);ring('metal',0,.92,.06,.35);
   for(let i=0;i<3;i++){const a=i*Math.PI*2/3,blade=ball('accent',Math.sin(a)*.17,.92+Math.cos(a)*.17,0,.12,.23,.045);blade.rotation.z=-a+.35;}
   ball('light',0,.92,.09,.1,.1,.08);for(const x of [-.2,0,.2])box('metal',x,.92,.13,.012,.61,.015);
  }else if(type==='trap'){
   box('shade',0,.12,0,.8,.2,.65);box('accent',0,.24,0,.68,.14,.54);box('cream',0,.33,0,.26,.08,.24);
   for(const x of [-.24,.24])rod('metal',x,.4,0,.04,.63).rotation.x=Math.PI/2;
   for(const z of [-.18,-.09,0,.09,.18])ring('metal',-.24,.4,z,.1,.1,.3);
   box('energy',0,.4,.1,.11,.05,.1);
  }
  return root;
 }
 return {create,stats:()=>({geometries:geometries.size,materials:materials.size}),dispose(){if(disposed)return;disposed=true;for(const g of geometries.values())g.dispose();for(const m of materials.values())m.dispose();geometries.clear();materials.clear();}};
}
