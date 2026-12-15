import {
 CanvasTexture,SRGBColorSpace,MeshStandardMaterial,MeshBasicMaterial,Mesh,PlaneGeometry,
 DirectionalLight
} from '../house/vendor.js';
import {RUNNER_CONFIG} from './runner-config.js';

function surface(draw){
 const c=document.createElement('canvas');c.width=1024;c.height=1536;
 draw(c.getContext('2d'));
 const texture=new CanvasTexture(c);texture.colorSpace=SRGBColorSpace;texture.anisotropy=4;return texture;
}
function drawDeck(c){
 const rect=(color,...b)=>{c.fillStyle=color;c.fillRect(...b);};
 rect('#151922',0,0,1024,1536);
 const fade=c.createLinearGradient(0,0,1024,0);
 for(const [at,color] of [[0,'#183046'],[.15,'#385067'],[.48,'#3a4154'],[.68,'#383953'],[.9,'#424b62'],[1,'#202639']])fade.addColorStop(at,color);
 for(let i=0;i<4;i++){
  const y=i*384;
  rect(fade,0,y+3,1024,379);
  rect('#697080',0,y+4,1024,2);
  for(const x of [104,320,403,620,704,920]){
   for(const yy of [y+20,y+362]){
    c.fillStyle='#171b2b';c.beginPath();c.arc(x,yy,5,0,2*Math.PI);c.fill();
    c.fillStyle='#88909a';c.fillRect(x-3,yy-1,6,1);
   }
  }
 }
 let seed=91;
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 for(let i=0;i<42000;i++)rect(i%2?'#d5ffff14':'#0108181f',random()*1024,random()*1536,random()*2+1,random()*5);
 // 128 texture pixels represent one lane-space unit.
 for(const side of [-1,1]){
  const lane=512+side*RUNNER_CONFIG.lanes[2]*64;
  rect('#121928',lane-7,0,14,1536);
  rect('#6ca1af',lane-2,0,4,1536);
  for(let y=0;y<1536;y+=192)rect('#cfefed',lane-4,y+30,8,86);
  c.save();if(side===1){c.translate(1024,0);c.scale(-1,1);}
  rect('#0d1421',0,0,76,1536);rect('#f9a82a',76,0,10,1536);rect('#fbe19c',89,0,3,1536);
  for(let i=-1;i<24;i++){
   c.fillStyle=i%6<3?'#ce5c1b':'#4b5c6c';
   c.beginPath();c.moveTo(8,i*64);c.lineTo(62,i*64+44);c.lineTo(62,i*64+73);c.lineTo(8,i*64+29);c.fill();
  }
  c.restore();
 }
 for(const x of [212,512,812]){
  for(const y of [736,799]){
   c.beginPath();c.moveTo(x-62,y+31);c.lineTo(x,y);c.lineTo(x+62,y+31);
   c.lineWidth=13;c.strokeStyle='#bde1ee39';c.stroke();
  }
 }
}

export function createRunnerTrack(world,materials,geo){
 const deck=surface(drawDeck);
 const stamp=document.createElement('canvas');stamp.width=stamp.height=128;
 const ctx=stamp.getContext('2d');
 const shadow=ctx.createRadialGradient(64,64,4,64,64,64);
 shadow.addColorStop(0,'#08051be6');shadow.addColorStop(.46,'#040419ad');shadow.addColorStop(1,'#04041900');
 ctx.fillStyle=shadow;ctx.fillRect(0,0,128,128);
 const footprint=new CanvasTexture(stamp);footprint.colorSpace=SRGBColorSpace;
 const tile=new MeshStandardMaterial({map:deck,roughness:.78,metalness:.28});
 const apron=new MeshStandardMaterial({color:0xffffff,roughness:.77});
 const tunnel=surface(c=>{
  const light=c.createRadialGradient(512,768,0,512,768,425);
  light.addColorStop(0,'#48617b');light.addColorStop(.38,'#344563');light.addColorStop(1,'#1c2135');
  c.fillStyle=light;c.fillRect(0,0,1024,1536);
 });
 const far=new MeshBasicMaterial({map:tunnel,fog:false,toneMapped:false});
 materials.set('deck',tile);materials.set('floor',apron);materials.set('far',far);
 geo.deck=new PlaneGeometry(8,RUNNER_CONFIG.segmentLength);
 const end=new Mesh(geo.box,far);end.scale.set(40,60,.22);end.position.set(0,3,-81);world.add(end);
 const rim=new DirectionalLight(0x77e2ff,1.95);rim.position.set(2,4,-6);world.add(rim,rim.target);
 function lay(group,index){
  const floor=new Mesh(geo.box,apron.clone());
  floor.scale.set(26,.25,RUNNER_CONFIG.segmentLength);floor.position.y=-.145;
  const border=new Mesh(geo.deck,tile.clone());border.rotation.x=-Math.PI/2;
  materials.set('floor'+index,floor.material);materials.set('deck'+index,border.material);
  group.add(floor,border);return {floor,border};
 }
 return {lay,footprint,dispose(){deck.dispose();tunnel.dispose();footprint.dispose();}};
}

// The close-up and the chase camera both use the mini-game's existing canvas.
export function frameRunner(camera,room,aspect,time,reduced){
 const wide=aspect>1.05;
 const yaw=reduced?0:.055*Math.sin(time*.85);
 const targetY=room.y+.18+1.08*.12;
 camera.position.set(room.x+.72*Math.sin(yaw),targetY+.165,.48+.72*Math.cos(yaw));
 camera.lookAt(room.x,targetY,.48);
 const span=wide?Math.max(4.17,6.21/aspect):Math.max(7.05,4.18/aspect);
 camera.fov=2*Math.atan(span/12.23)*180/Math.PI;
 camera.updateProjectionMatrix();
 camera.projectionMatrix.elements[8]=wide?-.433:-.053;
 camera.projectionMatrix.elements[9]=wide?.02:-.50;
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}
