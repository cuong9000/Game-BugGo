import {Group,Mesh,MeshStandardMaterial,MeshBasicMaterial,BufferGeometry,Float32BufferAttribute,CatmullRomCurve3,Vector3,CanvasTexture,CubeTexture,SRGBColorSpace,TubeGeometry,Shape,ExtrudeGeometry,InstancedMesh,Matrix4,PlaneGeometry} from '../house/vendor.js';
import {TRACK_LENGTH,trackPosition,RACE_CONFIG} from './combat-racing.js';

export function createKitchenTrack(world,{shape,geo,mat}){
 const owned=[],root=new Group(),cameraBlockers=[];world.add(root);const width=RACE_CONFIG.roadHalfWidth,segments=256;
 const environment=new CubeTexture(Array.from({length:6},(_,i)=>{const c=document.createElement('canvas');c.width=c.height=32;const paint=c.getContext('2d'),gradient=paint.createLinearGradient(0,0,0,32);gradient.addColorStop(0,i===2?'#fff8e8':'#e3f0f2');gradient.addColorStop(1,i===3?'#b3a08b':'#dfd7c7');paint.fillStyle=gradient;paint.fillRect(0,0,32,32);return c;}));environment.colorSpace=SRGBColorSpace;environment.needsUpdate=true;owned.push(environment);
 const block=new Shape();block.moveTo(-.43,-.5);block.lineTo(.43,-.5);block.quadraticCurveTo(.5,-.5,.5,-.43);block.lineTo(.5,.43);block.quadraticCurveTo(.5,.5,.43,.5);block.lineTo(-.43,.5);block.quadraticCurveTo(-.5,.5,-.5,.43);block.lineTo(-.5,-.43);block.quadraticCurveTo(-.5,-.5,-.43,-.5);const softBox=new ExtrudeGeometry(block,{depth:.88,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:2,steps:1});softBox.translate(0,0,-.44);owned.push(softBox);const primitive=shape;shape=(...args)=>{const m=primitive(...args);if(args[1]==='box')m.geometry=softBox;m.castShadow=args[5]!==.1;m.receiveShadow=true;return m;};
 const curve=new CatmullRomCurve3(Array.from({length:32},(_,i)=>{const p=trackPosition(i*TRACK_LENGTH/32);return new Vector3(p.x,p.y,p.z);}),true,'centripetal');
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const ctx=canvas.getContext('2d');ctx.fillStyle='#c7a87c';ctx.fillRect(0,0,512,512);
 for(let plank=0;plank<8;plank++){const y=plank*64;ctx.fillStyle=plank%2?'#c8aa82':'#d2b68f';ctx.fillRect(0,y,512,63);ctx.fillStyle='#ac8b65';ctx.fillRect(0,y,512,1);for(let i=0;i<15;i++){ctx.strokeStyle='#a27f5522';ctx.beginPath();for(let x=0;x<=512;x+=16){const py=y+4+i*3.7+Math.sin(x*.02+i)*1.4;x?ctx.lineTo(x,py):ctx.moveTo(x,py);}ctx.stroke();}}
 const wood=new CanvasTexture(canvas);wood.colorSpace=SRGBColorSpace;const roadMat=new MeshStandardMaterial({map:wood,color:0xfff5e5,roughness:.65});owned.push(wood,roadMat);
 // Closed indexed ribbon uses the very same world samples and lateral lanes as gameplay.
 const positions=[],uv=[],indices=[];for(let i=0;i<=segments;i++)for(const lane of [-width,width]){const p=trackPosition(i/segments*TRACK_LENGTH,lane);positions.push(p.x,p.y+.1,p.z);uv.push(lane<0?0:1,i/segments*12);}
 for(let i=0;i<segments;i++){const a=i*2;indices.push(a,a+2,a+1,a+1,a+2,a+3);}const roadGeo=new BufferGeometry();roadGeo.setAttribute('position',new Float32BufferAttribute(positions,3));roadGeo.setAttribute('uv',new Float32BufferAttribute(uv,2));roadGeo.setIndex(indices);roadGeo.computeVertexNormals();owned.push(roadGeo);
 const road=new Mesh(roadGeo,roadMat);road.receiveShadow=true;root.add(road);
 const edgeMat=mat(0xc0a287);for(const lane of [-width,width]){const sideGeo=new TubeGeometry(new CatmullRomCurve3(Array.from({length:64},(_,i)=>{const p=trackPosition(i/64*TRACK_LENGTH,lane);return new Vector3(p.x,p.y-.02,p.z);}),true),128,.16,5,true);owned.push(sideGeo);const edge=new Mesh(sideGeo,edgeMat);edge.receiveShadow=true;root.add(edge);}
 for(let i=0;i<96;i++){for(const side of [-1,1]){const p=trackPosition(i/96*TRACK_LENGTH,side*(width+.12)),curb=shape(root,'box',i%2?0xf9eee3:0xd77c70,p.x,p.y+.19,p.z,.34,.25,TRACK_LENGTH/96*1.03);curb.rotation.y=p.heading;curb.castShadow=true;}}
 for(let i=0;i<48;i++){const p=trackPosition(i/48*TRACK_LENGTH,width+.55),post=shape(root,'wheel',0x9da7a5,p.x,p.y+.55,p.z,.045,.9,.045);post.castShadow=true;}
 const railGeo=new TubeGeometry(curve,128,.055,5,true);railGeo.scale((14+width+.55)/14,1,(14+width+.55)/14);railGeo.translate(0,.85,0);owned.push(railGeo);root.add(new Mesh(railGeo,mat(0xd9dfd6)));
 const start=new Group();const origin=trackPosition(0);start.position.set(origin.x,0,origin.z);root.add(start);
 for(let x=0;x<14;x++)for(let z=0;z<3;z++)shape(start,'box',(x+z)%2?0xf9f2df:0x5d6269,(x-6.5)*.58,.115,(z-1)*.45,.58,.015,.45);
 for(const side of [-1,1]){shape(start,'box',0xc66c58,side*(width+.6),2.4,0,.4,4.8,.5);for(let j=0;j<4;j++)shape(start,'box',j%2?0xf7ebce:0xd77c70,side*(width+.6),1+j,.28,.43,.4,.03);}
 const arch=shape(start,'box',0xf4dca6,0,4.9,0,width*2+1.7,.8,.6);arch.castShadow=true;
 const den=new Group();den.position.set(-width-2,0,1.8);start.add(den);shape(den,'sphere',0xa88a65,0,1.05,0,1.5,1.2,.65);shape(den,'sphere',0x49392e,0,.95,.58,.98,.9,.06);for(const side of [-1,1])shape(den,'cheese',0xffd16a,side*1.2,.4,.9,.9,.9,.9);
 const signCanvas=document.createElement('canvas');signCanvas.width=1024;signCanvas.height=160;const signContext=signCanvas.getContext('2d');signContext.fillStyle='#f6e2b8';signContext.fillRect(0,0,1024,160);signContext.fillStyle='#8d6145';signContext.font='900 75px Nunito, sans-serif';signContext.textAlign='center';signContext.textBaseline='middle';signContext.fillText('VỀ HANG · CHEESE RUN',512,87);const signTexture=new CanvasTexture(signCanvas);signTexture.colorSpace=SRGBColorSpace;const signMaterial=new MeshBasicMaterial({map:signTexture});owned.push(signTexture,signMaterial);const signGeo=new PlaneGeometry(6.4,.67);owned.push(signGeo);for(const side of [-1,1]){const sign=new Mesh(signGeo,signMaterial);sign.position.set(0,4.9,side*.34);sign.rotation.y=side<0?Math.PI:0;start.add(sign);}
 // Tiny geometry chevrons provide wayfinding without large opaque signs in the road.
 for(let i=1;i<9;i++){const p=trackPosition(i/9*TRACK_LENGTH,-width-.65),g=new Group();g.position.set(p.x,.7,p.z);g.rotation.y=p.heading;root.add(g);shape(g,'box',0x6c8e89,0,.3,0,.12,1.8,.12);shape(g,'box',0xf5dfa7,0,1,0,1,.6,.08);for(const side of [-1,1]){const bar=shape(g,'box',0xc77b49,side*.13,1, .06,.36,.09,.02);bar.rotation.z=side*.6;}}
 // Global scale is large enough that neither the floor edge nor an empty sky leaks into the chase view.
 shape(root,'box',0xdde3dd,0,-.45,0,120,.4,120);
 shape(root,'box',0xe5e7db,0,10,-49,110,20,.5);shape(root,'box',0xe0e4da,-49,10,0,.5,20,100);shape(root,'box',0xe5e7db,49,10,0,.5,20,100);shape(root,'box',0xe6e9de,0,10,49,100,20,.5);
 shape(root,'box',0xf2f0e7,0,21,0,110,.4,110);
 for(const angle of [0,Math.PI/2,-Math.PI/2]){const frame=new Group();frame.position.set(Math.sin(angle)*48.7,0,Math.cos(angle)*48.7);frame.rotation.y=angle;root.add(frame);shape(frame,'box',0xc1dfe3,0,13,0,25,9,.12);for(const x of [-12.6,-4.2,4.2,12.6])shape(frame,'box',0xf3e4cc,x,13,-.15,.22,9.3,.2);for(const y of [8.3,13,17.7])shape(frame,'box',0xf3e4cc,0,y,-.15,25.6,.23,.2);shape(frame,'box',0xd4ba94,0,8.1,-.4,26,.35,1);}
 // Cabinet runs, large drawers, fridge and a cool daylight window.
 for(const x of [-30,-18,-6,6,18,30]){shape(root,'box',0xaac2bc,x,4,-30,11.6,8,6);shape(root,'box',0xe4ded0,x,8.2,-30,12,.35,6.4);for(const side of [-1,1]){shape(root,'box',0xbfd3ca,x+side*2.85,4,-26.93,5.4,7.2,.1);shape(root,'box',0x788e8b,x+side*2.85,5,-26.8,1.5,.13,.15);}}
 shape(root,'box',0xe4ebe5,34,8,-26,9,16,8);shape(root,'box',0xb8c8c3,34,8,-21.92,8.4,.12,.1);for(const y of [5,12])shape(root,'box',0x839a99,31.4,y,-21.7,.18,2,.18);
 const glass=shape(root,'box',0xc7e9ef,0,14,-48.6,25,9,.1);for(const x of [-12.6,0,12.6])shape(root,'box',0xfff1d9,x,14,-48.4,.3,9.5,.3);for(const y of [9.3,14,18.7])shape(root,'box',0xfff1d9,0,y,-48.4,25.5,.3,.3);
 shape(root,'box',0x8caaa8,0,8.42,-29.6,6,.15,4);shape(root,'box',0xd4e0dc,0,8.46,-29.6,5.5,.12,3.5);const faucetGeo=new TubeGeometry(new CatmullRomCurve3([new Vector3(0,8.5,-31.5),new Vector3(0,11,-31.5),new Vector3(0,11.4,-30),new Vector3(0,10.6,-29.5)]),20,.16,8,false);owned.push(faucetGeo);root.add(new Mesh(faucetGeo,mat(0xabbdbd)));
 // Table in the infield; all legs stay inside the inner road boundary.
 for(const x of [-5,5])for(const z of [-4,4])shape(root,'box',0xbda07b,x,2.7,z,.7,5.4,.7);shape(root,'box',0xd7bd91,0,5.5,0,12,.5,10);
 function bottle(x,z,color,r=.9,h=4){shape(root,'wheel',color,x,h/2,z,r,h,r);shape(root,'wheel',0xf1dfb8,x,h+.1,z,r*.72,.25,r*.72);shape(root,'box',0xf7ebcd,x,h*.5,z+r+.01,r*1.5,h*.3,.025);}
 for(const [x,z,color,r,h]of [[22,8,0x99bfc3,1.1,6],[-22,-5,0xe3bc89,1.2,5],[7,23,0xd9a7a3,1,4],[-6,-24,0xb1c39c,1.2,5]])bottle(x,z,color,r,h);
 function plate(x,z){shape(root,'wheel',0xf5eee0,x,.13,z,2.3,.22,2.3);shape(root,'wheel',0xd9dfd5,x,.26,z,2,.08,2);}
 plate(23,-8);plate(-22,9);
 for(const x of [-1,1]){const cookie=shape(root,'wheel',0xc9a06a,23+x*.8,.48,-8, .8,.22,.8);for(let j=0;j<6;j++)shape(root,'sphere',0x75523d,23+x*.8+Math.sin(j*2)*.5,.61,-8+Math.cos(j*2)*.5,.1,.04,.1);}
 for(let i=0;i<3;i++){const bread=shape(root,'sphere',0xcfac7f,-23+i*.9,.75,11,.7,.65,1.3);bread.rotation.y=.35;}
 // Cutting-board bridge deck sits below the same zero-height track surface.
 const bridgePos=trackPosition(TRACK_LENGTH*.23),bridge=new Group();bridge.position.set(bridgePos.x,-.24,bridgePos.z);bridge.rotation.y=bridgePos.heading;root.add(bridge);shape(bridge,'box',0xc6a16b,0,0,0,width*2+.6,.28,5);for(const side of [-1,1])shape(bridge,'box',0x9a7d58,side*(width+.7),.55,0,.16,1.2,5);
 // Shelf tunnel keeps a high canopy and open front for the chase camera.
 const tunnelPos=trackPosition(TRACK_LENGTH*.5),tunnel=new Group();tunnel.position.set(tunnelPos.x,0,tunnelPos.z);tunnel.rotation.y=tunnelPos.heading;root.add(tunnel);for(const side of [-1,1])shape(tunnel,'box',0xb2bfb2,side*(width+1),3.2,0,.4,6.4,5);shape(tunnel,'box',0xcbd6c5,0,6.6,0,width*2+2.5,.3,5);
 // Low peripheral details break empty space, never placed on the lane strip.
 for(let i=0;i<22;i++){const p=trackPosition(i/22*TRACK_LENGTH,(i%2?-1:1)*(width+1.3));shape(root,'sphere',0xb5bd99,p.x,.2,p.z,.22,.12,.3);}
 // Recognisable oversized kitchen silhouettes fill each viewing direction.
 for(let i=0;i<12;i++){const theta=i*Math.PI/6,x=Math.cos(theta)*25,z=Math.sin(theta)*25,g=new Group();g.position.set(x,0,z);g.rotation.y=-theta+Math.PI/2;root.add(g);
  cameraBlockers.push({x,z,r:3,height:6.6});
  if(i%4===0){ // cookie jar with rim and visible biscuits
   shape(g,'wheel',0xa9c9c5,0,2.3,0,1.7,4.6,1.7);for(const y of [.18,4.5])shape(g,'wheel',0xc5d6cd,0,y,0,1.85,.22,1.85);shape(g,'wheel',0xe9e3cf,0,4.8,0,1.9,.35,1.9);shape(g,'sphere',0xe1ba85,0,5.15,0,.35,.22,.35);for(let j=0;j<5;j++){const c=shape(g,'wheel',0xd7af75,(j%2-.5)*.9,.8+j*.67,1.5,.57,.15,.57);c.rotation.x=Math.PI/2;shape(g,'sphere',0x997245,(j%2-.5)*.9, .8+j*.67,1.65,.09,.09,.03);}
  }else if(i%4===1){ // saucepan with side handles and domed lid
   shape(g,'wheel',0xc77e75,0,1.8,0,2.4,3,2.4);shape(g,'wheel',0xe1a592,0,3.4,0,2.5,.18,2.5);shape(g,'sphere',0xe7c2ab,0,3.6,0,2.35,.35,2.35);shape(g,'sphere',0x8d7770,0,4,0,.35,.24,.35);for(const s of [-1,1])shape(g,'box',0x8f837a,s*2.6,2.7,0,1.1,.23,.65);
  }else if(i%4===2){ // milk carton with folded gable and printed panel
   shape(g,'box',0xefeee1,0,2.8,0,2.8,5.6,2.6);const roof=shape(g,'box',0x9abfcf,0,5.75,0,2.8,.8,2.7);roof.rotation.x=.18;shape(g,'box',0x89b5c8,0,2.6,1.32,2.25,2.1,.04);shape(g,'wheel',0xf7f1dd,0,4.5,1.4,.4,.06,.4).rotation.x=Math.PI/2;
  }else{ // fruit basket and leafy garnish
   shape(g,'wheel',0xbea179,0,.65,0,2.4,1.3,2.4);for(let j=0;j<7;j++){const a=j*2.4,r=.7+(j%2)*.5;shape(g,'sphere',j%2?0xd1b560:0xc87a6a,Math.cos(a)*r,1.45+(j%2)*.25,Math.sin(a)*r,.65,.65,.65);shape(g,'sphere',0x8cae81,Math.cos(a)*r+.2,2+(j%2)*.25,Math.sin(a)*r,.3,.07,.15);}
  }
 }
 // Collapse immutable props/curbs into GPU batches while preserving every local transform.
 root.updateWorldMatrix(true,true);const inverse=new Matrix4().copy(root.matrixWorld).invert(),matrix=new Matrix4(),buckets=new Map();root.traverse(m=>{if(!m.isMesh)return;const key=m.geometry.uuid+':'+m.material.uuid;if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(m);});
 for(const list of buckets.values()){if(list.length<2)continue;const batch=new InstancedMesh(list[0].geometry,list[0].material,list.length);batch.castShadow=list.some(m=>m.castShadow);batch.receiveShadow=true;list.forEach((m,i)=>{matrix.multiplyMatrices(inverse,m.matrixWorld);batch.setMatrixAt(i,matrix);m.removeFromParent();});batch.computeBoundingSphere();root.add(batch);owned.push(batch);}
 for(const side of [-1,1]){const p=trackPosition(TRACK_LENGTH*.5,side*(width+1));cameraBlockers.push({x:p.x,z:p.z,r:.65,height:6.6});}
 return{root,curve,cameraBlockers,environment,dispose(){root.removeFromParent();owned.forEach(r=>r.dispose());}};
}
