import {AdditiveBlending,BoxGeometry,CanvasTexture,CircleGeometry,CubeTexture,CylinderGeometry,ExtrudeGeometry,Group,InstancedMesh,LatheGeometry,Mesh,MeshBasicMaterial,MeshStandardMaterial,RingGeometry,ShaderMaterial,Shape,SphereGeometry,SRGBColorSpace,TorusGeometry,Vector2} from '../house/vendor.js';
import {ENEMIES} from './config.js';
import {weaponVisual} from './weapon-visual-config.js';

// Owned presentation resources. No engine imports, collision objects or game RNG.
export function createDefenderPresentation(){
 const owned=new Set(),materials=new Map(),geometry=new Map(),enemyPool=new Map();
 const own=r=>(owned.add(r),r);
 const rounded=new Shape();rounded.moveTo(-.36,-.5);rounded.lineTo(.36,-.5);rounded.quadraticCurveTo(.5,-.5,.5,-.36);rounded.lineTo(.5,.36);rounded.quadraticCurveTo(.5,.5,.36,.5);rounded.lineTo(-.36,.5);rounded.quadraticCurveTo(-.5,.5,-.5,.36);rounded.lineTo(-.5,-.36);rounded.quadraticCurveTo(-.5,-.5,-.36,-.5);
 const bevel=own(new ExtrudeGeometry(rounded,{depth:.8,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.1,bevelThickness:.1,curveSegments:4}));bevel.translate(0,0,-.4);
 geometry.set('round',bevel);geometry.set('sphere',own(new SphereGeometry(1,12,8)));geometry.set('box',own(new BoxGeometry(1,1,1)));geometry.set('cylinder',own(new CylinderGeometry(1,1,1,12)));geometry.set('disc',own(new CircleGeometry(1,24)));geometry.set('ring',own(new RingGeometry(.84,1,24)));geometry.set('torus',own(new TorusGeometry(1,.12,6,20)));
 geometry.set('body',own(new LatheGeometry([[0,0],[.29,0],[.44,.16],[.43,.64],[.29,.91],[0,.96]].map(([x,y])=>new Vector2(x,y)),16)));
 const lowGeometry=new Map([[geometry.get('sphere'),own(new SphereGeometry(1,8,6))],[geometry.get('cylinder'),own(new CylinderGeometry(1,1,1,6))]]);
 function mat(color,style='soft'){const key=color+':'+style;if(!materials.has(key)){const m=style==='shadow'?new MeshBasicMaterial({color,transparent:true,opacity:.16,depthWrite:false}):new MeshStandardMaterial({color,roughness:style==='metal'?.35:.78,metalness:style==='metal'?.3:0,transparent:style==='wing',opacity:style==='wing'?.62:1,depthWrite:style!=='wing'});materials.set(key,own(m));}return materials.get(key);}
 function mesh(parent,type,color,x,y,z,sx=1,sy=sx,sz=sx,style='soft'){const m=new Mesh(geometry.get(type),mat(color,style));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=style!=='wing'&&style!=='shadow';m.receiveShadow=style!=='wing';parent.add(m);return m;}
 function texture(kind){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');ctx.fillStyle=kind==='wood'?'#ca9162':'#d69a9c';ctx.fillRect(0,0,256,256);
  for(let i=0;i<160;i++){const y=(i*43)%256;ctx.strokeStyle=kind==='wood'?(i%2?'#ad794d33':'#f8d2a033'):(i%2?'#f9d3cf33':'#a95d6c22');ctx.lineWidth=kind==='wood'?1:.6;ctx.beginPath();ctx.moveTo(0,y);ctx.bezierCurveTo(80,y+Math.sin(i)*3,170,y-2,256,y+1);ctx.stroke();if(kind!=='wood'){ctx.beginPath();ctx.moveTo(y,0);ctx.lineTo(y,256);ctx.stroke();}}
  const t=own(new CanvasTexture(c));t.colorSpace=SRGBColorSpace;return t;
 }
 const wood=texture('wood'),fabric=texture('fabric');
 if(wood)mat(0xffffff).map=wood;if(fabric)mat(0xe8b5b1).map=fabric;
 let environment=null;if(typeof document!=='undefined'){environment=own(new CubeTexture(Array.from({length:6},(_,i)=>{const c=document.createElement('canvas');c.width=c.height=16;const p=c.getContext('2d'),g=p.createLinearGradient(0,0,0,16);g.addColorStop(0,i===2?'#fff4dd':'#e4edf1');g.addColorStop(1,i===3?'#b2a18d':'#dac9b5');p.fillStyle=g;p.fillRect(0,0,16,16);return c;})));environment.colorSpace=SRGBColorSpace;environment.needsUpdate=true;}
 function plant(root,x,z){
  mesh(root,'round',0xf5deb2,x,.4,z,.8,.8,.8);
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5,leaf=mesh(root,'sphere',[0x80a86b,0x9ab775,0xabc27b][i%3],x+Math.cos(a)*.2,1.05+i*.06,z+Math.sin(a)*.2,.24,.53,.2);leaf.rotation.z=Math.cos(a)*.5;leaf.rotation.x=Math.sin(a)*.5;}
 }
 function room(){
  const root=new Group();root.name='defender-cutaway-room';
  mesh(root,'round',0xaa7654,0,-.34,0,25,.6,19);
  for(let i=0;i<25;i++){const plank=mesh(root,'box',0xffffff,i-12,-.04,0,.985,.12,18.8);plank.receiveShadow=true;}
  for(let i=0;i<25;i++)for(const z of [-6.2,.15,6.5])mesh(root,'box',0xb78257,i-12,.025,z+(i%2?1.3:0),.98,.007,.022);
  const carpet=mesh(root,'round',0xc7848a,0,.035,0,14,.11,9.5);carpet.rotation.x=-Math.PI/2;
  // Rounded geometry uses XY as its face: horizontal rugs need dimensions XY.
  carpet.scale.set(14,9.5,.11);
  const rug=mesh(root,'round',0xe8b5b1,0,.1,0,13.65,9.15,.08);rug.rotation.x=-Math.PI/2;
  mesh(root,'round',0xdba98e,0,2.35,-9,25,4.7,.25);
  for(const x of [-12.3,12.3])mesh(root,'round',0xd4a083,x,.4,0,.25,.8,18);
  mesh(root,'round',0xc48f69,0,.3,9,25,.6,.25);
  mesh(root,'round',0xeccdb0,0,.3,-8.8,24,.45,.12);
  // Window, sofa, side table and bookcase remain entirely outside arena bounds.
  mesh(root,'round',0xc5946c,-3.3,3,-8.8,4.8,2.5,.18);
  mesh(root,'round',0xb7d9db,-3.3,3,-8.66,4.4,2.14,.08);
  mesh(root,'box',0xffe7c7,-3.3,3,-8.58,.09,2.2,.08);mesh(root,'box',0xffe7c7,-3.3,3,-8.57,4.4,.09,.08);
  mesh(root,'round',0xe8c6ab,-3.3,1.75,-8.35,5,.16,.8);
  const sofa=new Group();sofa.position.set(-10,0,-2);sofa.rotation.y=Math.PI/2;root.add(sofa);
  mesh(sofa,'round',0xa6bac4,0,.58,0,4.1,.8,1.7);mesh(sofa,'round',0xb7c7ce,0,1.5,-.55,4.2,1.5,.55);
  for(const x of [-1.85,1.85])mesh(sofa,'round',0xb2c2ca,x,1,.05,.5,1.15,1.8);
  for(const x of [-.93,.93]){mesh(sofa,'round',0xc7d2d2,x,1,.12,1.65,.32,1.35);const cushion=mesh(sofa,'round',0xe4b3b1,x,1.52,-.2,.85,.75,.3);cushion.rotation.z=x*.1;}
  const shelf=new Group();shelf.position.set(10.5,0,-5);root.add(shelf);
  for(const x of [-1.3,1.3])mesh(shelf,'round',0xb88861,x,1.9,0,.2,3.8,1.5);
  for(const y of [.15,1.35,2.55,3.75])mesh(shelf,'round',0xcfa27a,0,y,0,2.7,.15,1.6);
  for(let i=0;i<12;i++){const book=mesh(shelf,'round',[0x89aaa6,0xc08d8c,0xd9bc85,0x9c98b0][i%4],-.95+(i%4)*.57,.7+Math.floor(i/4)*1.2,0,.38,.85,.8);book.rotation.z=(i%3-1)*.09;}
  mesh(root,'cylinder',0xc19670,-10.1,.6,3.5,.8,1.2,.8);
  mesh(root,'cylinder',0xf1d6a2,-10.1,2.7,3.5,.73,1,.73);
  mesh(root,'cylinder',0xa48259,-10.1,1.6,3.5,.055,1.6,.055);
  for(const [x,z] of [[-10.7,-7.7],[10.7,7.5],[-10.7,7.5],[7,-7.5]])plant(root,x,z);
  // Bake static furniture into geometry/material batches rather than hundreds of draws.
  root.updateMatrixWorld(true);const batches=new Map(),nodes=[];
  root.traverse(n=>{if(!n.isMesh)return;nodes.push(n);const key=n.geometry.uuid+n.material.uuid;if(!batches.has(key))batches.set(key,[]);batches.get(key).push(n);});
  for(const list of batches.values()){const first=list[0],batch=new InstancedMesh(first.geometry,first.material,list.length);for(let i=0;i<list.length;i++)batch.setMatrixAt(i,list[i].matrixWorld);batch.castShadow=true;batch.receiveShadow=true;batch.name='furniture-batch';root.add(batch);own(batch);}
  for(const n of nodes)n.removeFromParent();return root;
 }
 function character(){
  const root=new Group(),body=new Group();root.add(body);
  mesh(body,'body',0x71aaca,0,.69,0,1,1,.85);
  const hitShell=mesh(body,'body',0xf07e62,0,.69,0,1.035,1.025,.88,'shadow');hitShell.visible=false;
  mesh(body,'round',0x4d6e9b,0,.6,0,.7,.35,.52);
  const head=new Group();head.position.y=1.83;body.add(head);
  const headGeometry=ownGeometry('head',()=>new LatheGeometry([[0,-.45],[.24,-.42],[.42,-.22],[.49,.12],[.43,.36],[.2,.47],[0,.48]].map(([x,y])=>new Vector2(x,y)),20));const face=new Mesh(headGeometry,mat(0xf1be98));face.position.z=.02;head.add(face);
  for(const side of [-1,1]){mesh(head,'sphere',0xeaae88,side*.47,-.05,.02,.12,.17,.1);mesh(head,'sphere',0xfff6e6,side*.19,.03,.45,.12,.15,.085);mesh(head,'sphere',0x4a3029,side*.19,.02,.53,.066,.09,.025);mesh(head,'sphere',0xffffff,side*.18,.05,.553,.023,.028,.012);const brow=mesh(head,'round',0x704a36,side*.19,.19,.49,.16,.045,.035);brow.rotation.z=side*-.13;}
  mesh(head,'sphere',0xe9a87e,0,-.08,.53,.09,.075,.07);const mouth=mesh(head,'round',0x9e5e4e,0,-.24,.43,.14,.035,.025);
  const sadMouth=new Mesh(ownGeometry('sad-mouth',()=>new TorusGeometry(.085,.016,5,12,Math.PI)),mat(0x9e5e4e));sadMouth.position.set(0,-.28,.46);sadMouth.visible=false;head.add(sadMouth);
  const hair=new Group();head.add(hair);mesh(hair,'sphere',0x704934,0,.34,-.06,.51,.23,.43);
  for(let i=0;i<4;i++){const tuft=mesh(hair,'sphere',i%2?0x81563b:0x704934,-.32+i*.21,.34+i*.035,.29,.24,.15,.22);tuft.rotation.z=-.2+i*.15;}
  const arms=[],legs=[],eyes=head.children.filter(n=>n.material===mat(0x4a3029));
  for(const side of [-1,1]){
   const arm=new Group();arm.position.set(side*.45,1.34,0);body.add(arm);mesh(arm,'round',0x71aaca,0,-.13,0,.24,.36,.28);mesh(arm,'round',0xefb994,0,-.39,.04,.19,.28,.2);mesh(arm,'sphere',0xf4c9a3,0,-.52,.07,.14,.14,.14);arms.push(arm);
   const leg=new Group();leg.position.set(side*.23,.65,0);root.add(leg);mesh(leg,'round',0x476b99,0,-.21,0,.25,.49,.29);mesh(leg,'round',0x554a44,0,-.51,.11,.31,.22,.48);mesh(leg,'round',0xd5c7b1,0,-.62,.12,.33,.055,.47);legs.push(leg);
  }
  const held=new Group();held.position.set(0,-.51,.06);held.rotation.x=-.5;arms[1].add(held);
  const weapons=new Map();for(const type of ['electric','swatter','spray','vacuum','zapper','wind','trap','gun']){
   const g=new Group();held.add(g);g.visible=false;weapons.set(type,g);
   if(type==='electric'||type==='swatter'){mesh(g,'cylinder',0x424e58,0,.2,0,.045,.42,.045);const rim=mesh(g,'torus',0x3a606c,0,.6,0,.25,.3,.18);for(const v of [-.15,0,.15]){mesh(g,'box',0xa8cdd0,v,.6,0,.014,.48,.025);mesh(g,'box',0xa8cdd0,0,.6+v,0,.4,.014,.025);}}
   else if(type==='spray'||type==='vacuum'){mesh(g,'cylinder',0x9ac8ad,0,.17,0,.13,.4,.13);mesh(g,'round',0x537a83,0,.4,.03,.15,.1,.25);}
   else if(type==='gun'){mesh(g,'round',0xdaab59,0,.2,.12,.22,.18,.47);mesh(g,'cylinder',0x526778,0,.2,.42,.055,.3,.055).rotation.x=Math.PI/2;}
   else{mesh(g,'round',0xa9a2ca,0,.18,0,.28,.42,.22);mesh(g,'torus',0xd5e8ed,0,.45,0,.17,.17,.17);}
  }
  let type='electric',level=0,pulse=0,hit=0,critical=false;
  function equip(next,stage=1){if(type===next&&level===stage)return;type=next;level=stage;const v=weaponVisual(stage);for(const [name,g] of weapons){g.visible=name===next;if(!g.visible)continue;g.traverse(n=>{if(n.isMesh)n.material=v.outline?outline:mat(v.webglColor,'metal');});}}
  const outline=own(new MeshBasicMaterial({color:0x171717,wireframe:true}));equip('electric',1);
  return{root,reset(){pulse=0;hit=0;equip('electric',1);root.rotation.set(0,0,0);},attack(e){pulse=.34;critical=!!e.critical;equip(e.weapon,e.visualLevel??1);},hit(){hit=.25;},update(dt,time,p,state,reduced){
   pulse=Math.max(0,pulse-dt);hit=Math.max(0,hit-dt);const moving=Math.min(1,Math.hypot(p.vx,p.vz)/3.2),walk=reduced?0:Math.sin(time*11)*moving;
   legs.forEach((l,i)=>l.rotation.x=walk*(i?-1:1)*.55);arms.forEach((a,i)=>a.rotation.x=(i?-1:1)*walk*.32+(i&&pulse>0?-Math.sin(pulse/.34*Math.PI)*1.1:0));
   hitShell.visible=hit>0;body.scale.y=1+(reduced?0:Math.sin(time*3.5)*.018);body.rotation.z=hit>0&&!reduced?Math.sin(hit*55)*.08:0;hair.rotation.z=reduced?0:walk*.035;
   const blink=time%4.7>4.53;for(const eye of eyes)eye.scale.y=blink?.012:.09;
   held.scale.setScalar(critical&&pulse>0?1+Math.sin(pulse/.34*Math.PI)*.3:1);
   if(state==='victory'&&!reduced){arms[0].rotation.z=-2.4;arms[1].rotation.z=2.4;body.position.y=Math.abs(Math.sin(time*5))*.13;}
   else{arms[0].rotation.z=-.1;arms[1].rotation.z=.1;body.position.y=0;}
   const sad=state==='over';
   mouth.visible=!sad;sadMouth.visible=sad;for(const eye of eyes)eye.position.y=sad?-.02:.02;
   head.rotation.x=sad?.18+(reduced?0:Math.sin(time*1.7)*.035):0;
   head.rotation.z=sad?-.09:0;held.visible=!sad;
   if(sad){arms[0].rotation.z=.13;arms[1].rotation.z=-.13;body.rotation.x=.06;}
   else body.rotation.x=0;
   root.rotation.z=0;
  }};
 }
 function enemy(enemy){
  const poolKey=enemy.type+(enemy.boss?':boss':enemy.elite?':elite':'');const available=enemyPool.get(poolKey);if(available?.length){const root=available.pop();root.visible=true;root.position.set(0,0,0);root.rotation.set(0,0,0);root.scale.setScalar(1);root.userData.hp=1;root.userData.healthFill.parent.visible=true;root.userData.healthFill.scale.x=root.userData.healthWidth;root.userData.healthFill.position.x=0;root.userData.actor.position.set(0,0,0);root.userData.actor.rotation.set(0,0,0);root.userData.flashTTL=0;root.userData.flash.visible=false;return root;}
  const root=new Group(),actor=new Group(),size=enemy.radius??ENEMIES[enemy.type].radius,wings=[],legs=[],feelers=[];root.add(actor);
  const color=ENEMIES[enemy.type].color;
  mesh(actor,'sphere',color,0,size,0,size*.9,size*.72,size);
  if(enemy.type==='ant'){mesh(actor,'sphere',0xb65735,0,size*.8,size*.9,size*.63,size*.55,size*.7);mesh(actor,'sphere',0xe79956,0,size*1.1,-size*.85,size*.7,size*.6,size*.66);}
  if(enemy.type==='cockroach'){mesh(actor,'round',0x8f4f33,0,size*1.12,size*.12,size*1.7,size*.38,size*1.8);mesh(actor,'round',0xd38f53,0,size*1.34,size*.12,.025,.03,size*1.5);}
  if(enemy.type==='spider')mesh(actor,'sphere',0xaa643d,0,size*1.1,size*.65,size*.85,size*.76,size*.9);
  const count=enemy.type==='spider'?4:3;
  for(const side of [-1,1])for(let i=0;i<count;i++){
   const joint=new Group();joint.position.set(side*size*.55,size*.72,(i-(count-1)/2)*size*.5);actor.add(joint);
   const upper=mesh(joint,'cylinder',0x725044,side*size*.37,-size*.12,0,.024,size*.85,.024);upper.rotation.z=side*1;
   const lower=mesh(joint,'cylinder',0x725044,side*size*.7,-size*.55,0,.022,size*.7,.022);lower.rotation.z=side*-.3;legs.push({mesh:joint,base:side*.1});
  }
  if(['ant','cockroach','bee'].includes(enemy.type))for(const side of [-1,1]){const a=mesh(actor,'cylinder',0x795044,side*size*.4,size*1.8,-size*.87,.018,size*.8,.018);a.rotation.z=side*-.4;feelers.push(a);}
  if(enemy.type==='bee'){for(const z of [-.2,.35])mesh(actor,'round',0x70503e,0,size,z*size,size*1.75,size*.7,size*.16);}
  if(enemy.type==='mosquito'){const needle=mesh(actor,'cylinder',0x934e48,0,size*.85,-size*1.6,.026,size*1.3,.026);needle.rotation.x=Math.PI/2;}
  if(enemy.type==='rat'){for(const side of [-1,1]){mesh(actor,'sphere',color,side*size*.75,size*1.7,-size*.55,size*.44,size*.48,size*.2);mesh(actor,'sphere',0xdab0b0,side*size*.75,size*1.7,-size*.71,size*.28,size*.32,.035);}const tail=mesh(actor,'torus',0xcba2a1,0,size*.5,size*1.4,size*.45,size*.45,size*.45);tail.rotation.x=Math.PI/2;}
  if(ENEMIES[enemy.type].flying)for(const side of [-1,1]){const pivot=new Group();pivot.position.set(side*size*.35,size*1.6,size*.12);actor.add(pivot);const w=mesh(pivot,'sphere',0xf2fbf6,side*size*.65,0,0,size*.9,.025,size*.45,'wing');w.rotation.y=side*.3;wings.push({mesh:pivot,side});}
  for(const side of [-1,1]){mesh(actor,'sphere',0xfff6df,side*size*.34,size*1.3,-size*.83,size*.33,size*.38,size*.2);mesh(actor,'sphere',0x332b2a,side*size*.36,size*1.32,-size*1.01,size*.16,size*.23,size*.07);mesh(actor,'sphere',0xffffff,side*size*.4,size*1.43,-size*1.06,size*.053,size*.065,.025);}
  const health=new Group(),width=enemy.boss?1.36:.72;health.position.y=size*2.15+.25;health.rotation.x=-.85;root.add(health);
  mesh(health,'round',0x3b4538,0,0,0,width+.1,.13,.055);const fill=mesh(health,'box',0x83cc69,0,0,.045,width,.075,.025);
  const shadow=mesh(root,'disc',0x554536,0,.035,0,size*1.05,size*.8,1,'shadow');shadow.rotation.x=-Math.PI/2;
  const flash=mesh(actor,'sphere',0xffffff,0,size,0,size,size,size,'shadow');flash.visible=false;
  root.userData={actor,wings,limbs:legs.map(l=>l.mesh),legs,feelers,healthFill:fill,healthWidth:width,hp:1,flash,flashTTL:0,type:poolKey,size};return root;
 }
 function releaseEnemy(root){root.removeFromParent();root.visible=false;const type=root.userData.type;if(!enemyPool.has(type))enemyPool.set(type,[]);const list=enemyPool.get(type);if(list.length<80)list.push(root);}
 function animateEnemy(root,e,p,dt,time,reduced){
  const u=root.userData,flying=ENEMIES[e.type].flying;
  root.position.set(e.x,flying?.22+(reduced?0:Math.sin(time*9+e.id)*.06):0,e.z);
  const dx=p.x-e.x,dz=p.z-e.z,len=Math.hypot(dx,dz)||1;u.actor.rotation.y=Math.atan2(-(.1+dx/len*.45),-(.8+dz/len*.3));
  for(const {mesh,side} of u.wings)mesh.rotation.z=reduced?side*.2:side*(.18+Math.sin(time*47+e.id)*.58);
  for(let i=0;i<u.legs.length;i++)u.legs[i].mesh.rotation.x=reduced?0:Math.sin(time*(flying?12:20)+i*2+e.id)*.32;
  for(let i=0;i<u.feelers.length;i++)u.feelers[i].rotation.x=reduced?0:Math.sin(time*8+i)*.15;
  u.flashTTL=Math.max(0,u.flashTTL-dt);u.flash.visible=u.flashTTL>0;
  u.hp+=(Math.max(0,e.hp/e.maxHp)-u.hp)*(dt?1-Math.exp(-dt*18):1);u.healthFill.scale.x=u.healthWidth*u.hp;u.healthFill.position.x=-u.healthWidth*(1-u.hp)/2;
 }
 let glowMaterial=null;
 function crystal(value){const root=new Group(),cluster=new Group();root.add(cluster);const gem=ownGeometry('crystal',()=>new LatheGeometry([[0,-.23],[.18,-.04],[.16,.17],[0,.38]].map(([x,y])=>new Vector2(x,y)),5)),surface=mat(0xb16ee4,'metal');surface.emissive.setHex(0x582781);surface.emissiveIntensity=.22;const m=new Mesh(gem,surface);m.position.y=.4;m.scale.setScalar(value>1?1.25:1);cluster.add(m);
  glowMaterial??=own(new ShaderMaterial({transparent:true,depthWrite:false,blending:AdditiveBlending,side:2,vertexShader:'varying vec2 point;void main(){point=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 point;void main(){float glow=pow(max(0.,1.-length(point)),2.);gl_FragColor=vec4(.57,.22,.85,glow*.36);}'}));
  const halo=new Mesh(geometry.get('disc'),glowMaterial);halo.rotation.x=-Math.PI/2;halo.position.y=.035;halo.scale.setScalar(value>1?.55:.43);root.add(halo);root.userData.cluster=cluster;return root;
 }
 function ownGeometry(key,make){if(!geometry.has(key))geometry.set(key,own(make()));return geometry.get(key);}
 return{environment,lowGeometry,room,character,enemy,animateEnemy,releaseEnemy,crystal,stats:()=>({geometries:geometry.size,materials:materials.size,pooledEnemies:[...enemyPool.values()].reduce((n,p)=>n+p.length,0)}),dispose(){for(const r of owned)r.dispose();owned.clear();enemyPool.clear();materials.clear();geometry.clear();}};
}
