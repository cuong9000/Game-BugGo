import {
 CanvasTexture, SRGBColorSpace, PlaneGeometry, CylinderGeometry, Mesh, MeshBasicMaterial,
 MeshStandardMaterial, Group, DirectionalLight, Vector3, TubeGeometry, CatmullRomCurve3
} from '../house/vendor.js';
import {TRACK_LENGTH,trackPosition,RACE_CONFIG} from './combat-racing.js';

// Bake the paint and tyre wear once. The ribbon spans twelve repeats per lap.
function paint(width,height,draw){
 const c=document.createElement('canvas');c.width=width;c.height=height;
 draw(c.getContext('2d'));
 const texture=new CanvasTexture(c);texture.colorSpace=SRGBColorSpace;
 return texture;
}
function randomSequence(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
export function circuitSurface(owned){
 const road=paint(1024,1024,c=>{
  const random=randomSequence(37);
  const gradient=c.createLinearGradient(0,0,1024,0);
  for(const [u,color] of [[0,'#142439'],[.09,'#344360'],[.28,'#232a43'],[.51,'#384563'],[.76,'#252a43'],[.93,'#454062'],[1,'#16182b']])gradient.addColorStop(u,color);
  c.fillStyle=gradient;c.fillRect(0,0,1024,1024);
  for(let i=0;i<73000;i++){
   c.fillStyle=i%2?'#a1ccf623':'#02031642';
   c.fillRect(random()*1024,random()*1024,random()*2+1,random()*5);
  }
  for(let i=0;i<200;i++){
   c.fillStyle='#090c1a24';
   c.fillRect((i%6)*145+115+random()*42,random()*1152-128,random()*3,random()*350);
  }
  for(const x of [365,659]){
   c.fillStyle='#c8e8fa99';c.fillRect(x-4,225,8,295);
  }
  for(let s=0;s<2;s++){
   c.save();if(s){c.translate(1024,0);c.scale(-1,1);}
   c.fillStyle='#0f1020';c.fillRect(0,0,66,1024);
   c.fillStyle='#ffb22a';c.fillRect(59,0,12,1024);
   c.fillStyle='#fff8bd';c.fillRect(76,0,3,1024);
   for(let i=-1;i<16;i++){
    c.fillStyle=i%4===0?'#f46b1e':'#4d5667';
    c.beginPath();c.moveTo(3,i*64);c.lineTo(50,i*64+37);c.lineTo(50,i*64+65);c.lineTo(3,i*64+28);c.fill();
   }
   c.restore();
  }
 });
 // RepeatWrapping in the pinned Three.js build.
 road.wrapT=1000;road.anisotropy=4;
 const mat=new MeshStandardMaterial({map:road,roughness:.71,metalness:.16});
 owned.push(road,mat);return mat;
}

function skyline(c){
 const random=randomSequence(715);
 const sky=c.createLinearGradient(0,0,0,512);
 for(const [u,color] of [[0,'#111441'],[.36,'#5335a4'],[.67,'#ed628a'],[.83,'#ffad65'],[1,'#281835']])sky.addColorStop(u,color);
 c.fillStyle=sky;c.fillRect(0,0,1024,512);
 c.fillStyle='#fff9db';
 for(let i=0;i<120;i++)c.fillRect(random()*1024,random()*205,1+random()*2,1.5);
 c.beginPath();c.arc(664,172,56,0,Math.PI*2);c.fill();
 for(let layer=0;layer<3;layer++){
  for(let x=-8;x<1024;){
   const w=Math.floor(23+random()*66),y=182+layer*68+random()*122;
   c.fillStyle=['#694589','#382c64','#191b3d'][layer];
   c.fillRect(x,y,w,512-y);c.fillRect(x+w*.28,y-14,w*.45,16);
   if(random()>.7){c.fillRect(x+w*.45,y-55,2,55);c.fillStyle='#ff646c';c.fillRect(x+w*.45-1,y-58,4,4);}
   for(let j=x+6;j<x+w-6;j+=10)for(let k=y+8;k<512;k+=13)if(random()>.53){
    c.fillStyle=random()>.5?'#ffcb83':'#8acff0';c.fillRect(j,k,5,4);
   }
   x+=w+3;
  }
 }
}
function raceBanner(c){
 c.fillStyle='#0d132f';c.fillRect(0,0,1024,160);
 for(let i=0;i<32;i++)if(i<6||i>=26)for(let j=0;j<5;j++){
  c.fillStyle=(i+j)%2?'#ffae18':'#211c44';c.fillRect(i*32,j*32,32,32);
 }
 c.font='italic 1000 95px Nunito, sans-serif';c.textAlign='center';c.textBaseline='middle';
 c.fillStyle='#fc5022';c.fillText('CHEESE RUN',512,94,585);
 c.fillStyle='#fff5ce';c.fillText('CHEESE RUN',512,86,585);
}

// A single tiled floor texture includes local pools of light and contact under the props.
function kitchenFloor(c){
 const size=1024,scale=size/84;
 for(let j=0;j<28;j++)for(let i=0;i<28;i++){
  const cell=size/28;
  c.fillStyle=(i+j)%2?'#30294a':'#211d37';
  c.fillRect(i*cell,j*cell,cell+1,cell+1);
  c.fillStyle='#101325';c.fillRect(i*cell,j*cell,cell,1.5);c.fillRect(i*cell,j*cell,1.5,cell);
 }
 function pool(x,z,r,color){
  const a=512+x*scale,b=512+z*scale,radius=r*scale;
  const glow=c.createRadialGradient(a,b,0,a,b,radius);
  glow.addColorStop(0,color);glow.addColorStop(1,'transparent');
  c.fillStyle=glow;c.fillRect(a-radius,b-radius,2*radius,2*radius);
 }
 for(let i=0;i<10;i++){
  const angle=i*Math.PI/5;
  pool(Math.sin(angle)*26,Math.cos(angle)*26,12,i%2?'#fd567c91':'#ffa65698');
 }
 pool(0,0,13,'#04001afc');
 for(let i=0;i<12;i++)pool(Math.cos(i*Math.PI/6)*25,Math.sin(i*Math.PI/6)*25,5,'#060921ff');
 for(let i=0;i<128;i++){
  const p=trackPosition(i*TRACK_LENGTH/128);pool(p.x,p.z,6.8,'#08081d74');
 }
}
function label(c){
 c.fillStyle='#131936';c.fillRect(0,0,512,256);
 for(let j=0;j<4;j++)for(let i=0;i<32;i++){
  c.fillStyle=(i+j)%2?'#ffb516':'#c9391e';c.fillRect(i*16,j*16+(j>1?192:0),16,16);
 }
 c.fillStyle='#7aeef8';c.fillRect(0,40,512,4);c.fillRect(0,212,512,4);
 c.save();c.translate(256,128);
 c.fillStyle='#ffb511';c.beginPath();c.moveTo(-98,49);c.lineTo(34,-65);c.lineTo(102,43);c.closePath();c.fill();
 for(const [x,y,r] of [[-21,12,15],[33,-24,10],[51,19,18]]){
  c.fillStyle='#b73b0e';c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
 }
 for(const side of [-1,1])for(let i=0;i<3;i++){
  c.fillStyle='#fff0bb';c.fillRect(side*(124+i*14),-22+i*25,side*(95-i*25),10);
 }
 c.restore();
}

export function dressCircuit(root,owned,shape,geo){
 const width=RACE_CONFIG.roadHalfWidth;
 const stock=obj=>{owned.push(obj);return obj;};
 const ink=(color)=>stock(new MeshBasicMaterial({color,toneMapped:false}));
 const cyan=ink(0x60faff),hot=ink(0xff5238),gold=ink(0xffc44b),cream=ink(0xffefbd);
 const night=stock(new MeshBasicMaterial({map:stock(paint(1024,512,skyline)),toneMapped:false}));
 const logo=stock(new MeshBasicMaterial({map:stock(paint(1024,160,raceBanner)),toneMapped:false}));
 const plane=stock(new PlaneGeometry(1,1));
 function put(group,g,mat,x,y,z,w=1,h=1,d=1){
  const m=new Mesh(g,mat);m.position.set(x,y,z);m.scale.set(w,h,d);group.add(m);return m;
 }
 const lit=(group,mat,...args)=>put(group,geo.box,mat,...args);
 const steel=(g,...args)=>shape(g,'box',0x1c203c,...args);
 const key=new DirectionalLight(0x72ceff,1.85);
 key.position.set(5,4,-8);root.add(key,key.target);
 // Recessed windows, skyline, tile seams and strip lights behind the kitchen.
 for(let i=0;i<4;i++){
  const wall=new Group();root.add(wall);wall.rotation.y=i*Math.PI/2;
  put(wall,plane,night,0,12,-48,45,15);
  for(const x of [-22.6,-11,0,11,22.6])steel(wall,x,12,-47.8,.54,15.6,.6);
  for(const y of [4.4,15.7,19.6])steel(wall,0,y,-47.8,46,.45,.6);
  steel(wall,0,4,-47,47,.6,3);
  lit(wall,cyan,0,3.64,-45.7,45,.12,.14);
  for(const x of [-36,36]){
   for(let j=1;j<=6;j++)steel(wall,x,j*3,-48.35,25,.065,.1);
   for(let j=-2;j<=2;j++)steel(wall,x+j*5,10,-48.35,.07,20,.1);
   lit(wall,hot,x,7.8,-48.16,24,.24,.15);
  }
 }
 const floor=stock(new MeshBasicMaterial({map:stock(paint(1024,1024,kitchenFloor)),toneMapped:false}));
 put(root,plane,floor,0,-.216,0,84,84).rotation.x=-Math.PI/2;
 const wrap=stock(new MeshBasicMaterial({map:stock(paint(512,256,label)),toneMapped:false}));
 const cylinder=stock(new CylinderGeometry(1,1,1,32,1,true));
 // Sleeves face inwards so the cheese badge is readable from the racing line.
 for(let j=0;j<3;j++){
  const a=j*2*Math.PI/3;
  put(root,cylinder,wrap,Math.cos(a)*25,2.46,Math.sin(a)*25,1.727,2.68,1.727).rotation.y=-Math.PI/2-a;
 }
 for(const [x,z,r,h] of [[22,8,1.1,6],[-22,-5,1.2,5],[7,23,1,4],[-6,-24,1.2,5]]){
  put(root,cylinder,wrap,x,h*.51,z,r+.036,h*.62,r+.036).rotation.y=Math.atan2(-x,-z);
 }
 for(const x of [-30,-18,-6,6,18,30]){
  lit(root,gold,x,7.8,-26.78,11.56,.096,.125);
  lit(root,cyan,x,.36,-26.78,11.56,.075,.125);
  for(const y of [1,1.3,1.6])steel(root,x-2.85,y,-26.81,3.5,.14,.11);
 }
 // A large illuminated badge ties the garage to the kitchen.
 put(root,plane,wrap,9,4.67,-26.37,8.4,3.9);
 const shade=stock(new CylinderGeometry(.48,2.35,1.55,16));
 for(let i=0;i<10;i++){
  const angle=i*Math.PI/5,x=Math.sin(angle)*26,z=Math.cos(angle)*26,y=11.9+2*(i%2);
  steel(root,x,16,z,.1,10,.1);
  put(root,shade,i%2?hot:gold,x,y,z);
  put(root,geo.wheel,cream,x,y-.79,z,2.34,.12,2.34);
  shape(root,'wheel',0x293048,x,y+.9,z,.55,.5,.55);
 }
 // Rails track raised sections on both sides, including the two ramps.
 for(const s of [-1,1]){
  const path=new CatmullRomCurve3(Array.from({length:128},(_,i)=>{
   const p=trackPosition(i/128*TRACK_LENGTH,s*(width+.13));return new Vector3(p.x,p.y+.356,p.z);
  }),true);
  const rail=stock(new TubeGeometry(path,256,.03,4,true));
  put(root,rail,s===1?cyan:gold,0,0,0);
 }
 for(let i=0;i<24;i++){
  const dist=i/24*TRACK_LENGTH;
  const a=trackPosition(dist),b=trackPosition(dist+2);
  const turning=Math.sin(b.heading-a.heading);
  if(Math.abs(turning)<.085)continue;
  const side=turning>0?-1:1;
  const p=trackPosition(dist,side*(width+.74));
  const sign=new Group();root.add(sign);sign.position.set(p.x,p.y,p.z);sign.rotation.y=p.heading+side*.53;
  steel(sign,0,.62,0,.12,1.2,.1);steel(sign,0,1.1,0,1.85,.78,.14);
  lit(sign,hot,0,1.1,.08,1.52,.085,.025);
  for(const x of [-.55,0,.55])for(const dir of [-1,1]){
   lit(sign,gold,x,1.1+dir*.136,-.08,.39,.123,.04).rotation.z=dir*side*.82;
  }
 }
 const start=new Group(),p=trackPosition(0);start.position.set(p.x,p.y,p.z);start.rotation.y=p.heading;root.add(start);
 for(let x=0;x<16;x++)for(let z=0;z<3;z++){
  shape(start,'box',(x+z)%2?0xfff2cf:0x111223,(x-7.5)*width/8,.115,(z-1)*.46,width/8,.018,.46);
 }
 for(const side of [-1,1]){
  const x=side*(width+.6);
  steel(start,x,2.68,0,.74,5.36,.84);
  shape(start,'box',0xe34318,x,.48,0,1.04,.96,1.06);
  for(let n=0;n<6;n++)lit(start,n<3?hot:gold,x,1.3+n*.5,0,.46,.29,.89);
  steel(start,x*.84,4.1,0,.52,2.6,.58).rotation.z=-side*.85;
  put(start,plane,logo,0,5,side*.53,10.8,1.6).rotation.y=side<0?Math.PI:0;
  lit(start,cyan,0,5+side*.88,0,11.1,.095,1.04);
 }
 steel(start,0,5,0,11,1.8,1);
 for(let j=-2;j<=2;j++)lit(start,hot,j*.55,3.99,0,.34,.22,.55);
 // Backlit ribs at the shelf and metal bands along the centre table.
 const tunnel=trackPosition(TRACK_LENGTH*.5);
 const passage=new Group();passage.position.set(tunnel.x,0,tunnel.z);passage.rotation.y=tunnel.heading;root.add(passage);
 for(const z of [-2.4,-1.2,0,1.2,2.4]){
  lit(passage,cyan,0,6.38,z,10.5,.1,.1);
  for(const side of [-1,1])lit(passage,cyan,side*(width+.78),3.2,z,.09,6.4,.09);
 }
 for(const side of [-1,1]){
  lit(root,hot,0,5.46,side*5.04,12,.09,.1);
  lit(root,hot,side*6.03,5.46,0,.09,.09,10);
 }
}
