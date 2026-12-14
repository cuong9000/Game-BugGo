import {Group,Mesh,MeshStandardMaterial,MeshBasicMaterial,Shape,ExtrudeGeometry,
  TorusGeometry,SphereGeometry,PlaneGeometry} from "./vendor.js";

// Project the bevelled sign beneath the DOM lettering for crisp Vietnamese text.
export function woodPlaque() {
  const outline = new Shape().moveTo(-1.34,-.46).lineTo(1.34,-.46)
    .quadraticCurveTo(1.46,-.46,1.46,-.32).lineTo(1.46,.32)
    .quadraticCurveTo(1.46,.46,1.34,.46).lineTo(-1.34,.46)
    .quadraticCurveTo(-1.46,.46,-1.46,.32).lineTo(-1.46,-.32)
    .quadraticCurveTo(-1.46,-.46,-1.34,-.46).closePath();
  const geometry=new ExtrudeGeometry(outline,{depth:.085,bevelThickness:.045,bevelSize:.048,bevelSegments:4});
  geometry.translate(0,0,-.13);
  return new Mesh(geometry,new MeshStandardMaterial({name:"BugGO wood",color:0xffd08a,roughness:.72}));
}

export function medallion(probe) {
  const root=new Group();
  function piece(geometry,color,z,options={}) {
    const mesh=new Mesh(geometry,new MeshStandardMaterial({color,...options}));
    mesh.position.z=z;
    mesh.castShadow=true;
    root.add(mesh);
    return mesh;
  }
  const metal={metalness:.82,roughness:.29,envMap:probe,envMapIntensity:1.55};
  piece(new TorusGeometry(.647,.085,14,64),0xffcc64,0,metal);
  piece(new TorusGeometry(.57,.022,8,64),0xffefae,.049,metal);
  const enamel=piece(new SphereGeometry(.608,48,28),0x65c239,.005,
    {roughness:.27,envMap:probe,envMapIntensity:.33,emissive:0x71dd36,emissiveIntensity:.14});
  enamel.scale.z=.29;
  const shape=new Shape().moveTo(-.155,-.26).quadraticCurveTo(-.155,-.346,-.064,-.29)
    .lineTo(.307,-.055).quadraticCurveTo(.39,0,.307,.055)
    .lineTo(-.064,.29).quadraticCurveTo(-.155,.346,-.155,.26).closePath();
  piece(new ExtrudeGeometry(shape,{depth:.045,bevelSize:.018,bevelThickness:.018,bevelSegments:4}),0xfff4cd,.163,
    {roughness:.4,emissive:0xfff5cd,emissiveIntensity:.33});
  return {root,enamel};
}

// Trace the official alpha silhouette at sign scale and extrude a rounded
// honey-coloured return. The original artwork supplies the front lettering.
export function brand(texture) {
  const root=new Group(), w=240, h=Math.round(w*texture.image.height/texture.image.width);
  const canvas=document.createElement("canvas");
  canvas.width=w; canvas.height=h;
  const ctx=canvas.getContext("2d");
  ctx.drawImage(texture.image,0,0,w,h);
  const data=ctx.getImageData(0,0,w,h).data;
  const solid=(x,y)=>x>=0&&x<w&&y>=0&&y<h&&data[4*(x+y*w)+3]>120;
  const edges=new Map(),stride=w+1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(solid(x,y)){
    const p=x+y*stride;
    if(!solid(x,y-1))edges.set(p,p+1);
    if(!solid(x+1,y))edges.set(p+1,p+1+stride);
    if(!solid(x,y+1))edges.set(p+1+stride,p+stride);
    if(!solid(x-1,y))edges.set(p+stride,p);
  }
  const width=3.86,unit=width/w;
  const rim=new MeshStandardMaterial({color:0xffcd69,roughness:.39});
  while(edges.size){
    const first=edges.keys().next().value, points=[];
    let p=first;
    while(edges.has(p)){
      points.push([((p%stride)-w/2)*unit,(h/2-Math.floor(p/stride))*unit]);
      const next=edges.get(p); edges.delete(p);p=next;
    }
    if(points.length<24||p!==first)continue;
    const shape=new Shape();
    const avg=(i,k)=>[0,1,2,3,4].reduce((n,j)=>n+points[(i+j)%points.length][k],0)/5;
    shape.moveTo(avg(0,0),avg(0,1));
    for(let i=4;i<points.length;i+=4)shape.lineTo(avg(i,0),avg(i,1));
    shape.closePath();
    const side=new Mesh(new ExtrudeGeometry(shape,{depth:.16,bevelThickness:.034,bevelSize:.034,bevelSegments:3}),rim);
    side.castShadow=true;
    root.add(side);
  }
  const front=new Mesh(new PlaneGeometry(width,h*unit),new MeshBasicMaterial({map:texture,alphaTest:.38,toneMapped:false}));
  front.position.z=.199;
  root.add(front);
  return root;
}
