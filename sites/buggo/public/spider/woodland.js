import {CanvasTexture,Color,Group,InstancedMesh,Mesh,MeshBasicMaterial,MeshStandardMaterial,Object3D,PlaneGeometry,SRGBColorSpace,DoubleSide} from '../house/vendor.js';

// Each chapter has its own sky, horizon, distant foliage, edge foliage and flowers.
const palettes=[
 ['#57bfd6','#fff5b7','#78bd78','#157465','#074139','#f97765'],
 ['#5861aa','#ffd6ce','#6975a9','#353971','#142846','#ff91c1'],
 ['#755057','#ffd494','#b06036','#743b27','#3d2527','#ed993c'],
 ['#241c58','#a4e9ff','#486cb4','#313377','#15193c','#72fbff'],
 ['#60b7db','#ffe899','#97be67','#367c62','#164751','#fa5776']
];

// Paint only the out-of-focus distant landscape. All close details have depth.
function horizon(palette,chapter,random){
 const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=768;
 const ctx=canvas.getContext('2d');
 const [sky,sun,hill,leaf,deep]=palette;
 const gradient=ctx.createLinearGradient(0,90,0,700);
 for(const [t,c] of [[0,deep],[.19,sky],[.48,sun],[.65,hill],[.89,leaf],[1,deep]])gradient.addColorStop(t,c);
 ctx.fillStyle=gradient;ctx.fillRect(0,0,1536,768);
 function oval(x,y,w,h,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill();
 }
 ctx.save();ctx.filter='blur(5px)';
 if(chapter===3){
  for(let i=0;i<32;i++){
   const x=i*50;
   ctx.fillStyle=i%2?'#864c3450':'#682a204a';ctx.fillRect(x,0,46,768);
   if(i%4===0){ctx.fillStyle='#502a2895';ctx.fillRect(x,40,15,616);}
  }
  for(const x of [455,915]){
   ctx.fillStyle='#64342b';ctx.fillRect(x-14,198,169,211);
   for(let i=0;i<4;i++){ctx.fillStyle=i<2?'#f7c572':'#ffe1a3';ctx.fillRect(x+74*(i%2),211+96*Math.floor(i/2),66,87);}
  }
 }else{
  for(let layer=0;layer<3;layer++){
   const c=[hill,leaf,deep][layer];
   ctx.globalAlpha=.45+layer*.13;
   for(let x=-20;x<1600;x+=24){
    const y=505+35*layer+Math.sin(x*.017+layer)*29-111*Math.min(1,Math.abs(x-768)/400)-random()*28;
    oval(x,y,60,random()*55+45,c);ctx.fillRect(x,y,45,480);
   }
  }
  for(let i=0;i<40;i++){
   const x=random()*1536;
   if(Math.abs(x-768)<155)continue;
   ctx.fillStyle=leaf;ctx.globalAlpha=.22;ctx.fillRect(x,60,10+random()*38,460);
  }
  ctx.globalAlpha=.8;
  for(let i=0;i<300;i++){
   const x=random()*1536,y=130+100*Math.min(1,Math.abs(x-768)/500)+random()*52;
   oval(x,y-60,random()*78+24,random()*70+28,i%3?leaf:deep);
  }
 }
 ctx.restore();
 const glow=ctx.createRadialGradient(629,256,0,629,256,267);
 glow.addColorStop(0,sun);glow.addColorStop(1,sun+'00');ctx.fillStyle=glow;ctx.fillRect(300,0,700,650);
 for(let i=0;i<75;i++){
  const x=410+random()*720,w=2+random()**3*47;
  ctx.fillStyle=sun+'0b';ctx.beginPath();ctx.moveTo(x,166);ctx.lineTo(x+w,166);ctx.lineTo(x+217+w*2,605);ctx.lineTo(x+217,605);ctx.fill();
 }
 for(let i=0;i<225;i++){
  const r=1+random()**3*16;oval(100+random()*1350,120+random()*474,r,r,sun+'32');
 }
 const vignette=ctx.createRadialGradient(768,350,64,768,350,537);
 vignette.addColorStop(0,deep+'15');vignette.addColorStop(.63,deep+'43');vignette.addColorStop(1,deep+'ee');
 ctx.fillStyle=vignette;ctx.fillRect(0,0,1536,768);
 const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;
 return texture;
}

