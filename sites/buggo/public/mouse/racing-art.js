import {CanvasTexture,CircleGeometry,RingGeometry,Color,Group,HemisphereLight,InstancedMesh,Mesh,MeshBasicMaterial,MeshStandardMaterial,Object3D,SRGBColorSpace} from '../house/vendor.js';

import {TRACK_LENGTH,trackPosition} from './combat-racing.js';

// Each visible cheese adds four instance transforms, never a new scene subtree.
export function createTrackCheese(world,geo,capacity){
 const wedgeMat=new MeshStandardMaterial({color:0xffc31d,roughness:.38,emissive:0xff7a09,emissiveIntensity:.48});
 const spotMat=new MeshBasicMaterial({color:0xe66a0a,toneMapped:false});
 const ringMat=new MeshBasicMaterial({color:0xffcb23,toneMapped:false});
 const rim=new RingGeometry(.285,.333,24);
 function instances(g,m,n){
  const parts=new InstancedMesh(g,m,n);
  parts.frustumCulled=false;
  world.add(parts);return parts;
 }
 const wedges=instances(geo.cheese,wedgeMat,capacity);
 const spots=instances(geo.sphere,spotMat,capacity*2);
 const rings=instances(rim,ringMat,capacity);
 const batches=[wedges,spots,rings],pose=new Object3D(),dot=new Object3D();
 const marks=[[-.095,.225,.101,.055],[.08,.225,.055,.071]];
 return {
  update(game,time,preview){
   let count=0;
   if(!preview)for(const [i,item] of game.cheese.entries()){
    if(item.collected||item.progress<=game.progress-2||item.progress>=game.progress+TRACK_LENGTH*.6)continue;
    const p=trackPosition(item.progress,item.lane);
    pose.position.set(p.x,p.y+.125,p.z);
    pose.rotation.set(-Math.PI/2,0,0);pose.scale.setScalar(1);pose.updateMatrix();
    rings.setMatrixAt(count,pose.matrix);
    pose.position.y=p.y+.54+Math.sin(time*3+i)*.08;
    pose.rotation.set(.34,time*1.8+i,0,'YXZ');pose.scale.setScalar(1.23);pose.updateMatrix();
    wedges.setMatrixAt(count,pose.matrix);
    for(const [j,[x,y,z,r]] of marks.entries()){
     dot.position.set(x,y,z);dot.scale.set(r,.018,r);dot.updateMatrix();
     dot.matrix.premultiply(pose.matrix);spots.setMatrixAt(count*2+j,dot.matrix);
    }
    count++;
   }
   for(const m of batches){m.count=m===spots?count*2:count;m.visible=count>0;if(count)m.instanceMatrix.needsUpdate=true;}
  },
  dispose(){for(const m of batches){m.removeFromParent();m.dispose();m.material.dispose();}rim.dispose();}
 };
}

