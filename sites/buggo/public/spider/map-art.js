import {AdditiveBlending,BoxGeometry,Color,CylinderGeometry,DoubleSide,ExtrudeGeometry,Group,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,MeshStandardMaterial,PlaneGeometry,ShaderMaterial,Shape,ShapeGeometry,SphereGeometry} from '../house/vendor.js';

export function createMapArt(){
 const geometries=new Set(),materials=new Map();
 const own=geometry=>(geometries.add(geometry),geometry);
 const rounded=own(new BoxGeometry(1,1,1,3,3,3)),positions=rounded.attributes.position;
 for(let i=0;i<positions.count;i++){
  const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i),cx=Math.max(-.37,Math.min(.37,x)),cy=Math.max(-.37,Math.min(.37,y)),cz=Math.max(-.37,Math.min(.37,z)),length=Math.hypot(x-cx,y-cy,z-cz)||1;
  positions.setXYZ(i,cx+(x-cx)/length*.13,cy+(y-cy)/length*.13,cz+(z-cz)/length*.13);
 }
 rounded.computeVertexNormals();
 const leafShape=new Shape();leafShape.moveTo(0,0);leafShape.bezierCurveTo(-.45,.35,-.26,1.05,0,1.55);leafShape.bezierCurveTo(.32,.95,.36,.35,0,0);
 const sailShape=new Shape();sailShape.moveTo(0,0);sailShape.lineTo(0,1.8);sailShape.quadraticCurveTo(1.3,1.1,1.15,.05);sailShape.closePath();
 const starShape=new Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.44:1;starShape[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}starShape.closePath();
 const leaf=own(new ShapeGeometry(leafShape,8)),leafVertices=leaf.attributes.position;
 for(let i=0;i<leafVertices.count;i++){const x=leafVertices.getX(i),y=leafVertices.getY(i);leafVertices.setZ(i,.16*Math.sin(y/1.55*Math.PI)*(1-Math.min(1,Math.abs(x)/.45))-.12*y*y);}
 leaf.computeVertexNormals();
 const shapes={box:rounded,rock:own(new SphereGeometry(1,9,6)),round:own(new SphereGeometry(1,16,10)),stem:own(new CylinderGeometry(1,1,1,10)),cone:own(new CylinderGeometry(.02,1,1,10)),disc:own(new CylinderGeometry(1,1,1,32)),plane:own(new PlaneGeometry(1,1)),leaf,sail:own(new ShapeGeometry(sailShape,5)),star:own(new ExtrudeGeometry(starShape,{depth:.14,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.04,bevelThickness:.035}))};
 function material(color,kind='standard'){
  const key=color+':'+kind;
  if(!materials.has(key))materials.set(key,kind==='basic'?new MeshBasicMaterial({color,fog:true}):new MeshStandardMaterial({color,roughness:kind==='pearl' ? .16 : kind==='chitin' ? .295 : kind==='gold' ? .32 : .76,metalness:kind==='gold'?.2:0,side:DoubleSide,emissive:kind==='light'?color:0,emissiveIntensity:kind==='light'?.65:0}));
  return materials.get(key);
 }
 function mesh(root,type,color,x,y,z,sx=1,sy=sx,sz=sx,kind='standard'){
  const node=new Mesh(shapes[type],material(color,kind));node.position.set(x,y,z);node.scale.set(sx,sy,sz);node.castShadow=kind!=='basic';node.receiveShadow=kind!=='basic';root.add(node);return node;
 }
 function radial(root,color,x,z,radius,glow=false,opacity=.24){
  const key='radial:'+color+':'+glow+':'+opacity;
  if(!materials.has(key))materials.set(key,new ShaderMaterial({transparent:true,depthWrite:false,...(glow?{blending:AdditiveBlending}:{}),uniforms:{uColor:{value:new Color(color)},uOpacity:{value:opacity}},vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 uColor;uniform float uOpacity; varying vec2 vUv; void main(){float r=length(vUv-.5)*2.;float a=pow(max(0.,1.-r),2.);gl_FragColor=vec4(uColor,a*uOpacity);}',toneMapped:false}));
  const node=new Mesh(shapes.plane,materials.get(key));node.position.set(x,.012,z);node.rotation.x=-Math.PI/2;node.scale.set(radius*2,radius*2,1);node.userData.baseOpacity=opacity;
  node.renderOrder=glow?4:2;root.add(node);return node;
 }
 function moving(root,kind,phase=0){const group=new Group();group.userData.mapMotion={kind,phase};root.add(group);return group;}
 function batch(root){
  root.updateMatrixWorld(true);const inverse=new Matrix4().copy(root.matrixWorld).invert(),buckets=new Map(),sources=[];
  root.traverse(node=>{
   if(!node.isMesh||node.isInstancedMesh||node.material.transparent||node.material.isShaderMaterial||node.userData.noBatch)return;
   for(let p=node.parent;p&&p!==root;p=p.parent)if(p.userData.mapMotion||p.userData.mapDetail||p.userData.mapIsland)return;
   if(node.userData.mapMotion)return;
   const key=node.geometry.uuid+node.material.uuid;
   if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(node);sources.push(node);
  });
  for(const nodes of buckets.values()){
   const instanced=new InstancedMesh(nodes[0].geometry,nodes[0].material,nodes.length);
   instanced.castShadow=nodes.some(node=>node.castShadow);instanced.receiveShadow=nodes.some(node=>node.receiveShadow);
   nodes.forEach((node,i)=>instanced.setMatrixAt(i,new Matrix4().multiplyMatrices(inverse,node.matrixWorld)));
   instanced.instanceMatrix.needsUpdate=true;instanced.computeBoundingSphere();instanced.computeBoundingBox();root.add(instanced);
  }
  for(const node of sources)node.removeFromParent();
 }
 function release(root){root.traverse(node=>{if(node.isInstancedMesh)node.dispose();});}
 return {shapes,own,material,mesh,radial,moving,batch,release,dispose(){geometries.forEach(geometry=>geometry.dispose());materials.forEach(material=>material.dispose());geometries.clear();materials.clear();}};
}
