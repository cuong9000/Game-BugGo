import {Group} from '../house/vendor.js';

/** Chapter-one scenery only: the central puzzle plane stays open and owns no colliders. */
export function buildGardenScenery(art){
 const root=new Group();root.name='spider-green-garden';
 root.userData={chapter:1,scenery:true,puzzleClearance:{minX:-3.6,maxX:3.6,minY:.6,maxY:7.2}};
 const mesh=(type,color,x,y,z,sx,sy=sx,sz=sx,kind='standard')=>art.mesh(root,type,color,x,y,z,sx,sy,sz,kind);

 // Matte distant layers make the colourful prey, stars and silk easier to read.
 mesh('box',0xcbe7db,0,3.7,-4,100,100,.12,'basic');
 mesh('box',0xe1eccd,0,3.5,-2.65,12,8,.16);
 for(const [x,y,sx,sy,color] of [[-4.2,1.4,4.6,2.5,0xc6d9ad],[3.7,1.2,4.8,2.3,0xd1dfb5],[-2.2,.5,5.3,1.5,0xbcd4a0],[4.5,.3,3.5,1.4,0xc3d4a3]]){
  mesh('round',color,x,y,-2.25,sx,sy,.18);
 }
 // A low scalloped fence and soft lawn ground the scene without filling the puzzle.
 mesh('box',0x9fbf82,0,-.13,-.1,12,.28,3.2);
 mesh('box',0xb7ce97,0,-.29,1.13,12.1,.22,.8);
 mesh('box',0xc9ad83,0,-.48,.1,11.85,.25,3.0);
 mesh('box',0xd5bc91,0,.48,-1.15,11.2,.085,.12);
 for(let i=0;i<17;i++){
  const x=(i-8)*.65;
  mesh('box',i%2?0xdac9a5:0xe2d2b1,x,.40,-1.35,.34,.92,.10);
  mesh('round',i%2?0xdac9a5:0xe2d2b1,x,.85,-1.35,.17,.12,.055);
 }

 // Side framing sits behind the actor plane, with generous space around silk gestures.
 for(const side of [-1,1]){
  const x=side*4.9;
  const trunk=mesh('stem',0xb99a70,x,3.0,-1.35,.15,5.8,.15);trunk.rotation.z=-side*.06;
  for(let i=0;i<4;i++){
   const branch=mesh('stem',0xb9a17a,x-side*.30,4.9+i*.48,-1.38,.055,1.1,.055);branch.rotation.z=side*1.05;
   const leaf=mesh('leaf',i%2?0x91b77d:0xa5c18a,x-side*.65,4.8+i*.48,-1.2,.40,.48,.30);leaf.rotation.z=-side*.70;
  }
  for(const [dx,y,scale,color] of [[-.20,.48,.55,0x8fb078],[.30,.32,.62,0xa0bc83],[-.50,.22,.36,0xb4c998]]){
   mesh('round',color,x+side*dx,y,-.95,scale,scale*.8,.32);
  }
  // A few broad canopy shapes frame the upper edge, never a hanging curtain.
  for(let i=0;i<3;i++)mesh('round',i%2?0xb0c992:0x9fbe86,side*(4.3+i*.36),7.15+i*.18,-1.65,.62,.46,.24);
 }

 function flower(x,y,z,color,scale=1){
  const stem=mesh('stem',0x91a96f,x,y-.12*scale,z,.012*scale,.28*scale,.012*scale);stem.rotation.z=-.08;
  for(let i=0;i<5;i++){
   const a=i*Math.PI*2/5;
   mesh('round',color,x+Math.cos(a)*.075*scale,y+Math.sin(a)*.075*scale,z,.065*scale,.055*scale,.025*scale);
  }
  mesh('round',0xe7c982,x,y,z+.03,.035*scale,.035*scale,.02*scale);
 }
 // Sparse small flowers and pebbles below gameplay; no animated or emissive clutter.
 for(const [x,y,z,color,size] of [[-4.2,.63,-.75,0xf0d2c7,1],[4.1,.66,-.75,0xf3e2b4,1.05],[-5.25,.37,-.7,0xdac8db,.8],[5.25,.39,-.7,0xe9c8ca,.85]])flower(x,y,z,color,size);
 for(let i=0;i<12;i++){
  const x=(i-5.5)*.88;
  mesh('rock',i%2?0xc4c5a0:0xd6ceae,x,.045,-.35+(i%3)*.23,.14+(i%3)*.035,.09,.13);
  if(i%3===0){const leaf=mesh('leaf',0xa5be83,x+.18,.06,-.18,.16,.18,.16);leaf.rotation.z=.7;}
 }
 art.batch(root);return root;
}