export function createRacingArt(world,{shape,geo,environment=true}){
 const owned=[],textureCanvas=document.createElement('canvas');textureCanvas.width=textureCanvas.height=512;const ctx=textureCanvas.getContext('2d');
 ctx.fillStyle='#dab17b';ctx.fillRect(0,0,512,512);
 for(let i=0;i<8;i++){const y=i*64;ctx.fillStyle=i%2?'#d5a66f':'#dfb987';ctx.fillRect(0,y,512,62);for(let j=0;j<18;j++){ctx.strokeStyle='#98643725';ctx.beginPath();for(let x=0;x<=512;x+=16){const yy=y+j*3+Math.sin(x*.03+j)*1.5;x?ctx.lineTo(x,yy):ctx.moveTo(x,yy);}ctx.stroke();}}
 const texture=new CanvasTexture(textureCanvas);texture.colorSpace=SRGBColorSpace;const wood=new MeshStandardMaterial({map:texture,roughness:.8});owned.push(texture,wood);
 if(environment){const floor=shape(world,'box',0xffffff,0,-.32,0,50,.35,50);floor.material=wood;world.add(new HemisphereLight(0xfff4dd,0x9ba9ad,.5));}
 const disc=new CircleGeometry(1,24),shadowMaterial=new MeshBasicMaterial({color:0x514033,transparent:true,opacity:.18,depthWrite:false});owned.push(disc,shadowMaterial);
 function shadow(parent,r=1){const mesh=new Mesh(disc,shadowMaterial);mesh.rotation.x=-Math.PI/2;mesh.position.y=.018;mesh.scale.set(r,r*.8,1);parent.add(mesh);return mesh;}
 // A single soft footprint combines the chassis and all four tyre contacts.
 const stamp=document.createElement('canvas');stamp.width=stamp.height=128;
 const brush=stamp.getContext('2d');
 function footprint(x,z,w,d,alpha){
  brush.save();brush.translate(x,z);brush.scale(w,d);
  const fade=brush.createRadialGradient(0,0,0,0,0,1);
  fade.addColorStop(0,'rgba(45,15,29,'+alpha+')');
  fade.addColorStop(.55,'rgba(45,15,29,'+alpha*.63+')');
  fade.addColorStop(1,'rgba(45,15,29,0)');
  brush.fillStyle=fade;brush.fillRect(-1,-1,2,2);brush.restore();
 }
 footprint(64,64,58,63,.72);
 for(const x of [27,101])for(const z of [36,92])footprint(x,z,14,19,.84);
 const map=new CanvasTexture(stamp);map.colorSpace=SRGBColorSpace;
 const contact=new MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false});
 owned.push(map,contact);
 function kartShadow(parent){
  const mesh=new Mesh(disc,contact);
  mesh.rotation.x=-Math.PI/2;mesh.position.y=.017;mesh.scale.set(1.37,1.48,1);
  parent.add(mesh);return mesh;
 }
 // Decorative kitchen props are outside the existing racing line.
 if(environment){
 for(const [x,z] of [[-8,-5],[7,6]]){const plate=shape(world,'wheel',0xf1e9d3,x,.03,z,2,.12,2);shape(world,'wheel',0xe0d9c7,x,.1,z,1.8,.04,1.8);for(let i=0;i<4;i++){const a=i*2;shape(world,'sphere',0xcaa16b,x+Math.cos(a),.2,z+Math.sin(a),.4,.13,.4);}}
 for(const x of [-5,5])for(const z of [-6,6]){shape(world,'box',0xb28b61,x,2,z,.7,4,.7);shape(world,'box',0xe0b985,x,4,z,1,.3,1);}
 }
 function enrichMouse(kart){const root=kart.group,tail=[],ears=[],whiskers=[];
  for(const side of [-1,1]){const ear=shape(root,'sphere',0xadacb9,side*.32,1.6,.29,.25,.27,.14);shape(ear,'sphere',0xe9adb7,0,0,.7,.64,.68,.23);ears.push(ear);
   shape(root,'sphere',0xffffff,side*.16,1.4,.893,.025,.035,.022);
   for(let j=0;j<3;j++){const w=shape(root,'box',0x6a6470,side*.3,1.19+j*.045,.91,.35,.013,.012);w.rotation.z=side*(j-1)*.18;whiskers.push(w);}
   const paw=shape(root,'sphere',0xc3bdc8,side*.32,.88,.64,.11,.13,.17);paw.rotation.x=-.5;
  }
  for(let i=0;i<8;i++)tail.push(shape(root,'sphere',0xd5a5b5,Math.sin(i*.4)*.15,.75-i*.025,-.38-i*.12,.085-i*.006,.085-i*.006,.13));
  shadow(root,.85);kart.art={tail,ears,whiskers};
 }
 function animateMouse(kart,time,speed,reduced){if(!kart.art||reduced)return;const motion=Math.min(1,Math.abs(speed)/10);kart.head.rotation.z=Math.sin(time*4)*.025;kart.mouse.scale.y=.47*(1+Math.sin(time*(motion?12:3))*.035);kart.art.tail.forEach((m,i)=>m.position.x=Math.sin(time*5-i*.4)*(.08+motion*.12));kart.art.ears.forEach((m,i)=>m.rotation.x=Math.sin(time*8+i)*motion*.09);kart.art.whiskers.forEach((m,i)=>m.rotation.y=Math.sin(time*5+i)*.04);}
 function cheeseDetails(parent){for(const [x,y,z,r] of [[.1,.12,.12,.06],[-.09,.05,.16,.045],[.05,-.05,.2,.04]])shape(parent,'sphere',0xd39820,x,y,z,r,r*.8,r*.35);}
 const particleMaterial=new MeshBasicMaterial({transparent:true,opacity:.7,depthWrite:false});owned.push(particleMaterial);const particles=new InstancedMesh(geo.sphere,particleMaterial,80);particles.frustumCulled=false;world.add(particles);
 const pool=Array.from({length:80},()=>({life:0,ttl:0,x:0,y:0,z:0,vx:0,vz:0})),dummy=new Object3D(),color=new Color();let cooldown=0,quality=innerWidth<650?'medium':'high',slow=0;
 const budgets={low:24,medium:48,high:80};
 function burst(x,z,tint,count=12){let used=0;count=Math.ceil(count*(quality==='low'?.4:quality==='medium'?.7:1));for(let i=0;i<budgets[quality]&&used<count;i++){const p=pool[i];if(p.ttl>0)continue;used++;const angle=Math.random()*Math.PI*2;Object.assign(p,{x,y:.25,z,life:.5,ttl:.5,vx:Math.cos(angle)*1.2,vz:Math.sin(angle)*1.2});color.setHex(tint);particles.setColorAt(i,color);}if(particles.instanceColor)particles.instanceColor.needsUpdate=true;}
 function update(dt,p,speed,nitro,drift,reduced){if(dt>.035)slow+=dt;else slow=Math.max(0,slow-dt);if(slow>2){quality=quality==='high'?'medium':'low';slow=0;}cooldown-=dt;if(!reduced&&Math.abs(speed)>5&&cooldown<=0){burst(p.x,p.z,nitro?0x9bdfff:drift?0xffca66:0xd8c5a3,nitro?4:2);cooldown=.08;}
  let lastActive=-1;
  for(let i=0;i<pool.length;i++){const v=pool[i];v.ttl=Math.max(0,v.ttl-dt);if(v.ttl){lastActive=i;v.x+=v.vx*dt;v.z+=v.vz*dt;v.y+=dt*.6;dummy.position.set(v.x,v.y,v.z);dummy.scale.setScalar(.11*v.ttl/v.life);}else dummy.scale.setScalar(0);dummy.updateMatrix();particles.setMatrixAt(i,dummy.matrix);}
  particles.count=lastActive+1;particles.visible=lastActive>=0;particles.instanceMatrix.needsUpdate=true;
 }
 function reset(){for(const p of pool)p.ttl=0;update(0,{x:0,z:0},0,false,false,true);}
 reset();return {shadow,kartShadow,enrichMouse,animateMouse,cheeseDetails,burst,update,reset,get stats(){return{quality,active:pool.filter(p=>p.ttl>0).length,budget:budgets[quality]};},setQuality(value){if(budgets[value])quality=value;},dispose(){world.remove(particles);particles.dispose();owned.forEach(r=>r.dispose());}};
}
