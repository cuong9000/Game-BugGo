import {CanvasTexture,Color,Group,InstancedMesh,Mesh,MeshBasicMaterial,MeshStandardMaterial,Object3D,PlaneGeometry,SRGBColorSpace} from '../house/vendor.js';

// Only fabric, wood grain and distant scenery use painted textures. The stage
// has its own local coordinates and never adds objects to the simulation.
export function moonRoom({geometry,own}){
 const root=new Group();root.name='defender-cutaway-room';
 const swatches=new Map(),parts=new Map(),pose=new Object3D();
 let seed=867;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const solid=own(new MeshStandardMaterial({roughness:.8}));
 const lit=own(new MeshBasicMaterial({toneMapped:false}));
 function part(kind,color,x,y,z,w,h,d,rx=0,ry=0,rz=0,glow=false){
  const key=kind+(glow?'-lit':'');
  if(!parts.has(key))parts.set(key,{kind,material:glow?lit:solid,items:[]});
  if(!swatches.has(color))swatches.set(color,new Color(color));
  pose.position.set(x,y,z);pose.rotation.set(rx,ry,rz);pose.scale.set(w,h,d);pose.updateMatrix();
  parts.get(key).items.push([pose.matrix.clone(),swatches.get(color)]);
 }
 const slab=(...args)=>part('box',...args),oval=(...args)=>part('sphere',...args);
 const pad=(x,y,z,w,h,d,color,angle=0)=>part('round',color,x,y,z,w/1.2,d/1.2,h,-Math.PI/2,0,angle);
 const brass=0xda8a39,oak=0x854027,trim=0x40223b,teal=0x176372;
 const plane=own(new PlaneGeometry(1,1));
 function panel(name,x,y,z,w,h,flat,width,height,paint,unlit=false){
  let map=null;
  if(typeof document!=='undefined'){
   const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
   paint(canvas.getContext('2d'),width,height);
   map=own(new CanvasTexture(canvas));map.colorSpace=SRGBColorSpace;map.anisotropy=4;
  }
  const surface=own(unlit?new MeshBasicMaterial({map,toneMapped:false,fog:false}):new MeshStandardMaterial({map,roughness:.98}));
  const mesh=new Mesh(plane,surface);mesh.name=name;mesh.position.set(x,y,z);
  mesh.scale.set(w,h,1);mesh.rotation.x=flat?-Math.PI/2:0;mesh.receiveShadow=!unlit;root.add(mesh);
 }
 function star(ctx,x,y,r,color){
  ctx.beginPath();ctx.fillStyle=color;
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,s=i%2?r*.31:r;
   ctx.lineTo(x+Math.cos(a)*s,y+Math.sin(a)*s);
  }
  ctx.fill();
 }
 function gradient(ctx,w,h,colors){
  const g=ctx.createLinearGradient(0,0,0,h);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 }
 panel('midnight',0,-1.25,0,120,120,true,1536,1536,(ctx,w,h)=>{
  const g=ctx.createRadialGradient(768,760,50,768,760,430);
  g.addColorStop(0,'#11152c');g.addColorStop(.46,'#263764');g.addColorStop(1,'#090e27');
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  for(let i=0;i<1300;i++)star(ctx,360+rand()*816,360+rand()*816,rand()**4*3+.35,i%4?'#b2caff98':'#ffe4ab');
 },true);
 // Low stage with a brass inlay and planks laid across the play area.
 pad(0,-.51,0,25.3,.93,18.6,trim);pad(0,-.22,0,25.35,.08,18.65,brass);
 panel('parquet',0,-.025,0,24.8,18.1,true,1024,768,(ctx,w,h)=>{
  ctx.fillStyle='#50282c';ctx.fillRect(0,0,w,h);
  for(let j=0;j<16;j++)for(let i=-1;i<4;i++){
   const x=i*275+(j%3)*89,y=j*48;
   ctx.fillStyle=['#ab5d38','#a75936','#b6673e','#b86d43'][Math.floor(rand()*4)];ctx.fillRect(x,y,273,46);
   ctx.fillStyle='#ffd18c70';ctx.fillRect(x,y,273,2);
   for(let k=0;k<12;k++){
    ctx.fillStyle=k%2?'#ffce721c':'#41113722';ctx.fillRect(x+rand()*90,y+rand()*45,25+rand()*145,1);
   }
  }
  for(const x of [58,966]){
   const light=ctx.createRadialGradient(x,550,2,x,550,180);
   light.addColorStop(0,'#ffcf6f');light.addColorStop(1,'#ff9c4100');ctx.fillStyle=light;ctx.fillRect(0,0,w,h);
  }
 });
 panel('woven-moon-rug',0,.003,0,17.62,12.34,true,1280,896,(ctx,w,h)=>{
  const g=ctx.createRadialGradient(w/2,h/2,8,w/2,h/2,720);
  g.addColorStop(0,'#257e89');g.addColorStop(.77,'#146476');g.addColorStop(1,'#0d3756');
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  const border=(pad,r,width,color)=>{
   ctx.beginPath();ctx.roundRect(pad,pad,w-2*pad,h-2*pad,r);
   ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
  };
  border(4,0,9,'#301e35');border(13,0,8,'#efad4c');border(27,22,14,'#102e49');
  border(43,58,3,'#ffc35a');border(51,55,3,'#d09a4b');
  ctx.setLineDash([5,6]);border(22,18,2,'#ffdf91');border(58,53,2,'#aadfc68c');ctx.setLineDash([]);
  for(let i=0;i<14;i++)for(let j=0;j<9;j++)star(ctx,86+i*84+(j%2)*26,112+j*84,6,'#b7f3d92b');
  for(const x of [84,w-84])for(const y of [84,h-84]){
   ctx.save();ctx.translate(x,y);ctx.scale(x>w/2?-1:1,y>h/2?-1:1);
   star(ctx,0,0,24,'#fdd27a');star(ctx,0,0,12,'#0e5360');
   for(let k=0;k<2;k++){for(let i=1;i<=5;i++)star(ctx,i*32,-13,9-i,'#fee49caa');ctx.rotate(Math.PI/2);}
   ctx.restore();
  }
  ctx.save();ctx.translate(w/2,h/2);ctx.strokeStyle='#a5ded150';ctx.lineWidth=3;
  for(const r of [164,176]){ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();}
  for(let i=0;i<16;i++){ctx.rotate(Math.PI/8);star(ctx,0,170,10,'#bee9cf77');}
  ctx.globalAlpha=.10;star(ctx,0,0,146,'#d7ffd4');ctx.rotate(Math.PI/4);star(ctx,0,0,98,'#afecc8');ctx.restore();
  for(let i=0;i<15000;i++){ctx.fillStyle=i%2?'#e4eabd11':'#10234317';ctx.fillRect(rand()*w,rand()*h,4,1);}
 });
 // Recessed window with a distant moon, silhouetted rooftops and clouds.
 slab(0x233259,0,2.34,-9.1,25,4.9,.36);
 for(let i=-12;i<=12;i++)slab(0x364673,i,2.35,-8.9,.044,4.65,.042);
 for(const y of [.18,4.69]){
  slab(trim,0,y,-8.89,25.2,.32,.55);slab(brass,0,y+.07,-8.59,25.1,.067,.04);
 }
 panel('moon-window',0,2.61,-8.74,7.1,3.63,false,768,400,(ctx,w,h)=>{
  gradient(ctx,w,h,['#111850','#3155a6','#8ca6ee']);
  for(let i=0;i<140;i++)star(ctx,rand()*w,rand()*h,1+rand()**3*5,'#e7fbff');
  const glow=ctx.createRadialGradient(218,144,32,218,144,166);
  glow.addColorStop(0,'#ffed95');glow.addColorStop(1,'#fdd79100');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#fff7c3';ctx.beginPath();ctx.arc(218,144,66,0,Math.PI*2);ctx.fill();
  for(let i=0;i<23;i++){
   const x=i*36,y=270+rand()*95;ctx.fillStyle='#1b2752';ctx.fillRect(x,y,38,180);
   for(let j=0;j<5;j++){ctx.fillStyle=rand()>.5?'#ffe295':'#304380';ctx.fillRect(x+6,y+8+j*21,9,12);}
  }
 },true);
 for(const x of [-3.6,0,3.6])slab(oak,x,2.61,-8.66,.15,3.87,.18);
 for(const y of [.75,1.98,4.45])slab(oak,0,y,-8.64,7.38,.14,.2);
 pad(0,.65,-8.43,8,.23,.95,brass);
 for(const s of [-1,1]){
  // The curtains gather outside the playable area.
  for(let k=0;k<6;k++){
   const x=s*(2.93+k*.24);
   oval(k%2?0x9a194a:0xc12a52,x,3.53,-8.35,.3,1.65,.29,0,0,s*.29);
   oval(k%2?0x8f1747:0xb71d4b,x+s*.27,1.17,-8.35,.24,1.26,.26,0,0,-s*.28);
  }
  pad(s*3.83,2.03,-8.36,1.36,.22,.74,brass);
  for(let k=0;k<10;k++){
   const x=s*(4.56+.79*k),y=4.44-.84*Math.sin(k*Math.PI/9);
   slab(trim,x,y,-8.47,.87,.045,.043,0,0,-s*.35*Math.cos(k*Math.PI/9));
   oval(k%2?0xffd788:0xffa249,x,y-.15,-8.44,.105,.14,.105,0,0,0,true);
  }
  // Framed constellations on either side of the window.
  const cx=s*6.09;
  slab(brass,cx,2.18,-8.76,1.86,1.92,.15);
  slab(0x16283e,cx,2.18,-8.64,1.66,1.72,.13);
  for(let i=0;i<5;i++){
   const a=i*2.4;
   oval(0xffdc83,cx+.55*Math.cos(a),2.18+.55*Math.sin(a),-8.535,.064,.064,.035,0,0,0,true);
  }
  for(const angle of [0,Math.PI/2])oval(0xffc057,cx,2.18,-8.52,.106,.42,.052,0,0,angle,true);
  slab(oak,s*12.31,.13,0,.34,.44,18.4);
  slab(brass,s*12.3,.37,0,.16,.06,18.4);
 }
 function plant(x,z,scale){
  part('cylinder',0xd45c37,x,.39*scale,z,.45*scale,.8*scale,.45*scale);
  part('cylinder',brass,x,.74*scale,z,.51*scale,.14*scale,.51*scale);
  for(let k=0;k<13;k++){
   const a=k*2.4,r=(k%4)*.16+.21;
   oval([0x2b9855,0x78b945,0x11715a][k%3],x+Math.cos(a)*r*scale,(1.06+.4*(1-r)+.08*(k%3))*scale,z+Math.sin(a)*r*scale,.21*scale,(.55+rand()*.33)*scale,.23*scale,Math.sin(a)*r*1.4,0,-Math.cos(a)*r*1.4);
  }
 }
 for(const s of [-1,1]){
  plant(s*10.96,7.56,1.19);plant(s*7.38,-7.65,1.01);
  // Low bedside tables and warm shaded lamps.
  const x=s*10.56,z=3.73;
  part('cylinder',oak,x,.5,z,.83,1,.83);part('cylinder',brass,x,1,z,.98,.16,.98);
  part('cylinder',trim,x,1.15,z,.43,.13,.43);part('cylinder',brass,x,1.67,z,.085,1.04,.085);
  part('cylinder',0xffbe5a,x,2.25,z,.65,.76,.65,0,0,0,true);
  for(const y of [1.86,2.62])part('cylinder',brass,x,y,z,.68,.09,.68);
  oval(0xffe59a,x,2.67,z,.15,.16,.15,0,0,0,true);
 }
 // Upholstered daybed, quilt, pillows and shelf.
 pad(-10.49,.49,-2.4,2.76,1,6.65,trim);
 pad(-10.5,1.07,-2.4,2.65,.42,6.44,0xeac49c);
 pad(-10.52,1.31,-1.6,2.72,.24,4.38,0x425895);
 for(const z of [-3.46,-3.23,.14])pad(-10.52,1.45,z,2.73,.05,.11,0xcfb478);
 for(const z of [-5.7,.9])pad(-10.55,1,z,2.9,z<0?2.7:1.28,.26,oak);
 for(const s of [-1,1])pad(-10.54+s*.64,1.45,-4.74,1.23,.48,1.11,0xffd6ae,s*.12);
 pad(-10.22,1.65,-3.98,.84,.45,.73,0xe36148,.26);
 const shelf=10.58;
 for(const x of [-1.33,1.33])slab(oak,shelf+x,1.76,-4.1,.22,3.57,1.59);
 for(let j=0;j<4;j++){
  const y=.15+j*1.13;
  slab(oak,shelf,y,-4.1,2.96,.15,1.65);slab(brass,shelf,y,-3.26,2.98,.063,.04);
  if(j<3)for(let k=0;k<7;k++){
   const x=shelf-1+k*.325,h=.53+.39*rand();
   slab([teal,0xb53842,0xdf942c,0x35539a][(k+j)%4],x,y+.08+h/2,-3.97,.295,h,.87);
   slab(brass,x,y+.27,-3.52,.29,.056,.03);
  }
 }
 plant(-10.62,-7.45,1.4);
 // Moulded brass clock above the books.
 const clockX=10.52;
 for(const [r,c,z] of [[.61,brass,-4.1],[.51,0xfbe9b0,-3.92]]){
  part('cylinder',c,clockX,4.23,z,r,.25,r,Math.PI/2);
 }
 for(const side of [-1,1]){
  oval(0xd53836,clockX+side*.45,4.7,-4.1,.28,.18,.21,0,0,-side*.68);
  slab(trim,clockX+side*.24,3.68,-4.1,.09,.29,.11,0,0,side*.38);
 }
 slab(trim,clockX,4.39,-3.77,.067,.33,.04);
 slab(trim,clockX+.12,4.18,-3.77,.295,.067,.04,0,0,-.42);
 // Batch by shape, using per-instance colors instead of a material per prop.
 for(const {kind,material,items} of parts.values()){
  const batch=own(new InstancedMesh(geometry.get(kind),material,items.length));
  items.forEach(([matrix,color],i)=>{batch.setMatrixAt(i,matrix);batch.setColorAt(i,color);});
  batch.castShadow=batch.receiveShadow=material===solid;batch.name='furniture-batch';root.add(batch);
 }
 return root;
}
