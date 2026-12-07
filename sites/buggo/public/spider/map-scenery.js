import {Group,Mesh,PlaneGeometry,ShaderMaterial} from '../house/vendor.js';
import {createMapArt} from './map-art.js';
import {createMapOcean} from './map-ocean.js';

const themes=[
 {sand:0xffe3ac,rock:0x7eaaa4,leaf:0x61af70,flower:0xf77da3,trim:0xf8c15f},
 {sand:0xf6deb8,rock:0x8da99e,leaf:0x68b7a6,flower:0xc490d3,trim:0xe8bd80},
 {sand:0xf5d8a3,rock:0x91aaa5,leaf:0x71b27a,flower:0xffb385,trim:0xe4a465},
 {sand:0xd7decd,rock:0x7997a6,leaf:0x67aaa1,flower:0xa89ad8,trim:0xbcc8e4},
 {sand:0xffe8b1,rock:0x88a9a2,leaf:0x72b776,flower:0xf18fa7,trim:0xffd06a}
];

export function createMapScenery(parent,{spider}={}){
 const art=createMapArt(),chunks=new Map(),horizon=new Group();
 parent.add(horizon);const ocean=createMapOcean(parent);
 const skyGeometry=new PlaneGeometry(240,100);
 const skyMaterial=new ShaderMaterial({depthWrite:false,fog:false,uniforms:{},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vUv;void main(){vec3 c=mix(vec3(.71,.94,.90),vec3(.24,.72,.81),smoothstep(.2,.88,vUv.y));float sun=exp(-length((vUv-vec2(.68,.36))*vec2(1.8,1.))*55.);c+=vec3(.22,.16,.06)*sun;gl_FragColor=vec4(c,1.);}',toneMapped:false});
 const sky=new Mesh(skyGeometry,skyMaterial);sky.position.set(0,27,-70);horizon.add(sky);
 for(let i=0;i<8;i++){
  const side=i%2?1:-1,x=side*(10+(i%4)*7),z=-40-(i%3)*9;
  art.mesh(horizon,'rock',i%2?0x9ad8d6:0x8bced0,x,.3,z,4+i%3,1.8+(i%3)*.5,3,'basic');
  const cloud=new Group();horizon.add(cloud);cloud.position.set(x,6.5+(i%3),z-4);
  for(let j=0;j<4;j++)art.mesh(cloud,'round',0xeafff5,(j-1.5)*.60,j%2*.25,0,.7,.32,.32,'basic');
 }
 art.batch(horizon);
 const birds=new Group();horizon.add(birds);birds.position.set(0,7,-36);
 for(let i=0;i<4;i++){
  const bird=art.moving(birds,'bird',i*1.7);bird.position.set(-9+i*6,(i%2)*.9,-(i%3)*3);
  for(const side of [-1,1]){const wing=art.mesh(bird,'leaf',0x477d88,0,0,0,.12,.3,.12,'basic');wing.rotation.z=side*1.05;wing.rotation.x=.8;wing.userData.wing=side;}
 }
 function remember(root,node,kind,phase=0){node.userData.mapMotion={kind,phase};chunks.get(root).motion.push({node,kind,phase,base:node.position.clone(),rotation:node.rotation.clone(),scale:node.scale.clone()});return node;}
 function island(root,x,z,size,theme,seed){
  const group=new Group();group.userData.mapIsland=true;root.add(group);group.position.set(x,0,z);group.rotation.y=(seed%7)*.19;group.scale.set(size*(seed%2?.95:1.1),size,size*(seed%3?.94:1.07));
  art.radial(root,0x195b67,x,z,size*2.2,false,.40);
  art.mesh(group,'rock',theme.rock,0,-.10,0,1.5,.34,1.2);
  art.mesh(group,'rock',theme.sand,.07,.12,-.02,1.42,.24,1.11);
  art.mesh(group,'rock',0xffedbf,.27,.27,-.08,.86,.06,.68);
  for(let i=0;i<4;i++)art.mesh(group,'rock',i%2?theme.rock:0xb9c4ad,Math.sin(i*1.9+seed)*1.3,.05,Math.cos(i*1.9+seed),.18+i*.04,.16+i*.02,.23);
  chunks.get(root).islands.push({x,z,radius:size*1.65});return group;
 }
 function palm(root,x,z,size,theme,seed,chunk){
  const tree=new Group();root.add(tree);tree.position.set(x,.26,z);tree.rotation.y=seed*.8;tree.scale.setScalar(size);
  for(let i=0;i<5;i++){
   const trunk=art.mesh(tree,'stem',i%2?0xbc9564:0xcba879,Math.sin(i*.27)*.3,.16+i*.28,0,.11-i*.009,.32,.11-i*.009);trunk.rotation.z=-.1-i*.045;
  }
  const crown=remember(chunk,new Group(),'palm',seed);tree.add(crown);crown.position.set(.28,1.58,0);chunks.get(chunk).motion.at(-1).base.copy(crown.position);
  for(let i=0;i<8;i++){
   const frond=new Group();crown.add(frond);frond.rotation.y=i*Math.PI/4;frond.position.y=i%2?.08:-.06;
   const leaf=art.mesh(frond,'leaf',i%2?theme.leaf:0x96c56c,0,0,0,i%2?.57:.66,i%2?.72:.91,.7);leaf.rotation.x=i%2?-1.02:-1.34;leaf.rotation.z=(i%2)*.12;
   const vein=art.mesh(frond,'stem',0xb1d17d,0,.1,.48,.016,.95,.016);vein.rotation.x=1.35;
  }
  for(let i=0;i<3;i++)art.mesh(crown,'round',0x9b794f,(i-1)*.13,-.10,.02,.105,.12,.1);
  art.batch(crown);return tree;
 }
 function flowers(root,x,z,theme,seed){
  for(let i=0;i<3;i++){
   const px=x+Math.sin(i*2+seed)*.24,pz=z+Math.cos(i*2+seed)*.22;
   art.mesh(root,'stem',0x6b9e60,px,.37,pz,.023,.28,.023);
   for(let petal=0;petal<5;petal++)art.mesh(root,'round',i%2?0xffc78c:theme.flower,px+Math.cos(petal*1.256)*.10,.53,pz+Math.sin(petal*1.256)*.10,.09,.035,.09);
   art.mesh(root,'round',0xffe78f,px,.55,pz,.045,.03,.045);
  }
 }
 function grass(root,x,z,theme,seed){
  art.mesh(root,'rock',theme.leaf,x,.27,z,.56,.08,.4);
  for(let i=0;i<5;i++){
   const leaf=art.mesh(root,'leaf',i%2?0x94c675:theme.leaf,x+Math.sin(i*2+seed)*.25,.29,z+Math.cos(i*2+seed)*.2,.20,.28+(i%3)*.08,.2);leaf.rotation.y=i*1.7;leaf.rotation.z=(i-2)*.2;
  }
 }
 function shell(root,x,z,seed){
  const shell=art.mesh(root,'round',seed%2?0xf6b9a5:0xffdfbe,x,.32,z,.18,.08,.16);shell.rotation.y=seed;
  for(let i=0;i<5;i++){const rib=art.mesh(root,'stem',0xffefda,x+(i-2)*.045,.37,z,.012,.21,.012);rib.rotation.x=Math.PI/2;rib.rotation.z=(i-2)*.1;}
  const star=art.mesh(root,'star',0xec9974,x+.3,.30,z+.25,.16,.16,.16);star.rotation.x=-Math.PI/2;star.rotation.z=seed;
 }
 function flag(root,x,y,z,color,chunk,seed){
  art.mesh(root,'stem',0xe6c590,x,y/2,z,.035,y,.035);
  const waving=remember(chunk,new Group(),'flag',seed);root.add(waving);waving.position.set(x,y-.1,z);chunks.get(chunk).motion.at(-1).base.copy(waving.position);
  const cloth=art.mesh(waving,'sail',color,0,-.37,0,.42,.25,.5);cloth.rotation.z=-Math.PI/2;return waving;
 }
 function lantern(root,x,y,z,chunk,seed){
  art.mesh(root,'stem',0x8e7963,x,y/2,z,.035,y,.035);
  art.mesh(root,'box',0x6a6965,x,y,z,.28,.06,.28);
  const lamp=remember(chunk,art.mesh(root,'round',0xffd27c,x,y-.18,z,.14,.20,.14,'light'),'lantern',seed);
  for(const side of [-1,1])art.mesh(root,'stem',0x796d61,x+side*.14,y-.18,z,.018,.36,.018);
  const halo=art.radial(root,0xffc86c,x,z,.65,true,.65);halo.position.y=y-.18;halo.rotation.x=0;
  remember(chunk,halo,'halo',seed);lamp.userData.noBatch=true;
 }
 function chest(root,x,z,chunk,seed){
  const chest=new Group();root.add(chest);chest.position.set(x,.3,z);chest.rotation.y=.3+seed*.15;
  art.mesh(chest,'box',0xb77e56,0,.20,0,.68,.38,.48);
  for(const side of [-1,1])art.mesh(chest,'box',0xf1ca77,side*.25,.22,0,.08,.43,.53,'gold');
  art.mesh(chest,'box',0xffd778,0,.42,0,.75,.09,.53,'gold');
  const lid=art.mesh(chest,'box',0xbd855b,0,.68,-.20,.70,.47,.09);lid.rotation.x=-.35;
  art.mesh(chest,'box',0xf4d88e,0,.68,-.24,.76,.51,.04,'gold').rotation.x=-.35;
  for(let i=0;i<7;i++)art.mesh(chest,'disc',0xffdc7d,Math.sin(i*2)*.21,.48+(i%2)*.04,Math.cos(i*2)*.11,.085,.035,.085,'gold');
  for(let i=0;i<4;i++){
   const mote=art.mesh(chest,'round',0xffe7a1,(i-1.5)*.13,.63+i*.11,0,.025,.025,.025,'light');remember(chunk,mote,'spark',seed+i);
  }
 }
 function crab(root,x,z,chunk,seed){
  const crab=remember(chunk,new Group(),'crab',seed);root.add(crab);crab.position.set(x,.3,z);chunks.get(chunk).motion.at(-1).base.copy(crab.position);
  art.mesh(crab,'round',0xe88676,0,.06,0,.14,.07,.1);
  for(const side of [-1,1]){
   for(let i=0;i<3;i++){const leg=art.mesh(crab,'stem',0xeb9e82,side*.14,.015,(i-1)*.07,.015,.15,.015);leg.rotation.z=side*.95;}
   art.mesh(crab,'round',0xf49f88,side*.21,.10,-.06,.055,.05,.06);
   art.mesh(crab,'round',0x413d46,side*.055,.14,-.025,.015,.022,.015);
  }
  art.batch(crab);
 }
 function butterfly(root,x,z,chunk,seed){
  const bug=remember(chunk,new Group(),'butterfly',seed);root.add(bug);bug.position.set(x,1.15,z);chunks.get(chunk).motion.at(-1).base.copy(bug.position);
  art.mesh(bug,'stem',0x675377,0,0,0,.02,.13,.02);
  for(const side of [-1,1]){const wing=art.mesh(bug,'leaf',side<0?0xffc487:0xe9a0c0,0,0,0,.18,.16,.18);wing.rotation.z=side*1.4;wing.userData.wing=side;}
 }
 function boat(root,x,z,chunk,seed){
  const boat=remember(chunk,new Group(),'boat',seed);root.add(boat);boat.position.set(x,.16,z);boat.rotation.y=(seed%3)*.45-.3;chunks.get(chunk).motion.at(-1).base.copy(boat.position);chunks.get(chunk).motion.at(-1).rotation.copy(boat.rotation);
  art.mesh(boat,'round',0xa9674d,0,.12,0,1.08,.31,.43);
  art.mesh(boat,'box',0xf4d8a1,0,.34,0,1.70,.11,.64);
  for(const side of [-1,1])art.mesh(boat,'box',0xbf8b61,0,.40,side*.30,1.55,.12,.06);
  art.mesh(boat,'stem',0xd3ae77,-.12,1.21,0,.038,1.85,.038);
  const sail=art.mesh(boat,'sail',seed%2?0xfff0cb:0xffd8b4,-.08,.52,.02,.70,.78,.7);sail.rotation.y=-.12;
  const small=art.mesh(boat,'sail',0xe9a5b9,-.2,.70,.025,.45,.55,.5);small.rotation.y=Math.PI;
  flag(boat,-.12,2.2,0,0xec8ca5,chunk,seed);
  art.batch(boat);
  // A local foam footprint is also picked up by the water shader.
  chunks.get(chunk).islands.push({x:root.position.x+x,z:root.position.z+z,radius:.9});
 }
 function dock(root,theme){
  for(let i=0;i<6;i++)art.mesh(root,'box',i%2?0xc89f76:0xddb68b,.9+i*.2,.27,.25,.17,.09,.8);
  for(const x of [.9,1.9])for(const z of [-.18,.68])art.mesh(root,'stem',0xa57f60,x,.17,z,.045,.55,.045);
 }
 function lighthouse(root,theme,chunk,seed){
  for(let i=0;i<4;i++)art.mesh(root,'stem',i%2?0xf5e9ce:0xdf8b7b,0,.5+i*.35,0,.38-i*.035,.37,.38-i*.035);
  art.mesh(root,'disc',0xc08e72,0,1.83,0,.46,.12,.46);
  art.mesh(root,'stem',0xffdc8c,0,2.05,0,.20,.35,.20,'light');
  for(let i=0;i<4;i++)art.mesh(root,'stem',0x747879,Math.cos(i*Math.PI/2)*.23,2.05,Math.sin(i*Math.PI/2)*.23,.018,.37,.018);
  art.mesh(root,'cone',0xcc8073,0,2.37,0,.49,.38,.49);
  const halo=art.radial(root,0xffdf8d,0,0,1.0,true,.65);halo.position.y=2.08;halo.rotation.x=0;remember(chunk,halo,'halo',seed);
 }
 function fish(root,x,z,chunk,seed){
  const fish=remember(chunk,new Group(),'fish',seed);root.add(fish);fish.position.set(x,-.13,z);chunks.get(chunk).motion.at(-1).base.copy(fish.position);
  art.mesh(fish,'round',seed%2?0x6bb7c6:0xf2c48c,0,0,0,.23,.035,.08,'basic');
  const tail=art.mesh(fish,'cone',0x6cbac4,-.24,0,0,.07,.15,.07,'basic');tail.rotation.z=Math.PI/2;art.batch(fish);
 }
 function coral(root,x,z,size,color,seed){
  const coral=new Group();root.add(coral);coral.position.set(x,.27,z);coral.scale.setScalar(size);coral.rotation.y=seed*.7;
  for(let i=0;i<3;i++){
   const px=(i-1)*.2,height=.45+(i%2)*.3;
   const stem=art.mesh(coral,'stem',color,px,height/2,0,.065,height,.065);stem.rotation.z=(i-1)*.22;
   art.mesh(coral,'round',color,px+(i-1)*.06,height,0,.075,.085,.075);
   for(const side of[-1,1]){const arm=art.mesh(coral,'stem',color,px+side*.12,height*.63,.02,.045,.28,.045);arm.rotation.z=-side*.72;art.mesh(coral,'round',color,px+side*.22,height*.79,.02,.06,.065,.06);}
  }
 }
 function decorate(root,section,index,x,z){
  const theme=themes[section],seed=section*11+index,recipe=(section*3+index)%8,size=.84+(seed%4)*.10;
  const patch=island(root,x,z,size,theme,seed),detail=new Group();patch.add(detail);detail.userData.mapDetail=true;
  if(recipe===0){palm(patch,-.25,-.15,.95,theme,seed,root);palm(patch,.7,.25,.62,theme,seed+1,root);grass(patch,-.7,.35,theme,seed);flowers(detail,.65,-.4,theme,seed);shell(detail,-.6,.65,seed);crab(patch,.5,.5,root,seed);}
  if(recipe===1){dock(patch,theme);boat(root,x+Math.sign(x)*.6,z+.5,root,seed);palm(patch,-.4,-.25,.65,theme,seed,root);shell(detail,-.3,.7,seed);lantern(patch,.75,1.0,-.4,root,seed);}
  if(recipe===2){lighthouse(patch,theme,root,seed);grass(patch,-.7,.4,theme,seed);flowers(detail,.65,.2,theme,seed);shell(detail,-.3,.7,seed);flag(patch,.85,1.0,-.35,theme.flower,root,seed);}
  if(recipe===3){chest(patch,-.2,0,root,seed);palm(patch,.75,-.4,.65,theme,seed,root);lantern(patch,-.8,1.3,-.3,root,seed);shell(detail,.3,.65,seed);crab(patch,-.5,.6,root,seed);}
  if(recipe===4){palm(patch,-.35,-.2,.8,theme,seed,root);for(const side of[-1,1]){grass(patch,side*.65,.25,theme,seed);flowers(detail,side*.6,-.4,theme,seed);}butterfly(patch,.4,0,root,seed);shell(detail,-.3,.65,seed);}
  if(recipe===5){for(const side of[-1,1]){art.mesh(patch,'box',theme.rock,side*.6,.86,0,.3,1.15,.35);art.mesh(patch,'box',theme.sand,side*.6,1.48,0,.45,.16,.46);}art.mesh(patch,'box',theme.sand,0,1.63,0,1.55,.24,.45);lantern(patch,0,1.3,0,root,seed);grass(patch,-.8,.6,theme,seed);flowers(detail,.75,.2,theme,seed);}
  if(recipe===6){coral(patch,-.35,-.1,1.15,0xe99b9e,seed);coral(patch,.5,.25,.7,0xc1a4d4,seed+1);if(section===3)for(let i=0;i<2;i++)art.mesh(patch,'cone',0xbbd5e7,(i-.5)*.4,.55,-.5,.18,.6+i*.22,.18);shell(detail,-.5,.65,seed);grass(patch,.8,-.4,theme,seed);butterfly(patch,.4,.2,root,seed);}
  if(recipe===7){chest(patch,.55,-.2,root,seed);flag(patch,-.6,1.8,-.3,theme.flower,root,seed);grass(patch,.7,.5,theme,seed);if(spider){const mascot=remember(root,spider.clone(),'mascot',seed);patch.add(mascot);mascot.position.set(-.3,.6,.2);mascot.scale.setScalar(.35);chunks.get(root).motion.at(-1).base.copy(mascot.position);art.batch(mascot);}flowers(detail,-.6,.5,theme,seed);}
  fish(root,x*.66,z+.8,root,seed);
 }
 function milestone(root,id,x,z){
  const theme=themes[id/10-1],size=id===50?1.12:.9;
  const gate=new Group();root.add(gate);gate.position.set(x,0,z-.6);gate.scale.setScalar(size);
  for(const side of[-1,1]){
   art.mesh(gate,'disc',theme.sand,side*1.12,.05,0,.32,.15,.32);
   art.mesh(gate,'box',id===50?0xe5bc78:theme.rock,side*1.12,.87,0,.22,1.65,.25);
   art.mesh(gate,'box',0xf4d391,side*1.12,1.72,0,.4,.16,.4,'gold');
  }
  art.mesh(gate,'box',theme.trim,0,1.90,0,2.65,.23,.32,'gold');
  const star=art.mesh(gate,'star',0xffdf90,0,2.2,.07,.26,.26,.26,'gold');
  flag(gate,-1.12,2.45,0,theme.flower,root,id);lantern(gate,1.12,1.5,0,root,id);
  if(id===50){chest(root,x+2,z+.2,root,50);art.radial(root,0xffd57c,x,z,2,true,.35);}
  return star;
 }
 function beginChunk(root){chunks.set(root,{motion:[],islands:[],details:[],islandNodes:[]});}
 function finishChunk(root){const data=chunks.get(root);root.traverse(node=>{if(node.userData.mapDetail)data.details.push(node);if(node.userData.mapIsland)data.islandNodes.push(node);});for(const node of data.details)art.batch(node);for(const node of data.islandNodes)art.batch(node);art.batch(root);}
 let cachedIslands=[];
 function release(root){art.release(root);chunks.delete(root);cachedIslands=[];}
 function update(z,time,tier,reduced){
  horizon.position.z=z;const motionTime=reduced?0:time;
  cachedIslands=[];
  for(const[root,data]of chunks){
   cachedIslands.push(...data.islands);
   for(const node of data.details)node.visible=tier>0&&Math.abs(node.getWorldPosition(temp).z-z)<24;
   for(const node of data.islandNodes)node.visible=Math.abs(node.getWorldPosition(temp).z-z)<(tier===0?25:48);
   for(const entry of data.motion){const{node,kind,phase,base,rotation}=entry;const t=motionTime+phase,near=Math.abs(node.getWorldPosition(temp).z-z)<26;node.visible=kind==='spark'?tier>0&&near:true;if(!near)continue;
    if(kind==='palm'){node.rotation.z=reduced?0:Math.sin(t*.65)*.045;node.rotation.x=reduced?0:Math.cos(t*.45)*.025;}
    if(kind==='boat'){node.position.y=base.y+(reduced?0:Math.sin(t*.7)*.035);node.rotation.z=rotation.z+(reduced?0:Math.sin(t*.6)*.018);}
    if(kind==='flag')node.rotation.y=reduced?0:Math.sin(t*1.6)*.10;
    if(kind==='lantern')node.scale.copy(entry.scale).multiplyScalar(1+(reduced?0:Math.sin(t*.9)*.025));
    if(kind==='halo')node.scale.copy(entry.scale).multiplyScalar(.94+(reduced?0:Math.sin(t*.9)*.06));
    if(kind==='spark'){node.position.y=base.y+(reduced?0:((t*.18)%1)*.35);node.scale.copy(entry.scale).multiplyScalar(.65+(reduced?0:Math.sin(t*2)*.25));}
    if(kind==='crab'){node.position.x=base.x+(reduced?0:Math.sin(t*.4)*.17);node.rotation.y=Math.sin(t*.4)*.12;}
    if(kind==='mascot')node.position.y=base.y+(reduced?0:Math.sin(t)*.035);
    if(kind==='fish'){node.position.x=base.x+Math.sin(t*.25)*.45;node.position.z=base.z+Math.cos(t*.25)*.18;node.rotation.y=-t*.25;}
    if(kind==='butterfly'){node.position.y=base.y+Math.sin(t*1.5)*.12;node.position.x=base.x+Math.sin(t*.6)*.25;node.children.forEach(child=>{if(child.userData.wing)child.rotation.y=child.userData.wing*Math.sin(t*7)*.5;});}
   }
  }
  birds.children.forEach((bird,i)=>{bird.position.x=-9+i*6+(reduced?0:Math.sin(time*.08+i)*2);bird.children.forEach(wing=>{wing.rotation.z=wing.userData.wing*(1.05+(reduced?0:Math.sin(time*1.8+i)*.12));});});
  ocean.update(z,motionTime,cachedIslands,tier,reduced);
 }
 // Reused for LOD distance checks; no temporary vectors are allocated per actor/frame.
 const temp=parent.position.clone();
 return {beginChunk,decorate,milestone,finishChunk,release,update,
  dispose(){for(const root of chunks.keys())release(root);art.release(horizon);art.dispose();ocean.dispose();skyGeometry.dispose();skyMaterial.dispose();horizon.removeFromParent();}
 };
}
