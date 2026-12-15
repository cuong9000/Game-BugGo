import {circuitSurface,dressCircuit} from './night-circuit.js';
import {Group,Mesh,MeshBasicMaterial,BufferGeometry,Float32BufferAttribute,CatmullRomCurve3,Vector3,CubeTexture,SRGBColorSpace,TubeGeometry,Shape,ExtrudeGeometry,InstancedMesh,Matrix4} from '../house/vendor.js';
import {TRACK_LENGTH,trackPosition,RACE_CONFIG} from './combat-racing.js';

export function createKitchenTrack(world,{shape,geo,mat}){
 const owned=[],root=new Group(),cameraBlockers=[];world.add(root);const width=RACE_CONFIG.roadHalfWidth,segments=256;
 const environment=new CubeTexture(Array.from({length:6},(_,i)=>{const c=document.createElement('canvas');c.width=c.height=32;const paint=c.getContext('2d'),gradient=paint.createLinearGradient(0,0,0,32);gradient.addColorStop(0,i===2?'#ffdfa7':'#7183cc');gradient.addColorStop(1,i===3?'#230e2a':'#23345d');paint.fillStyle=gradient;paint.fillRect(0,0,32,32);return c;}));environment.colorSpace=SRGBColorSpace;environment.needsUpdate=true;owned.push(environment);
 const block=new Shape();block.moveTo(-.43,-.5);block.lineTo(.43,-.5);block.quadraticCurveTo(.5,-.5,.5,-.43);block.lineTo(.5,.43);block.quadraticCurveTo(.5,.5,.43,.5);block.lineTo(-.43,.5);block.quadraticCurveTo(-.5,.5,-.5,.43);block.lineTo(-.5,-.43);block.quadraticCurveTo(-.5,-.5,-.43,-.5);const softBox=new ExtrudeGeometry(block,{depth:.88,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:1,curveSegments:2,steps:1});softBox.translate(0,0,-.44);owned.push(softBox);const primitive=shape;shape=(...args)=>{const m=primitive(...args);if(args[1]==='box')m.geometry=softBox;m.castShadow=args[5]!==.1;m.receiveShadow=true;return m;};
 const curve=new CatmullRomCurve3(Array.from({length:32},(_,i)=>{const p=trackPosition(i*TRACK_LENGTH/32);return new Vector3(p.x,p.y,p.z);}),true,'centripetal');
 const roadMat=circuitSurface(owned);
 // Closed indexed ribbon uses the very same world samples and lateral lanes as gameplay.
 const positions=[],uv=[],indices=[];for(let i=0;i<=segments;i++)for(const lane of [-width,width]){const p=trackPosition(i/segments*TRACK_LENGTH,lane);positions.push(p.x,p.y+.1,p.z);uv.push(lane<0?0:1,i/segments*12);}
 for(let i=0;i<segments;i++){const a=i*2;indices.push(a,a+2,a+1,a+1,a+2,a+3);}const roadGeo=new BufferGeometry();roadGeo.setAttribute('position',new Float32BufferAttribute(positions,3));roadGeo.setAttribute('uv',new Float32BufferAttribute(uv,2));roadGeo.setIndex(indices);roadGeo.computeVertexNormals();owned.push(roadGeo);
 const road=new Mesh(roadGeo,roadMat);road.receiveShadow=true;root.add(road);
 const edgeMat=mat(0x1a213d);for(const lane of [-width,width]){const sideGeo=new TubeGeometry(new CatmullRomCurve3(Array.from({length:64},(_,i)=>{const p=trackPosition(i/64*TRACK_LENGTH,lane);return new Vector3(p.x,p.y-.02,p.z);}),true),128,.16,5,true);owned.push(sideGeo);const edge=new Mesh(sideGeo,edgeMat);edge.receiveShadow=true;root.add(edge);}
 for(let i=0;i<96;i++){for(const side of [-1,1]){const p=trackPosition(i/96*TRACK_LENGTH,side*(width+.12)),curb=shape(root,'box',i%4<2?0xff561e:0x151327,p.x,p.y+.19,p.z,.34,.25,TRACK_LENGTH/96*1.03);curb.rotation.y=p.heading;curb.castShadow=true;}}
 dressCircuit(root,owned,shape,geo);
 const start=new Group(),origin=trackPosition(0);start.position.set(origin.x,0,origin.z);start.rotation.y=origin.heading;root.add(start);
 const den=new Group();den.position.set(-width-2,0,1.8);start.add(den);
 shape(den,'sphere',0x612f2a,0,1.05,0,1.5,1.2,.65);shape(den,'sphere',0x130d1c,0,.95,.58,.98,.9,.06);
 for(const side of [-1,1])shape(den,'cheese',0xffb815,side*1.2,.4,.9,.9,.9,.9);
 // Global scale is large enough that neither the floor edge nor an empty sky leaks into the chase view.
 shape(root,'box',0x21213b,0,-.45,0,120,.4,120);
 shape(root,'box',0x233059,0,10,-49,110,20,.5);shape(root,'box',0x20305e,-49,10,0,.5,20,100);shape(root,'box',0x233059,49,10,0,.5,20,100);shape(root,'box',0x1e2446,0,10,49,100,20,.5);
 shape(root,'box',0x100f27,0,21,0,110,.4,110);
 // Cabinet runs and fridge.
 for(const x of [-30,-18,-6,6,18,30]){shape(root,'box',0x1e2548,x,4,-30,11.6,8,6);shape(root,'box',0x746081,x,8.2,-30,12,.35,6.4);for(const side of [-1,1]){shape(root,'box',0x303e65,x+side*2.85,4,-26.93,5.4,7.2,.1);shape(root,'box',0x788e8b,x+side*2.85,5,-26.8,1.5,.13,.15);}}
 shape(root,'box',0x415a78,34,8,-26,9,16,8);shape(root,'box',0xb8c8c3,34,8,-21.92,8.4,.12,.1);for(const y of [5,12])shape(root,'box',0x839a99,31.4,y,-21.7,.18,2,.18);
 shape(root,'box',0x8caaa8,0,8.42,-29.6,6,.15,4);shape(root,'box',0xd4e0dc,0,8.46,-29.6,5.5,.12,3.5);const faucetGeo=new TubeGeometry(new CatmullRomCurve3([new Vector3(0,8.5,-31.5),new Vector3(0,11,-31.5),new Vector3(0,11.4,-30),new Vector3(0,10.6,-29.5)]),20,.16,8,false);owned.push(faucetGeo);root.add(new Mesh(faucetGeo,mat(0xabbdbd)));
 // Table in the infield; all legs stay inside the inner road boundary.
 for(const x of [-5,5])for(const z of [-4,4])shape(root,'box',0x462b3b,x,2.7,z,.7,5.4,.7);shape(root,'box',0x844030,0,5.5,0,12,.5,10);
 function bottle(x,z,color,r=.9,h=4){shape(root,'wheel',color,x,h/2,z,r,h,r);shape(root,'wheel',0xf1dfb8,x,h+.1,z,r*.72,.25,r*.72);}
 for(const [x,z,color,r,h]of [[22,8,0x157188,1.1,6],[-22,-5,0xe3bc89,1.2,5],[7,23,0xd9a7a3,1,4],[-6,-24,0xb1c39c,1.2,5]])bottle(x,z,color,r,h);
 function plate(x,z){shape(root,'wheel',0xf5eee0,x,.13,z,2.3,.22,2.3);shape(root,'wheel',0xd9dfd5,x,.26,z,2,.08,2);}
 plate(23,-8);plate(-22,9);
 for(const x of [-1,1]){const cookie=shape(root,'wheel',0xc9a06a,23+x*.8,.48,-8, .8,.22,.8);for(let j=0;j<6;j++)shape(root,'sphere',0x75523d,23+x*.8+Math.sin(j*2)*.5,.61,-8+Math.cos(j*2)*.5,.1,.04,.1);}
 for(let i=0;i<3;i++){const bread=shape(root,'sphere',0xcfac7f,-23+i*.9,.75,11,.7,.65,1.3);bread.rotation.y=.35;}
 // Cutting-board bridge deck sits below the same zero-height track surface.
 const bridgePos=trackPosition(TRACK_LENGTH*.23),bridge=new Group();bridge.position.set(bridgePos.x,-.24,bridgePos.z);bridge.rotation.y=bridgePos.heading;root.add(bridge);shape(bridge,'box',0xc6a16b,0,0,0,width*2+.6,.28,5);for(const side of [-1,1])shape(bridge,'box',0x9a7d58,side*(width+.7),.55,0,.16,1.2,5);
 // Shelf tunnel keeps a high canopy and open front for the chase camera.
 const tunnelPos=trackPosition(TRACK_LENGTH*.5),tunnel=new Group();tunnel.position.set(tunnelPos.x,0,tunnelPos.z);tunnel.rotation.y=tunnelPos.heading;root.add(tunnel);for(const side of [-1,1])shape(tunnel,'box',0x29234a,side*(width+1),3.2,0,.4,6.4,5);shape(tunnel,'box',0x282340,0,6.6,0,width*2+2.5,.3,5);
 // Low peripheral details break empty space, never placed on the lane strip.
 for(let i=0;i<22;i++){const p=trackPosition(i/22*TRACK_LENGTH,(i%2?-1:1)*(width+1.3));shape(root,'sphere',0xe5a34a,p.x,.2,p.z,.22,.12,.3);}
 // Recognisable oversized kitchen silhouettes fill each viewing direction.
 for(let i=0;i<12;i++){const theta=i*Math.PI/6,x=Math.cos(theta)*25,z=Math.sin(theta)*25,g=new Group();g.position.set(x,0,z);g.rotation.y=-theta+Math.PI/2;root.add(g);
  cameraBlockers.push({x,z,r:3,height:6.6});
  if(i%4===0){ // cookie jar with rim and visible biscuits
   shape(g,'wheel',0x135a77,0,2.3,0,1.7,4.6,1.7);for(const y of [.18,4.5])shape(g,'wheel',0xc5d6cd,0,y,0,1.85,.22,1.85);shape(g,'wheel',0xe9e3cf,0,4.8,0,1.9,.35,1.9);shape(g,'sphere',0xe1ba85,0,5.15,0,.35,.22,.35);for(let j=0;j<5;j++){const c=shape(g,'wheel',0xd7af75,(j%2-.5)*.9,.8+j*.67,1.5,.57,.15,.57);c.rotation.x=Math.PI/2;shape(g,'sphere',0x997245,(j%2-.5)*.9, .8+j*.67,1.65,.09,.09,.03);}
  }else if(i%4===1){ // saucepan with side handles and domed lid
   shape(g,'wheel',0xb72232,0,1.8,0,2.4,3,2.4);shape(g,'wheel',0xe1a592,0,3.4,0,2.5,.18,2.5);shape(g,'sphere',0xe7c2ab,0,3.6,0,2.35,.35,2.35);shape(g,'sphere',0x8d7770,0,4,0,.35,.24,.35);for(const s of [-1,1])shape(g,'box',0x8f837a,s*2.6,2.7,0,1.1,.23,.65);
  }else if(i%4===2){ // milk carton with folded gable and printed panel
   shape(g,'box',0xefeee1,0,2.8,0,2.8,5.6,2.6);const roof=shape(g,'box',0x3689bb,0,5.75,0,2.8,.8,2.7);roof.rotation.x=.18;shape(g,'box',0x89b5c8,0,2.6,1.32,2.25,2.1,.04);shape(g,'wheel',0xf7f1dd,0,4.5,1.4,.4,.06,.4).rotation.x=Math.PI/2;
  }else{ // fruit basket and leafy garnish
   shape(g,'wheel',0xbea179,0,.65,0,2.4,1.3,2.4);for(let j=0;j<7;j++){const a=j*2.4,r=.7+(j%2)*.5;shape(g,'sphere',j%2?0xd1b560:0xc87a6a,Math.cos(a)*r,1.45+(j%2)*.25,Math.sin(a)*r,.65,.65,.65);shape(g,'sphere',0x8cae81,Math.cos(a)*r+.2,2+(j%2)*.25,Math.sin(a)*r,.3,.07,.15);}
  }
 }
 // Collapse immutable props/curbs into GPU batches while preserving every local transform.
 root.updateWorldMatrix(true,true);const inverse=new Matrix4().copy(root.matrixWorld).invert(),matrix=new Matrix4(),buckets=new Map();root.traverse(m=>{if(!m.isMesh)return;const key=m.geometry.uuid+':'+(m.material.map?m.material.uuid:m.material.type);if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(m);});
 for(const list of buckets.values()){if(list.length<2)continue;const base=list[0].material;
  const finish=base.map?base:base.isMeshBasicMaterial?new MeshBasicMaterial({toneMapped:false}):mat(0xffffff);
  if(finish!==base&&finish.isMeshBasicMaterial)owned.push(finish);
  const batch=new InstancedMesh(list[0].geometry,finish,list.length);batch.castShadow=list.some(m=>m.castShadow);batch.receiveShadow=true;list.forEach((m,i)=>{matrix.multiplyMatrices(inverse,m.matrixWorld);batch.setMatrixAt(i,matrix);if(!base.map)batch.setColorAt(i,m.material.color);m.removeFromParent();});batch.computeBoundingSphere();root.add(batch);owned.push(batch);}
 for(const side of [-1,1]){const p=trackPosition(TRACK_LENGTH*.5,side*(width+1));cameraBlockers.push({x:p.x,z:p.z,r:.65,height:6.6});}
 return{root,curve,cameraBlockers,environment,dispose(){root.removeFromParent();owned.forEach(r=>r.dispose());}};
}
