import {Group} from '../house/vendor.js';

/** Chapter-two scenery. Gameplay geometry, input and its central plane are untouched. */
export function buildForestScenery(art){
 const root=new Group();root.name='spider-mushroom-forest';
 root.userData={chapter:2,scenery:true,puzzleClearance:{minX:-3.6,maxX:3.6,minY:.6,maxY:7.2}};
 const mesh=(type,color,x,y,z,sx,sy=sx,sz=sx,kind='standard')=>art.mesh(root,type,color,x,y,z,sx,sy,sz,kind);
 const moss=0x8aa9a0,fern=0x759c90,bark=0x98919f,stem=0xd4c9c1;
 const cap=0xad91b3,capAlt=0xc0a1b7,spots=0xe7dfd0;

 // Cool lavender air distinguishes the forest from the warm green garden.
 mesh('box',0xc8c9dc,0,3.7,-4,100,100,.12,'basic');
 mesh('box',0xd1d0dc,0,3.5,-3.1,12.5,8.2,.16);
 for(const [x,y,sx,sy] of [[-4.3,2.0,2.9,4.4],[4.5,2.3,2.6,4.7],[-2.6,.2,3.8,1.1],[2.8,.05,3.9,1.1]]){
  mesh('round',0xb3c0c3,x,y,-2.8,sx,sy,.14);
 }
 mesh('box',moss,0,-.15,-.1,12,.30,3.2);
 mesh('box',0xa8beb0,0,-.31,1.10,12.05,.20,.80);
 mesh('box',0xb6a4b6,0,-.49,.05,11.8,.24,3.0);

 function mushroom(x,y,z,size,color){
  mesh('stem',stem,x,y+size*.46,z,size*.13,size*.92,size*.13);
  mesh('round',color,x,y+size,z,size*.64,size*.30,size*.43);
  mesh('round',0xd7c8d1,x,y+size*.87,z-.01,size*.56,size*.10,size*.36);
  for(let i=0;i<3;i++)mesh('round',spots,x+(i-1)*size*.24,y+size*(1.18-Math.abs(i-1)*.025),z+size*.22,size*.07,size*.035,size*.04);
 }
 for(const side of [-1,1]){
  const x=side*5.1;
  const trunk=mesh('stem',bark,x,3.05,-1.65,.20,6.1,.20);trunk.rotation.z=-side*.045;
  for(let i=0;i<3;i++){
   const branch=mesh('stem',bark,x-side*.35,5.0+i*.52,-1.72,.06,1.25,.06);branch.rotation.z=side*1.03;
   const leaf=mesh('leaf',i%2?0x91aaa5:0xa0b7ad,x-side*.72,4.85+i*.52,-1.48,.46,.55,.24);leaf.rotation.z=-side*.80;
  }
  // Tall mushroom silhouettes and smaller caps form side framing, never a central curtain.
  mushroom(side*4.6,.42,-2.00,2.2,cap);
  mushroom(side*5.15,2.6,-1.72,2.1,capAlt);
  mushroom(side*4.35,.12,-1.06,.68,capAlt);
  mushroom(side*5.25,.08,-.95,.45,cap);
  for(let tier=0;tier<3;tier++){
   for(const tilt of [-.55,0,.55]){
    const leaf=mesh('leaf',tier%2?fern:0x8fac9b,side*(4.25+tier*.22),.18+tier*.09,-.96,.22,.46,.14);
    leaf.rotation.z=side*(tilt+.35);
   }
  }
 }
 // Sparse stationary spores have no dynamic light or animation ownership.
 for(const [i,x] of [-4.1,-4.65,-3.9,-4.8,4.05,4.7,3.9,4.8].entries()){
  mesh('round',i%2?0xe4e4bd:0xdce3d6,x,1.6+(i%4)*1.34,-1.5,.025,.036,.025,'basic');
 }
 for(let i=0;i<13;i++){
  const x=(i-6)*.82;
  mesh('rock',i%2?0xb3b5bc:0xc4c1c5,x,.035,-.35+(i%3)*.22,.13+(i%3)*.035,.085,.12);
  if(i%3===0){const leaf=mesh('leaf',fern,x+.15,.06,-.2,.16,.17,.13);leaf.rotation.z=.8;}
 }
 art.batch(root);return root;
}