// Keep the chapter assets shared with the editor. Replace their flat backdrops
// before instancing so that the dimensional props remain in front of the sky.
export function buildForeground(build,art,chapter){
 return build({...art,mesh(parent,kind,color,x,y,z,w,h,d,material){
  const node=art.mesh(parent,kind,color,x,y,z,w,h,d,material);
  const wall=kind==='box'&&w>=11&&h>=8;
  const hill=chapter<=2&&kind==='round'&&w>2&&d<.2;
  if(z<-1&&(wall||hill))node.removeFromParent();
  return node;
 }});
}

export function createWoodland(art,chapter){
 const group=new Group(),palette=palettes[chapter-1];
 let seed=chapter*3571;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const [,light,moss,fern,deep,petal]=palette;
 const map=horizon(palette,chapter,random);
 const sky=new Mesh(new PlaneGeometry(44,22),new MeshBasicMaterial({map,toneMapped:false,fog:false}));
 sky.position.set(0,3.7,-5);group.add(sky);
 const paint=new MeshStandardMaterial({side:DoubleSide,roughness:.72});
 const buckets=new Map(),dummy=new Object3D();
 function part(kind,color,x,y,z,sx,sy,sz,angle=0,tilt=0){
  let bucket=buckets.get(kind);if(!bucket){bucket=[];buckets.set(kind,bucket);}
  dummy.position.set(x,y,z);dummy.rotation.set(tilt,0,angle);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();
  bucket.push([dummy.matrix.clone(),new Color(color)]);
 }
 const garden=chapter===1||chapter===5,crystal=chapter===4,wood=chapter===3;
 const leaves=garden?['#3e993e','#6dcc45','#c1e759','#0b744f','#219960']:[moss,fern,deep,fern,moss];
 function cluster(x,y,z,r,count){
  for(let i=0;i<count;i++){
   const a=i/count*6.28+random()*.36,size=r*(.42+random()*.66);
   part('leaf',leaves[Math.floor(random()*leaves.length)],x,y,z+random()*.25,size*.99,size*.91,size*.6,a,random()*.6-.3);
  }
 }
 function bloom(x,y,z,size,color){
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3;
   part('rock',color,x+Math.cos(a)*size*.52,y+Math.sin(a)*size*.52,z,size*.55,size*.34,size*.27,a);
  }
  part('rock',0xffbc1c,x,y,z+size*.26,size*.42,size*.41,size*.31);
 }
 for(const s of [-1,1]){
  if(wood){
   // Timber uprights and cross braces frame the warehouse shelves.
   for(let i=0;i<9;i++){
    const x=s*(6.4+i*.96);
    part('box',i%2?deep:fern,x,3.5,-2.2,.95,14,.54);
    for(const h of [1.2,4.7,7.3]){
     part('box','#975539',x,h,-1.88,.96,.22,.18);
     part('rock','#e0ac60',x,h,-1.75,.046,.046,.04);
    }
   }
   part('box',fern,s*5.94,3.8,-.74,.44,13,.46);
   part('box','#bb7039',s*5.79,3.8,-.49,.10,13,.07);
   part('box',fern,s*5.0,7.15,-.86,.4,3.2,.35,-s*.88);
   part('box',deep,s*6,8.34,-.62,12.1,.72,.49);
   part('box','#b16b39',s*6,8.12,-.32,12.1,.13,.15);
   part('box',fern,s*6,-.54,1.49,12.08,.37,.42);
   part('box',deep,s*6,-2.7,1.42,12.08,4,.42);
   continue;
  }
  // A continuous foreground extends beyond the widest camera framing.
  for(let i=0;i<49;i++){
   const x=s*(i*.27+random()*.16),y=-.74-Math.cos(i*.16)*.14,z=1.69+random()*.20;
   part('rock',i%2?fern:deep,x,y-1.64,z,.86,2.08,.4);
   if(!crystal&&i%2===0)cluster(x,y-.55,z+.42,.83,6);
   cluster(x,y+.17,z+.25,.34+random()*.43,5);
   if(i%4===0&&!crystal)bloom(x,y+.44,z+.51,.14+random()*.18,i%8?petal:'#fff4b8');
   if(crystal)part('cone',i%3?fern:'#5bc6dd',x,y+.04,z,.34,.7+random()*.81,.22,s*.3);
  }
  for(let i=0;i<43;i++){
   const x=s*(4+random()*8.7),y=7.1+random()*2.3,z=-1.55+random()*.6;
   part('rock',i%2?deep:fern,x,y+.28,z,1.25,.95,.53);
    if(!crystal)cluster(x,y,z+.32,.89,6);
    else part('cone',i%3?fern:moss,x,y-.4,z,.51,random()*2.1+1.1,.32,Math.PI);
  }
  for(let i=0;i<37;i++){
   const x=s*(5.78+random()*6.4),y=random()*7.3;
   part('rock',i%3?deep:fern,x,y,-2,1.05,1.2,.56);
   if(!crystal)cluster(x,y,-1.1,.94,7);
  }
  for(let i=0;i<19;i++){
   const x=s*(i*.6+.23),y=8.45+Math.cos(i*.9)*.3+random()*.51;
   if(crystal)part('rock',deep,x,y,-.9,.85,.67,.45);
   else cluster(x,y,-.93,.74,10);
  }
  if(!crystal)for(let i=0;i<12;i++){
   const x=s*(3.64+random()*4),y=random()*1.35;
   cluster(x,y,-.3,.8,11);
   bloom(x+.09,y+.26,.08,.22+random()*.24,i%3?petal:'#fff4cc');
  }
  // Hanging leafy stems around the top, outside the playable web.
  if(!crystal)for(const offset of [3.85,4.61,6.03,7.08]){
   const x=s*offset,y=6.13-random()*1.29;
   part('stem',fern,x,(y+8.2)/2,-.65,.024,8.2-y,.024);
   for(let j=0;j<11;j++)part('leaf',leaves[j%5],x,y+j*.23,-.59,.36,.3,.31,(j%2?1:-1)*2.25);
   bloom(x,y,-.55,.19,petal);
  }
 }
 for(const [kind,items] of buckets){
  const batch=new InstancedMesh(art.shapes[kind],paint,items.length);
  items.forEach(([matrix,color],i)=>{batch.setMatrixAt(i,matrix);batch.setColorAt(i,color);});
  group.add(batch);
 }
 const fireflyMaterial=new MeshBasicMaterial({color:light,transparent:true,opacity:.68,depthWrite:false});
 const count=40,flies=new InstancedMesh(art.shapes.rock,fireflyMaterial,count);flies.frustumCulled=false;group.add(flies);
 const spots=Array.from({length:count},()=>[random()*16-8,random()*9-.55,random()*.026+.012]);
 function animate(time,reduced,span,aspect){
  // Preserve the horizon on ultrawide and tall phone displays.
  sky.scale.setScalar(Math.max(1,(span+4)/22,(span+4)*aspect/44));
  const t=reduced?0:time;
  for(let i=0;i<count;i++){
   const [x,y,r]=spots[i];
   dummy.position.set(x+.16*Math.sin(t*.55+i),y+.29*Math.cos(t*.41+i),-.58);
   dummy.scale.setScalar(r*(1+.48*Math.sin(t*2+i)));dummy.updateMatrix();flies.setMatrixAt(i,dummy.matrix);
  }
  flies.instanceMatrix.needsUpdate=true;
 }
 return {group,animate,dispose(){
  art.release(group);group.removeFromParent();map.dispose();sky.material.dispose();sky.geometry.dispose();
  paint.dispose();fireflyMaterial.dispose();
 }};
}
