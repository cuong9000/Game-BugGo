import {Group,TorusGeometry,Shape,ExtrudeGeometry,InstancedMesh,LatheGeometry,Vector2,TubeGeometry,CatmullRomCurve3,Vector3,Matrix4} from '../house/vendor.js';
import {VISUAL_ZONES} from './runner-world.js';

// All instances share geometry/materials owned and disposed by the game mount.
export function createRunnerArt({geo,mat,shape}){
 geo.ring=new TorusGeometry(.55,.08,6,18);
 const wedge=new Shape();wedge.moveTo(-.6,-.5);wedge.lineTo(.6,-.5);wedge.lineTo(0,.65);wedge.closePath();
 geo.cheese=new ExtrudeGeometry(wedge,{depth:.45,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.07,bevelThickness:.05});geo.cheese.rotateX(-Math.PI/2);
 geo.shell=new LatheGeometry([[0,-.65],[.28,-.58],[.48,-.32],[.52,.12],[.4,.48],[.16,.64],[0,.67]].map(p=>new Vector2(...p)),16);geo.shell.rotateX(Math.PI/2);
 geo.feeler=new TubeGeometry(new CatmullRomCurve3([new Vector3(0,0,0),new Vector3(.1,.4,.07),new Vector3(.3,.72,.22),new Vector3(.45,.77,.4)]),10,.025,5,false);
 const instances=[],batches=new Map();
 function group(parent){const g=new Group();parent.add(g);return g;}
 function slipper(parent){const g=group(parent);g.scale.y=.35;shape(g,'sphere',0xb75c63,0,.15,0,.83,.16,1.22);shape(g,'sphere',0xf29c92,0,.28,.3,.77,.16,.62);const strap=shape(g,'ring',0xffddab,0,.33,.1,1.1,1,.9);strap.rotation.x=.5;return g;}
 function food(parent,type){const g=group(parent),color=[0xfff7d8,0xd59a58,0xfff1cf,0xc78542,0xe75b42,0xd16baf,0xffd14b,0xffd14b,0xe9ae42][type];
  if(type===0||type===2)shape(g,'sphere',color,0,0,0,.2,.12,type===2?.48:.23);
  else if(type===1){shape(g,'sphere',0x9d6138,0,0,0,.42,.28,.35);shape(g,'sphere',0xffdca0,0,.12,0,.34,.2,.28);}
  else if(type===3||type===8){shape(g,'cylinder',color,0,0,0,.45,.18,.45);for(let i=0;i<5;i++)shape(g,'sphere',0x754a36,Math.cos(i*2.4)*.26,.1,Math.sin(i*2.4)*.26,.065,.035,.065);}
  else if(type===4){shape(g,'sphere',color,0,0,0,.4,.36,.4);const leaf=shape(g,'sphere',0x5c9a56,.12,.4,0,.2,.045,.1);leaf.rotation.z=.35;shape(g,'cylinder',0x82513a,0,.36,0,.035,.2,.035);}
  else if(type===5){shape(g,'sphere',color,0,0,0,.32);for(const x of [-.4,.4]){const wrap=shape(g,'cheese',0xf5abcf,x,0,0,.4,.4,.4);wrap.rotation.z=x<0?Math.PI:0;}}
  else{shape(g,'cheese',color,0,0,0,.75,.75,.75);for(const[x,z]of[[-.2,0],[.1,.2],[.2,-.2]])shape(g,'sphere',0xd28c20,x,.4,z,.09,.02,.09);}
  const baked=batch(g,'food'+type);g.clear();g.add(baked);g.updateMatrix();g.matrixAutoUpdate=false;return g;
 }
 function hazard(parent,kind){const g=group(parent);
  if(kind==='slipper'||kind==='hand'){slipper(g);if(kind==='hand'){shape(g,'sphere',0xf4b98f,0,1.9,.1,.68,.55,.5);for(let i=0;i<4;i++)shape(g,'sphere',0xf4b98f,-.48+i*.3,1.32,-.1,.16,.6,.2);shape(g,'cylinder',0xe7a67d,0,2.8,.1,.43,1.1,.43);}const baked=batch(g,'hazard'+kind);g.clear();g.add(baked);g.updateMatrix();g.matrixAutoUpdate=kind==='hand';return g;}
  if(kind==='box'){shape(g,'box',0xc89461,0,.45,0,1.55,.9,1.2);shape(g,'box',0xf7d59c,0,.92,0,.18,.035,1.25);for(const x of [-.48,.48])shape(g,'sphere',0xaf784d,x,.44,.608,.14,.16,.025);shape(g,'box',0xf9e3b0,0,.45,.61,.5,.35,.015);}
  // The overhead racket keeps the old beam's slide-only clearance.
  if(kind==='beam'){const rim=shape(g,'ring',0x50a9a5,0,1.65,0,1.8,.75,1);rim.rotation.x=Math.PI/2;for(const x of [-.65,-.32,0,.32,.65])shape(g,'box',0xc5e8d8,x,1.65,0,.025,.04,.75);for(const z of [-.3,0,.3])shape(g,'box',0xc5e8d8,0,1.65,z,1.8,.04,.025);const handle=shape(g,'cylinder',0x846246,1.15,1.65,0,.11,.8,.11);handle.rotation.z=Math.PI/2;}
  // Low spray bottle: same old broom collision/action, no projectile or new rule.
  if(kind==='broom'){const bottle=shape(g,'cylinder',0x74aebe,0,.32,0,.32,1.45,.32);bottle.rotation.z=Math.PI/2;const cap=shape(g,'cylinder',0xf5c97b,.83,.32,0,.25,.25,.25);cap.rotation.z=Math.PI/2;shape(g,'box',0xe88165,.92,.48,0,.3,.12,.23);shape(g,'box',0xf6edcb,0,.35,.3,.8,.28,.025);}
  if(kind==='gap'){shape(g,'box',0xac865c,0,.035,0,1.8,.055,1.5);shape(g,'box',0xeac978,0,.07,0,1.58,.025,1.27);for(const z of [-.45,0,.45])shape(g,'box',0xb88b48,0,.09,z,1.5,.015,.025);}
  if(kind==='water'){for(let i=0;i<3;i++){const puddle=shape(g,'disc',0x70b9d7,(i-1)*.3,.02+i*.002,Math.sin(i)*.3,.7,.9,.7);puddle.rotation.x=-Math.PI/2;}for(let i=0;i<3;i++)shape(g,'sphere',0xeafcff,.5-i*.4,.06,0,.09,.035,.14);}
  // Visible low blockers clear the same .32-unit jump threshold as simulation.
  if(kind==='box')g.scale.y=.34;if(kind==='broom')g.scale.y=.48;if(kind==='slipper')g.scale.y=.7;
  const baked=batch(g,'hazard'+kind);g.clear();g.add(baked);g.updateMatrix();g.matrixAutoUpdate=kind==='box';return g;
 }
 function batch(source,cacheKey){source.updateWorldMatrix(true,true);const inverse=source.matrixWorld.clone().invert(),matrix=new Matrix4(),groups=new Map(),result=new Group();source.traverse(mesh=>{if(!mesh.isMesh)return;const key=mesh.geometry.id;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(mesh);});
  for(const meshes of groups.values()){const instance=new InstancedMesh(meshes[0].geometry,mat(0xffffff),meshes.length),key=cacheKey+':'+meshes[0].geometry.id,cached=cacheKey&&batches.get(key);
   if(cached){instance.instanceMatrix=cached.instanceMatrix;instance.instanceColor=cached.instanceColor;instance.boundingSphere=cached.boundingSphere;}
   else{meshes.forEach((mesh,i)=>{matrix.multiplyMatrices(inverse,mesh.matrixWorld);instance.setMatrixAt(i,matrix);instance.setColorAt(i,mesh.material.color);});instance.instanceMatrix.needsUpdate=true;instance.computeBoundingSphere();if(cacheKey)batches.set(key,instance);}
   instance.matrixAutoUpdate=false;result.add(instance);instances.push(instance);}result.matrixAutoUpdate=false;return result;
 }
 function scenery(parent,index){return VISUAL_ZONES.map((area,zone)=>{const source=new Group();
  for(const side of [-1,1]){const x=side*6.6;
   shape(source,'box',zone===1?0xe0c8bb:0xe2d6bf,side*11.8,3.4,0,.3,6.8,12);
   shape(source,'box',0xa7805d,side*11.55,.17,0,.16,.34,12);
   if(zone!==2){shape(source,'box',0xa3c9cb,side*11.5,3.9,0,.1,2.7,3.6);shape(source,'box',0xffefd7,side*11.36,3.9,0,.15,2.8,.12);shape(source,'box',0xffefd7,side*11.36,3.9,0,.15,.12,3.7);}
   if(zone===0||zone===3){shape(source,'box',area.accent,x,1.35,0,2.9,2.7,6.8);shape(source,'box',0xf8e8c8,x,2.84,0,3.1,.25,7.1);
    for(const z of [-1.7,1.7]){shape(source,'box',0xb4ccad,x-side*1.47,1.4,z,.045,2.2,3);shape(source,'box',0x9c7753,x-side*1.53,1.65,z,.07,.13,.6);}
    if(zone===0){shape(source,'cylinder',0xd17856,x,3.3,0,.55,.7,.55);shape(source,'cylinder',0xffefd7,x,3.7,0,.6,.13,.6);shape(source,'box',0xf7dc92,x,3.35,2,.9,1,.6);}
    else{shape(source,'sphere',0x95b1ac,x,3,0,1.1,.12,1.5);const tap=shape(source,'ring',0xc4d6cc,x,3.45,-1,.7,.9,.7);tap.rotation.y=Math.PI/2;}
   }
   if(zone===1){shape(source,'box',0x94abb7,x,.6,0,2.7,.7,5.2);shape(source,'box',0xa9c1c9,x+side*.95,1.4,0,.65,1.6,5.4);
    for(const z of [-2.1,2.1])shape(source,'box',0xa9c1c9,x,1.1,z,2.8,1.2,.65);
    for(const z of [-.8,.8]){shape(source,'sphere',0xc7d9d6,x,.98,z,1.05,.22,.75);shape(source,'sphere',z<0?0xf5c797:0xe6aaa2,x+side*.6,1.55,z,.35,.55,.55);}
    shape(source,'cylinder',0xa7805d,x,1,-4,.8,.12,.8);shape(source,'cylinder',0xa7805d,x,.5,-4,.12,1,.12);shape(source,'cylinder',0xf2d7a5,x,3.2,-4,.65,.8,.65);shape(source,'cylinder',0xa7805d,x,2.1,-4,.06,2,.06);
   }
   if(zone===2){for(const y of [.15,1.7,3.3])shape(source,'box',0xa7805d,x,y,0,3,.18,6.6);for(const z of [-3.2,3.2])shape(source,'box',0xa7805d,x,1.8,z,.22,3.8,.22);
    for(const [z,y]of[[-1.6,.7],[1.6,.7],[0,2.3]]){shape(source,'box',0xc2996c,x,y,z,2,1,1.45);shape(source,'box',0xf7dc92,x,y+.51,z,.22,.025,1.5);shape(source,'box',0xf6e9ce,x-side*1.01,y,z,.02,.3,.6);}
   }
   // Sparse repeated house plants, kept outside the three collision lanes.
   shape(source,'cylinder',0xcd9470,side*4.9,.3,4.5,.3,.6,.3);for(let i=0;i<3;i++){const leaf=shape(source,'sphere',0x88a86e,side*4.9+(i-1)*.17,.85,4.5,.17,.55,.2);leaf.rotation.z=(i-1)*.4;}
  }
  const result=batch(source,'zone'+zone);parent.add(result);result.userData.detail=true;return result;
 });}
 function character(parent){const player=group(parent),body=group(player),abdomen=shape(body,'shell',0x9d5939,0,.57,-.38,1.1,.8,1.15),head=shape(body,'sphere',0xda8a4c,0,.82,.65,.48,.43,.48),legs=[],feelers=[];
  for(const side of [-1,1]){shape(body,'shell',side<0?0xbb7349:0xc17b4b,side*.24,.75,-.42,.62,.45,.95);shape(body,'cylinder',0x75452f,side*.055,.91,-.42,.018,.8,.018).rotation.x=Math.PI/2;
   for(let i=0;i<3;i++){const pivot=group(body);pivot.position.set(side*.35,.4,-.58+i*.45);const upper=shape(pivot,'cylinder',0x8b5036,side*.21,-.08,0,.055,.5,.055);upper.rotation.z=side*.9;const lower=shape(pivot,'cylinder',0xa26643,side*.4,-.22,.05,.045,.42,.045);lower.rotation.z=side*-.4;shape(pivot,'sphere',0x6d4530,side*.47,-.4,.06,.13,.06,.13);legs.push(pivot);}
   shape(body,'sphere',0xfff4db,side*.34,1,.9,.23,.26,.17);shape(body,'sphere',0x38291f,side*.36,1,1.03,.12,.17,.065);shape(body,'sphere',0xffffff,side*.34,1.08,1.08,.045);
   const pivot=group(body);pivot.position.set(side*.24,1.13,.63);pivot.scale.x=side;shape(pivot,'feeler',0x75452f,0,0,0);shape(pivot,'sphere',0xdb9b56,.45,.77,.4,.06);feelers.push(pivot);
  }shape(body,'sphere',0x85462d,0,.63,1.05,.17,.055,.04);body.rotation.y=Math.PI;body.traverse(node=>{if(node!==body&&!legs.includes(node)&&!feelers.includes(node)){node.updateMatrix();node.matrixAutoUpdate=false;}});return {player,body,abdomen,head,legs,feelers};
 }
 function warmup(parent){const root=group(parent);root.position.set(0,-1,0);root.scale.setScalar(.001);for(const original of batches.values()){const mesh=original.clone();mesh.instanceMatrix=original.instanceMatrix;mesh.instanceColor=original.instanceColor;mesh.boundingSphere=original.boundingSphere;mesh.frustumCulled=false;root.add(mesh);instances.push(mesh);}return root;}
 return {food,hazard,scenery,character,batch,warmup,dispose(){for(const mesh of instances)mesh.dispose();}};
}
