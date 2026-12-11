import {Group,Mesh,TorusGeometry,Shape,ExtrudeGeometry} from '../house/vendor.js';
import {RUNNER_AREAS} from './runner-config.js';

// All instances share geometry/materials owned and disposed by the game mount.
export function createRunnerArt({geo,mat,shape}){
 geo.ring=new TorusGeometry(.55,.08,6,18);
 const wedge=new Shape();wedge.moveTo(-.6,-.5);wedge.lineTo(.6,-.5);wedge.lineTo(0,.65);wedge.closePath();
 geo.cheese=new ExtrudeGeometry(wedge,{depth:.45,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.07,bevelThickness:.05});geo.cheese.rotateX(-Math.PI/2);
 function group(parent){const g=new Group();parent.add(g);return g;}
 function slipper(parent){const g=group(parent);shape(g,'sphere',0xb75c63,0,.15,0,.83,.16,1.22);shape(g,'sphere',0xf29c92,0,.28,.3,.77,.16,.62);const strap=shape(g,'ring',0xffddab,0,.33,.1,1.1,1,.9);strap.rotation.x=.5;return g;}
 function food(parent,type){const g=group(parent),color=[0xfff7d8,0xd59a58,0xfff1cf,0xc78542,0xe75b42,0xd16baf,0xffd14b,0xffd14b,0xe9ae42][type];
  if(type===0||type===2)shape(g,'sphere',color,0,0,0,.2,.12,type===2?.48:.23);
  else if(type===1){shape(g,'sphere',0x9d6138,0,0,0,.42,.28,.35);shape(g,'sphere',0xffdca0,0,.12,0,.34,.2,.28);}
  else if(type===3||type===8){shape(g,'cylinder',color,0,0,0,.45,.18,.45);for(let i=0;i<5;i++)shape(g,'sphere',0x754a36,Math.cos(i*2.4)*.26,.1,Math.sin(i*2.4)*.26,.065,.035,.065);}
  else if(type===4){shape(g,'sphere',color,0,0,0,.4,.36,.4);const leaf=shape(g,'sphere',0x5c9a56,.12,.4,0,.2,.045,.1);leaf.rotation.z=.35;shape(g,'cylinder',0x82513a,0,.36,0,.035,.2,.035);}
  else if(type===5){shape(g,'sphere',color,0,0,0,.32);for(const x of [-.4,.4]){const wrap=shape(g,'cheese',0xf5abcf,x,0,0,.4,.4,.4);wrap.rotation.z=x<0?Math.PI:0;}}
  else{shape(g,'cheese',color,0,0,0,.75,.75,.75);for(const[x,z]of[[-.2,0],[.1,.2],[.2,-.2]])shape(g,'sphere',0xd28c20,x,.4,z,.09,.02,.09);}
  return g;
 }
 function hazard(parent,kind){const g=group(parent);
  if(kind==='slipper'||kind==='hand'){slipper(g);if(kind==='hand'){shape(g,'sphere',0xf4b98f,0,1.9,.1,.68,.55,.5);for(let i=0;i<4;i++)shape(g,'sphere',0xf4b98f,-.48+i*.3,1.32,-.1,.16,.6,.2);shape(g,'cylinder',0xe7a67d,0,2.8,.1,.43,1.1,.43);}return g;}
  if(kind==='box'){shape(g,'box',0xc89461,0,.45,0,1.55,.9,1.2);shape(g,'box',0xf7d59c,0,.92,0,.18,.035,1.25);for(const x of [-.48,.48])shape(g,'sphere',0xaf784d,x,.44,.608,.14,.16,.025);}
  if(kind==='beam'){shape(g,'box',0x846246,0,1.65,0,2.13,.3,1);for(const x of [-.99,.99])shape(g,'box',0xa87950,x,.8,0,.17,1.6,.8);for(const x of [-.65,0,.65])shape(g,'box',0xffe1a0,x,1.6,.51,.2,.18,.025);}
  if(kind==='broom'){const handle=shape(g,'cylinder',0xa86b42,0,.3,0,.08,2.2,.08);handle.rotation.z=Math.PI/2;for(let i=0;i<8;i++)shape(g,'cylinder',0xe9cc7f,.5+i*.07,.2,.15,.035,.35,.035);}
  if(kind==='water'||kind==='gap'){for(let i=0;i<3;i++){const puddle=shape(g,'disc',kind==='water'?0x70b9d7:0xb5c47c,(i-1)*.3,.02+i*.002,Math.sin(i)*.3,.7,.9,.7);puddle.rotation.x=-Math.PI/2;}for(let i=0;i<3;i++)shape(g,'sphere',0xeafcff,.5-i*.4,.06,0,.09,.035,.14);}
  return g;
 }
 function scenery(parent,index){const variants=RUNNER_AREAS.map((area,zone)=>{const g=group(parent);
  for(const side of [-1,1]){const x=side*(6.4+index%2*.4);
   if(zone===0){shape(g,'box',area.accent,x,1.4,0,2.8,2.8,7);shape(g,'box',0xffefca,x,2.95,0,3.1,.25,7.4);shape(g,'box',0xd9b87e,x,1.4,side,2.83,.12,.8);}
   if(zone===1){shape(g,'box',0x825b3d,x,2.1,0,.55,4.2,.65);shape(g,'box',0xbc8b59,x,4.3,0,3,.4,10);shape(g,'box',0xa27d51,x,1.15,0,2,.2,.2);}
   if(zone===2){for(const y of [.2,1.7,3.2])shape(g,'box',0xb08054,x,y,0,2.6,.16,6);for(const z of [-2,0,2]){shape(g,'cylinder',[0xbc7757,0x9ab98a,0xe6bd65][(z+2)/2],x,.7,z,.46,.9,.46);shape(g,'cylinder',0xf6edd3,x,1.2,z,.5,.1,.5);}for(const z of [-3,3])shape(g,'box',0x9b704d,x,1.8,z,.2,3.6,.2);}
   if(zone===3){shape(g,'box',0xa4c6bf,x,1.15,0,2.8,2.3,7);shape(g,'box',0xe9efdc,x,2.4,0,3.1,.25,7.2);shape(g,'sphere',0x8da7a5,x,2.52,0,1.1,.15,1.5);const tap=shape(g,'ring',0xc7d9d3,x,2.9,-1,.65,.8,.65);tap.rotation.y=Math.PI/2;shape(g,'cylinder',0xdfaa76,x,.6,2,.36,1.2,.36);}
  }
  return g;
 });return variants;}
 return {food,hazard,scenery};
}
