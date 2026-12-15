import {Group,TorusGeometry,Shape,ExtrudeGeometry,InstancedMesh,Matrix4} from '../house/vendor.js';
import {createRunnerHero} from './runner-hero.js';
import {VISUAL_ZONES} from './runner-world.js';

// All instances share geometry/materials owned and disposed by the game mount.
export function createRunnerArt({geo,mat,shape}){
 geo.ring=new TorusGeometry(.55,.08,6,18);
 const wedge=new Shape();wedge.moveTo(-.6,-.5);wedge.lineTo(.6,-.5);wedge.lineTo(0,.65);wedge.closePath();
 geo.cheese=new ExtrudeGeometry(wedge,{depth:.45,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.07,bevelThickness:.05});geo.cheese.rotateX(-Math.PI/2);
 const instances=[],batches=new Map();
 function group(parent){const g=new Group();parent.add(g);return g;}
 function slipper(parent){
  const g=group(parent);g.rotation.y=.39;
  // Contrast sole, tread, two-tone arch and a raised crossing stripe.
  shape(g,'sphere',0x6b2028,0,.075,0,.82,.071,1.11);
  shape(g,'sphere',0xfa1f1a,0,.108,0,.79,.064,1.084);
  shape(g,'sphere',0xff8060,0,.137,0,.726,.043,.95);
  for(const z of [.33,.496,.655])shape(g,'box',0xe04227,0,.18,z,.739,.024,.051);
  for(const z of [-.51,-.41,-.31,-.21,-.11,-.01,.09]){
   const strap=shape(g,'ring',z===-.31||z===-.21?0xfff7ca:0x9a1224,0,.126,z,1.206,.323,.78);
   strap.scale.z=.84;
  }
  return g;
 }
 function food(parent,type){const g=group(parent),color=[0xfff7d8,0xd59a58,0xfff1cf,0xc78542,0xe75b42,0xd16baf,0xffd14b,0xffd14b,0xe9ae42][type];
  if(type===0){
   shape(g,'box',0xfff9df,0,0,0,.4,.38,.4).rotation.z=.36;
   shape(g,'sphere',0xffffff,-.16,.191,.151,.066);
  }else if(type===2){
   for(let i=0;i<3;i++)shape(g,'sphere',color,(i-1)*.141,i===1?.113:0,0,.126,.129,.302).rotation.x=.63;
  }
  else if(type===1){shape(g,'sphere',0xc76919,0,0,0,.46,.308,.35);shape(g,'sphere',0xffc053,0,.117,0,.425,.235,.301);
   for(const x of [-.194,0,.194])shape(g,'sphere',0xffe8a9,x,.24,.166,.04,.139,.087).rotation.x=-.57;}
  else if(type===3||type===8){shape(g,'cylinder',color,0,0,0,.45,.18,.45);for(let i=0;i<5;i++)shape(g,'sphere',0x754a36,Math.cos(i*2.4)*.26,.1,Math.sin(i*2.4)*.26,.065,.035,.065);}
  else if(type===4){shape(g,'sphere',color,0,0,0,.4,.36,.4);const leaf=shape(g,'sphere',0x5c9a56,.12,.4,0,.2,.045,.1);leaf.rotation.z=.35;shape(g,'cylinder',0x82513a,0,.36,0,.035,.2,.035);}
  else if(type===5){shape(g,'sphere',color,0,0,0,.32);for(const x of [-.4,.4]){const wrap=shape(g,'cheese',0xf5abcf,x,0,0,.4,.4,.4);wrap.rotation.z=x<0?Math.PI:0;}}
  else{shape(g,'cheese',color,0,0,0,.75,.75,.75);for(const[x,z]of[[-.2,0],[.1,.2],[.2,-.2]])shape(g,'sphere',0xd28c20,x,.4,z,.09,.02,.09);}
  if(type>=7){
   for(const x of [-.31,0,.31])shape(g,'sphere',0xffeb64,x,.39-Math.abs(x)*.32,0,.066);
  }
  shape(g,'ring',type>6?0xff8521:0xffcf26,0,-.385,0,.74,.74,.45).rotation.x=Math.PI/2;
  const baked=batch(g,'food'+type);g.clear();g.add(baked);g.updateMatrix();g.matrixAutoUpdate=false;return g;
 }
 function hazard(parent,kind){const g=group(parent);
  if(kind==='slipper'||kind==='hand'){slipper(g);if(kind==='hand'){shape(g,'sphere',0xf4b98f,0,1.35,.1,.691,.65,.5);shape(g,'sphere',0xffca99,.57,.925,.175,.227,.46,.244).rotation.z=.39;shape(g,'cylinder',0x48407f,0,2.63,.1,.514,1.36,.514);shape(g,'cylinder',0xffb84b,0,1.95,.1,.53,.19,.53);for(let i=0;i<4;i++)shape(g,'sphere',0xf4b98f,-.48+i*.315,.711,-.153,.174,.594,.22);shape(g,'cylinder',0xe7a67d,0,2.51,.1,.431,1.45,.431);}const baked=batch(g,'hazard'+kind);g.clear();g.add(baked);g.updateMatrix();g.matrixAutoUpdate=kind==='hand';return g;}
  if(kind==='box'){for(const side of [-1,1]){shape(g,'box',0x653322,side*.596,.472,0,.135,.94,1.23);shape(g,'box',0xfc8a16,side*.597,.472,.622,.11,.83,.02);}
   shape(g,'box',0xc89461,0,.45,0,1.55,.9,1.2);shape(g,'box',0xf7d59c,0,.92,0,.18,.035,1.25);for(const x of [-.48,.48])shape(g,'sphere',0xaf784d,x,.44,.608,.14,.16,.025);shape(g,'box',0xf9e3b0,0,.45,.61,.5,.35,.015);}
  // The overhead racket keeps the old beam's slide-only clearance.
  if(kind==='beam'){for(const x of [-.92,.92])shape(g,'box',0xff5526,x,1.625,0,.176,.234,.38);
   const rim=shape(g,'ring',0xf2bc2c,0,1.65,0,1.8,.75,1);rim.rotation.x=Math.PI/2;for(const x of [-.65,-.32,0,.32,.65])shape(g,'box',0xc5e8d8,x,1.65,0,.025,.04,.75);for(const z of [-.3,0,.3])shape(g,'box',0xc5e8d8,0,1.65,z,1.8,.04,.025);const handle=shape(g,'cylinder',0xe3611a,1.038,1.65,0,.11,.46,.11);handle.rotation.z=Math.PI/2;}
  // Low spray bottle: same old broom collision/action, no projectile or new rule.
  if(kind==='broom'){
   for(const x of [-.61,.58])shape(g,'cylinder',0xff6735,x,.32,0,.34,.14,.34).rotation.z=Math.PI/2;
   const bottle=shape(g,'cylinder',0x237dca,0,.32,0,.32,1.45,.32);bottle.rotation.z=Math.PI/2;const cap=shape(g,'cylinder',0xf5c97b,.83,.32,0,.25,.25,.25);cap.rotation.z=Math.PI/2;shape(g,'box',0xe88165,.92,.48,0,.3,.12,.23);shape(g,'box',0xf6edcb,0,.35,.3,.8,.28,.025);}
  if(kind==='gap'){for(const x of [-.83,.83])for(const z of [-.51,-.17,.17,.51])shape(g,'box',0xffcc21,x,.091,z,.164,.08,.125).rotation.y=.42;shape(g,'box',0xac865c,0,.035,0,1.8,.055,1.5);shape(g,'box',0xff8515,0,.07,0,1.58,.025,1.27);for(const z of [-.45,0,.45])shape(g,'box',0xb88b48,0,.09,z,1.5,.015,.025);}
  if(kind==='water'){for(let i=0;i<3;i++){const puddle=shape(g,'disc',0x16a9ff,(i-1)*.3,.052+i*.002,Math.sin(i)*.3,.7,.9,.7);puddle.rotation.x=-Math.PI/2;}for(let i=0;i<3;i++)shape(g,'sphere',0xeafcff,.5-i*.4,.074,0,.09,.035,.14);}
  // Visible low blockers clear the same .32-unit jump threshold as simulation.
  if(kind!=='water'){
   const marker=kind==='beam'?1.624:.138;
   for(const s of [-1,1])for(let j=0;j<2;j++){
    const line=shape(g,'box',0xff701c,s*.892,marker,1.056-j*.264,.144,.044,.352);
    line.rotation.y=-s*.68;
   }
  }
  if(kind==='box')g.scale.y=.34;if(kind==='broom')g.scale.y=.48;
  const baked=batch(g,'hazard'+kind);g.clear();g.add(baked);g.updateMatrix();g.matrixAutoUpdate=kind==='box';return g;
 }
 function batch(source,cacheKey){source.updateWorldMatrix(true,true);const inverse=source.matrixWorld.clone().invert(),matrix=new Matrix4(),groups=new Map(),result=new Group();source.traverse(mesh=>{if(!mesh.isMesh)return;const key=mesh.geometry.id;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(mesh);});
  for(const meshes of groups.values()){const instance=new InstancedMesh(meshes[0].geometry,mat(0xffffff),meshes.length),key=cacheKey+':'+meshes[0].geometry.id,cached=cacheKey&&batches.get(key);
   if(cached){instance.instanceMatrix=cached.instanceMatrix;instance.instanceColor=cached.instanceColor;instance.boundingSphere=cached.boundingSphere;}
   else{meshes.forEach((mesh,i)=>{matrix.multiplyMatrices(inverse,mesh.matrixWorld);instance.setMatrixAt(i,matrix);instance.setColorAt(i,mesh.material.color);});instance.instanceMatrix.needsUpdate=true;instance.computeBoundingSphere();if(cacheKey)batches.set(key,instance);}
   instance.matrixAutoUpdate=false;result.add(instance);instances.push(instance);}result.matrixAutoUpdate=false;return result;
 }
 function scenery(parent,index){
  const accentProps=new Group();
  if(index%3===1){
   for(const s of [-1,1])for(const z of [-3,3]){
    shape(accentProps,'box',0x301e28,s*7.51,6.23,z,.18,2.18,2.18);
    for(let i=0;i<3;i++)shape(accentProps,'box',0xff9d27,s*7.36,6.16,z+(i-1)*.572,.18,1.62,.267).rotation.x=.46;
   }
   parent.add(batch(accentProps,'chevrons'));
  }
  return VISUAL_ZONES.map((area,zone)=>{const source=new Group();
  for(const side of [-1,1]){const x=side*6.6;
   const box=(...p)=>shape(source,'box',...p),steel=0x202033,accent=area.accent;
   const band=(color,u,y,z,w,h,d)=>box(color,side*u,y,z,w,h,d);
   // Upper service corridor, open in the middle for the chase camera.
   band(0x1d2137,10.32,6,0,.25,12,12);
   band(0x151c2d,5.2,12.03,0,10.5,.16,12);
   band(0x31344a,8.16,8.15,0,.59,7.62,12);
   for(const z of [-3,3]){
    band(0x181729,7.85,6.12,z,.1,2.79,5.3);
    for(let k=0;k<6;k++)band(0x3d4856,7.77,5.08+k*.409,z,.15,.15,4.85);
    band(accent,7.66,7.87,z,.13,.14,4.7);
    for(const n of [-1,1])band(0x0c1728,7.62,6.28,z+n*2.22,.263,3.46,.11);

   }
   for(const [y,r,c] of [[4.34,.24,0x8e431f],[4.82,.16,0xce631e],[8.44,.23,0x465778]]){
    const pipe=shape(source,'cylinder',c,side*7.25,y,0,r,12,r);
    pipe.rotation.x=Math.PI/2;
    for(const z of [-4.44,4.44])shape(source,'cylinder',steel,side*7.25,y,z,r*1.24,.27,r*1.24).rotation.x=Math.PI/2;
   }
   band(steel,6.11,5.47,-4.9,.79,10.94,.7);
   band(0x394054,6.11,5.46,-4.52,.59,10.8,.1);
   band(accent,6.11,5.4,-4.45,.151,6.86,.09);
   band(steel,5.15,9.57,-4.91,.75,3.64,.7).rotation.z=side*.79;
   band(accent,5.16,9.51,-4.49,.146,3.25,.09).rotation.z=side*.79;
   band(steel,2.18,10.75,-4.9,4.4,.75,.7);
   band(0xffdda2,1.84,10.54,-4.5,2.68,.19,.12);
   // Raised runway edges leave all three logical lanes open.
   band(0x0e1221,4.08,.125,0,.27,.26,12);
   band(accent,4.08,.27,0,.155,.055,11.72);
   for(const z of [-4,0,4]){
    band(steel,4.16,.27,z,.37,.46,.41);
    band(0xff8320,4.16,.51,z,.32,.07,.29);
   }
   if(zone===0||zone===3){shape(source,'box',zone===0?0x254052:0x305974,x,1.35,0,2.9,2.7,6.8);shape(source,'box',0x9c6b4b,x,2.84,0,3.1,.25,7.1);
    for(const z of [-1.7,1.7]){shape(source,'box',zone===0?0x147273:0x40629b,x-side*1.47,1.4,z,.045,2.2,3);shape(source,'box',0xe8bc73,x-side*1.53,1.65,z,.07,.13,.6);}
    band(accent,5.08,.23,0,.08,.08,6.5);
    for(const z of [-1.7,1.7]){
     band(0x292243,5.06,1.66,z,.081,.234,.98);
     band(0xffb937,5.01,1.67,z,.075,.143,.71);
     for(const y of [.58,.73,.88])band(0x144050,5.079,y,z,.087,.048,1.41);
    }
    for(const z of [-2.8,2.8])band(steel,5.09,1.3,z,.062,2.3,.085);
    if(zone===0){shape(source,'cylinder',0xd73627,x,3.3,0,.55,.7,.55);shape(source,'cylinder',0xffefd7,x,3.7,0,.6,.13,.6);for(const s of [-1,1]){
      band(steel,6.6,3.41,s*.61,.23,.159,.24);
      band(0x0f5660,6.3,3.515,2*s,.79,1.15,.68);
      band(0xffad45,6.3,3.485,2*s,.83,.34,.708);
      band(0xffecbe,6.3,4.15,2*s,.63,.16,.5);
     }

     shape(source,'sphere',0x451d21,x,3.824,0,.15,.111,.15);}
    else{shape(source,'sphere',0x95b1ac,x,3,0,1.1,.12,1.5);const tap=shape(source,'ring',0xc4d6cc,x,3.45,-1,.7,.9,.7);tap.rotation.y=Math.PI/2;}
   }
   if(zone===1){shape(source,'box',0x78234d,x,.6,0,2.7,.7,5.2);shape(source,'box',0x992f53,x+side*.95,1.4,0,.65,1.6,5.4);
    for(const z of [-2.1,2.1])shape(source,'box',0x992f53,x,1.1,z,2.8,1.2,.65);
    for(const z of [-.8,.8]){shape(source,'sphere',0xd55c75,x,.98,z,1.05,.22,.75);shape(source,'sphere',z<0?0xf5c797:0xe6aaa2,x+side*.6,1.55,z,.35,.55,.55);}
    shape(source,'cylinder',0xa7805d,x,1,-4,.8,.12,.8);shape(source,'cylinder',0xa7805d,x,.5,-4,.12,1,.12);shape(source,'cylinder',0xffb242,x,3.2,-4,.65,.8,.65);shape(source,'cylinder',0xa7805d,x,2.1,-4,.06,2,.06);
   }
   if(zone===2){for(const y of [.15,1.7,3.3])shape(source,'box',0xa7805d,x,y,0,3,.18,6.6);for(const z of [-3.2,3.2])shape(source,'box',0xa7805d,x,1.8,z,.22,3.8,.22);
    for(const [z,y]of[[-1.6,.7],[1.6,.7],[0,2.3]]){shape(source,'box',0xc2996c,x,y,z,2,1,1.45);shape(source,'box',0xf7dc92,x,y+.51,z,.22,.025,1.5);shape(source,'box',0xf6e9ce,x-side*1.01,y,z,.02,.3,.6);}
   }
   // Sparse repeated house plants, kept outside the three collision lanes.
   shape(source,'cylinder',0xa14225,side*4.9,.3,4.5,.3,.6,.3);for(let i=0;i<3;i++){const leaf=shape(source,'sphere',0x32a480,side*4.9+(i-1)*.17,.85,4.5,.17,.55,.2);leaf.rotation.z=(i-1)*.4;}
  }
  const result=batch(source,'zone'+zone);parent.add(result);result.userData.detail=true;return result;
 });}
 const heroes=[];
 function character(parent){
  const hero=createRunnerHero(parent,{geo,shape});heroes.push(hero);return hero;
 }
 function warmup(parent){const root=group(parent);root.position.set(0,-1,0);root.scale.setScalar(.001);for(const original of batches.values()){const mesh=original.clone();mesh.instanceMatrix=original.instanceMatrix;mesh.instanceColor=original.instanceColor;mesh.boundingSphere=original.boundingSphere;mesh.frustumCulled=false;root.add(mesh);instances.push(mesh);}return root;}
 return {food,hazard,scenery,character,batch,warmup,dispose(){for(const mesh of instances)mesh.dispose();for(const hero of heroes)hero.dispose();}};
}
