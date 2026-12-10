import {Group} from '../house/vendor.js';

/** A quiet, faceted chapter-four grotto; decorative silk never joins the puzzle. */
export function buildCaveScenery(art){
 const root=new Group();root.name='spider-crystal-cave';
 root.userData={chapter:4,scenery:true,puzzleClearance:{minX:-3.6,maxX:3.6,minY:.6,maxY:7.2,minZ:-.7,maxZ:2}};
 const mesh=(type,color,x,y,z,sx,sy=sx,sz=sx,kind='standard')=>art.mesh(root,type,color,x,y,z,sx,sy,sz,kind);
 const slate=0x9298af,lavender=0xaaa5bb,pale=0xc3bbcf,teal=0x8cb9b6,crystal=0xb1d3d0,web=0xc7c9d8;
 // Layered recessed stone leaves an even, light middle for the actors and playable silk.
 mesh('box',0xc1bfd0,0,3.7,-4.6,100,100,.12,'basic');
 mesh('box',0xb8b5c9,0,3.6,-3.8,12.6,8.4,.18);
 mesh('rock',0xb0aec3,-4.25,3.65,-3.34,2.1,4.5,.33);
 mesh('rock',0xaaaec2,4.3,3.6,-3.3,2.15,4.55,.36);
 mesh('box',slate,0,-.15,-.1,12,.3,3.2);
 mesh('box',0xaaa8bc,0,-.34,1.05,12,.16,.9);
 mesh('box',0x888fa7,0,-.49,-.1,11.9,.2,3.1);
 // Overlapping low-poly boulders form a broad arch, with depth rather than a flat mural.
 for(const side of [-1,1]){
  for(let i=0;i<7;i++){
   const x=side*(5.15+(i%2)*.16),y=.42+i*1.08;
   const stone=mesh('rock',i%2?lavender:slate,x,y,-2.57,.86+(i%3)*.11,.76,.57);
   stone.rotation.z=side*(.10+(i%3)*.13);stone.rotation.y=i*.37;
   const facet=mesh('rock',i%2?pale:0xa2a9bd,x-side*.28,y+.13,-2.13,.40,.39,.18);
   facet.rotation.z=side*.42;
  }
  // Short stalactites are tucked into the side arch, behind the actor volume.
  for(let i=0;i<3;i++){
   const stalactite=mesh('cone',i%2?lavender:slate,side*(4.0+i*.55),7.38-i*.07,-2.69,.24,.72+(i%2)*.23,.28);
   stalactite.rotation.z=Math.PI+side*.11;
  }
 }
 for(let i=0;i<7;i++){
  const stone=mesh('rock',i%2?lavender:slate,(i-3)*1.55,8.08+(i%2)*.11,-2.92,1.02,.60,.49);
  stone.rotation.z=(i-3)*.055;
 }
 function crystalShard(x,y,z,size,tilt,color){
  // Cached ten-sided stems and conical caps read as chunky mineral prisms, without glow.
  const group=new Group();group.position.set(x,y,z);group.rotation.z=tilt;root.add(group);
  art.mesh(group,'stem',color,0,size*.36,0,size*.14,size*.72,size*.14);
  art.mesh(group,'cone',color,0,size*.89,0,size*.14,size*.34,size*.14);
  art.mesh(group,'stem',0xd0e0db,0,size*.24,size*.012,size*.145,size*.055,size*.145);
 }
 for(const side of [-1,1]){
  mesh('rock',slate,side*4.65,.15,-1.96,.92,.30,.57);
  crystalShard(side*4.7,.25,-2.02,1.55,-side*.15,teal);
  crystalShard(side*4.23,.19,-1.94,.96,side*.32,crystal);
  crystalShard(side*5.17,.20,-1.85,.82,-side*.42,0x9aaecb);
  // One elevated mineral pocket enriches the side wall without competing with targets.
  mesh('rock',lavender,side*4.95,4.27,-2.15,.53,.23,.30);
  crystalShard(side*4.96,4.35,-2.20,.61,-side*.23,teal);
  crystalShard(side*4.63,4.33,-2.19,.39,side*.26,crystal);
 }
 function silk(x1,y1,x2,y2,z,r){
  const strand=mesh('stem',web,(x1+x2)/2,(y1+y2)/2,z,r,Math.hypot(x2-x1,y2-y1),r);
  strand.rotation.z=-Math.atan2(x2-x1,y2-y1);
 }
 // Dusty, short corner fans remain remote from the bright white playable web.
 for(const side of [-1,1]){
  const x=side*5.35,y=7.25,z=-1.91;
  for(let i=0;i<=4;i++){
   const angle=i*Math.PI/8;
   silk(x,y,x-side*Math.cos(angle)*.92,y-Math.sin(angle)*.92,z,.009);
  }
  for(const radius of [.32,.60,.88])for(let i=0;i<4;i++){
   const a=i*Math.PI/8,b=(i+1)*Math.PI/8;
   silk(x-side*Math.cos(a)*radius,y-Math.sin(a)*radius,x-side*Math.cos(b)*radius,y-Math.sin(b)*radius,z,.007);
  }
 }
 // Low stepping stones sit below the puzzle, with no colliders or animation ownership.
 for(let i=0;i<17;i++){
  const rock=mesh('rock',i%3?lavender:pale,(i-8)*.65,.045,-.55+(i%3)*.34,.20+(i%3)*.05,.10,.18);
  rock.rotation.y=i*.63;
 }
 art.batch(root);
 // The mineral transform groups are empty after batching; keep the scene graph bounded too.
 for(const child of [...root.children])if(child.isGroup&&!child.children.length)root.remove(child);
 return root;
}
