import {Group} from '../house/vendor.js';

/** Static chapter-three framing; all machinery here is scenery, never a puzzle signal. */
export function buildWarehouseScenery(art){
 const root=new Group();root.name='spider-abandoned-warehouse';
 root.userData={chapter:3,scenery:true,puzzleClearance:{minX:-3.6,maxX:3.6,minY:.6,maxY:7.2,minZ:-.7,maxZ:2}};
 const mesh=(type,color,x,y,z,sx,sy=sx,sz=sx,kind='standard')=>art.mesh(root,type,color,x,y,z,sx,sy,sz,kind);
 const wood=0xb39a7f,edge=0xc6ad8e,teal=0x90a8a4,iron=0x899692,dust=0xd7cab6,web=0xd9d4c7;
 // Quiet plaster and recessed boards keep the action legible against warm, dusty air.
 mesh('box',0xd9d1bd,0,3.7,-4,100,100,.12,'basic');
 mesh('box',0xd4c9b4,0,3.5,-3.15,12.5,8.2,.16);
 mesh('box',0xbca991,0,-.15,-.1,12,.3,3.2);
 mesh('box',0xcbb89b,0,-.33,1.1,12,.18,.8);
 mesh('box',wood,0,-.49,0,11.9,.22,3);
 for(let i=0;i<12;i++)mesh('box',i%2?0xc5b398:0xcebea5,(i-5.5)*.98,.018,-.1,.95,.035,3);
 // Structural beams stay behind the puzzle and frame the edges, without a centre crossbar.
 for(const side of [-1,1]){
  mesh('box',wood,side*5.55,3.6,-2.74,.24,7.6,.3);
  mesh('box',edge,side*4.75,7.55,-2.72,1.8,.23,.3);
  for(let i=0;i<4;i++)mesh('box',0xc4b59e,side*4.92,1.1+i*1.7,-2.91,1.05,.035,.06);
 }
 function segment(color,x1,y1,x2,y2,z,r=.012){
  const node=mesh('stem',color,(x1+x2)/2,(y1+y2)/2,z,r,Math.hypot(x2-x1,y2-y1),r);
  node.rotation.z=-Math.atan2(x2-x1,y2-y1);return node;
 }
 function crate(x,y,z,w,h,tint=wood){
  mesh('box',tint,x,y+h/2,z,w,h,.48);
  for(const dy of [.08,h-.08])mesh('box',edge,x,y+dy,z+.26,w+.035,.10,.07);
  for(const dx of [-w*.39,w*.39])mesh('box',edge,x+dx,y+h/2,z+.26,.075,h,.07);
  for(const dy of [.32,.58])if(dy<h-.1)mesh('box',0xa9947d,x,y+dy,z+.25,w*.75,.018,.035);
  const brace=mesh('box',edge,x,y+h/2,z+.31,w*.84,.065,.05);brace.rotation.z=.52;
 }
 for(const side of [-1,1]){
  const x=side*4.88;
  // Shallow teal shelving, irregular stored boxes and worn wood replace lush garden foliage.
  for(const dx of [-.69,.69])mesh('box',iron,x+dx,2.85,-1.91,.075,5.7,.13);
  for(let i=0;i<4;i++){
   const y=.5+i*1.5;
   mesh('box',teal,x,y,-1.9,1.6,.14,.73);
   mesh('box',iron,x,y-.10,-1.52,1.6,.10,.065);
   if(i<3)crate(x+side*(i%2?.15:-.15),y+.09,-1.9,i%2?.67:.87,i%2?.67:.84,i%2?0xa9b5a7:wood);
  }
  crate(side*4.52,.04,-.90,.75,.66);
  crate(side*5.35,.04,-.97,.62,.9,0xa9b5a7);
  // Small stationary cog silhouettes use a filled hub and sparse worn teeth: no moving hazard cues.
  const gx=side*4.65,gy=1.55,gz=-1.29;
  const hub=mesh('disc',iron,gx,gy,gz,.27,.065,.27);hub.rotation.x=Math.PI/2;
  const inset=mesh('disc',teal,gx,gy,gz+.045,.115,.07,.115);inset.rotation.x=Math.PI/2;
  for(let i=0;i<8;i++){
   const angle=i*Math.PI/4;
   const tooth=mesh('box',iron,gx+Math.cos(angle)*.29,gy+Math.sin(angle)*.29,gz,.13,.12,.07);tooth.rotation.z=angle;
  }
  // Corner cobweb fans are deliberately remote from the white playable silk.
  const cx=side*5.48,cy=7.1,z=-2.20;
  for(const angle of [0,.39,.79,1.18,1.57]){
   segment(web,cx,cy,cx-side*Math.cos(angle)*.94,cy-Math.sin(angle)*.94,z,.008);
  }
  for(const radius of [.34,.64,.92])for(let i=0;i<4;i++){
   const a=i*Math.PI/8,b=(i+1)*Math.PI/8;
   segment(web,cx-side*Math.cos(a)*radius,cy-Math.sin(a)*radius,cx-side*Math.cos(b)*radius,cy-Math.sin(b)*radius,z,.007);
  }
  // Fallen splinters are below the actor plane; they cannot become apparent barriers.
  for(let i=0;i<3;i++){
   const board=mesh('box',i%2?dust:wood,side*(4.1+i*.36),.10+i*.035,-.40,.46,.055,.14);board.rotation.y=side*(.2+i*.24);
  }
 }
 art.batch(root);return root;
}
