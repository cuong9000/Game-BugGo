import {
  BoxGeometry, CanvasTexture, Color, CylinderGeometry, DirectionalLight, Group,
  InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D,
  PlaneGeometry, SphereGeometry, SRGBColorSpace, Vector3
} from './vendor.js';

function randomStream(){
  let seed=731;
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
}

// Distant ridges live on the sky plane. The foreground trees, shrine,
// stepped platform and lanterns are solid geometry closer to the camera.
function moonSky(){
  const canvas=document.createElement('canvas');canvas.width=3072;canvas.height=1024;
  const c=canvas.getContext('2d'),rand=randomStream();
  const gradient=c.createLinearGradient(0,0,0,1024);
  for(const [at,tint] of [[0,'#101041'],[.25,'#402f87'],[.49,'#5655aa'],[.67,'#c67baa'],[.78,'#ffb499'],[1,'#22768b']])gradient.addColorStop(at,tint);
  c.fillStyle=gradient;c.fillRect(0,0,3072,1024);
  for(let i=0;i<1280;i++){
    const x=rand()*3072,y=rand()*621,r=.4+rand()*1.6;
    c.fillStyle='rgba(183,234,255,'+(.12+rand()*.66)+')';
    c.beginPath();c.arc(x,y,r,0,7);c.fill();
    if(i%19===0){
      const size=3+3*r;
      c.fillStyle=i%2?'#ffeca5':'#c6f9ff';
      c.beginPath();c.moveTo(x,y-size);
      c.quadraticCurveTo(x,y,x+size*.67,y);c.quadraticCurveTo(x,y,x,y+size);
      c.quadraticCurveTo(x,y,x-size*.67,y);c.quadraticCurveTo(x,y,x,y-size);
      c.fill();
    }
  }
  function ridge(y,h,color,phase){
    c.fillStyle=color;c.beginPath();c.moveTo(0,1024);
    for(let x=0;x<=3100;x+=6){
      const hill=Math.pow(Math.abs(Math.cos(x*.009+phase)*.68+Math.cos(x*.022+phase)*.29),.63);
      c.lineTo(x,y-h*hill+rand()*6);
    }
    c.lineTo(3100,1024);c.fill();
  }
  ridge(676,295,'#66549a',.26);ridge(751,293,'#51458a',1.77);
  for(let j=0;j<5;j++){
    const x=930+342*j;
    const g=c.createLinearGradient(x,515,x,827);g.addColorStop(0,'#71e2d27d');g.addColorStop(1,'#9afcff00');
    c.fillStyle=g;
    for(let k=0;k<9;k++)c.fillRect(x+rand()*63,534+rand()*28,2+rand()*11,263);
  }
  const mist=c.createLinearGradient(0,459,0,810);
  mist.addColorStop(0,'#ffaadb00');mist.addColorStop(1,'#ffafaaa1');
  c.fillStyle=mist;c.fillRect(0,459,3072,389);
  ridge(817,198,'#273e71',3.5);ridge(925,147,'#142751',2.2);
  const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;
  return texture;
}

function moonMap(){
  const c=document.createElement('canvas');c.width=c.height=512;
  const ctx=c.getContext('2d'),light=ctx.createRadialGradient(256,256,0,256,256,256);
  for(const [at,color] of [[0,'#fffce0'],[.29,'#ffe99c'],[.3,'#ffc774'],[.31,'#ffb87392'],[.43,'#ff85a842'],[1,'#e554af00']])light.addColorStop(at,color);
  ctx.fillStyle=light;ctx.fillRect(0,0,512,512);
  ctx.fillStyle='#db794c2d';
  for(const [x,y,r] of [[209,264,14],[221,220,21],[264,297,17],[297,231,9],[248,212,8]]){
    ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
  }
  const texture=new CanvasTexture(c);texture.colorSpace=SRGBColorSpace;return texture;
}

export function createHuntTemple(root){
  const scene=new Group();scene.name='night-temple';root.add(scene);
  const sky=new Mesh(new PlaneGeometry(40,13),new MeshBasicMaterial({map:moonSky(),toneMapped:false}));
  const moon=new Mesh(new PlaneGeometry(6,6),new MeshBasicMaterial({map:moonMap(),transparent:true,depthWrite:false,toneMapped:false}));
  moon.position.set(3.9,3.15,.1);scene.add(sky,moon);
  const rim=new DirectionalLight(0x96cbff,2.1);rim.position.set(5,4,-4);root.add(rim,rim.target);
  const rock=new MeshStandardMaterial({roughness:.83}),lamp=new MeshBasicMaterial({toneMapped:false});
  const shapes={block:[new BoxGeometry(),rock],leaf:[new SphereGeometry(1,8,5),rock],
    shard:[new CylinderGeometry(.018,1,1,6),rock],edge:[new BoxGeometry(),lamp],
    bead:[new SphereGeometry(1,8,6),lamp],stone:[new CylinderGeometry(.91,1,1,12),rock]};
  const pose=new Object3D(),tint=new Color(),rand=randomStream();
  function cluster(draw){
    const group=new Group(),batch=new Map();scene.add(group);
    function put(kind,color,x,y,z,w,h=w,d=w,rz=0,ry=0,rx=0){
      pose.position.set(x,y,z);pose.rotation.set(rx,ry,rz,'ZXY');pose.scale.set(w,h,d);pose.updateMatrix();
      if(!batch.has(kind))batch.set(kind,[]);
      batch.get(kind).push([pose.matrix.clone(),color]);
    }
    draw(put);
    for(const [kind,items] of batch){
      const mesh=new InstancedMesh(...shapes[kind],items.length);
      items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,tint.setHex(color));});
      group.add(mesh);
    }
    return group;
  }
  const cyan=0x47ffdc,night=0x101c39,blue=0x223960,stone=0x416589,gold=0xd58727;
  function leaves(put,x,y,z,scale){
    for(let j=0;j<9;j++){
      const a=j*.407-1.61,l=scale*(.56+rand()*.68);
      put('leaf',[0x065159,0x05605a,0x0a8870,0x12384d][j%4],x-Math.sin(a)*l*.64,y+Math.cos(a)*l*.64,z+j*.018,l*.226,l*.816,.116,a);
      put('leaf',0x35a48b,x-Math.sin(a)*l*.61,y+Math.cos(a)*l*.61,z+j*.018+.107,.022,l*.51,.014,a);
    }
  }
  // Coral flowers and the lanterns frame the lane without blocking a target.
  function blossom(put,x,y,z,r){
    for(let i=0;i<5;i++){
      const angle=i*Math.PI*.4;
      put('leaf',i%2?0xff577a:0xff86ad,x-Math.sin(angle)*r*.57,y+Math.cos(angle)*r*.57,z,r*.373,r*.548,r*.27,angle);
    }
    put('bead',0xffd357,x,y,z+r*.23,r*.405);
    put('bead',0xfff3bc,x-r*.092,y+r*.094,z+r*.55,r*.12);
  }
  const sides=[-1,1].map(sign=>cluster(put=>{
    // Buttresses with inset jade channels and suspended fire baskets.
    put('block',night,0,-2.08,0,1.13,7.52,1);
    for(let j=0;j<7;j++){
      const y=-4.94+j*.98;
      put('block',j%2?blue:0x264664,0,y,.22,1.27,.913,.97,0,sign*.08);
      for(const s of [-1,1])put('block',stone,s*.48,y,.73,.121,.832,.13);
      put('block',night,0,y,.749,.466,.472,.08,.785);
      put('edge',cyan,0,y,.812,.22,.22,.072,.785);
    }
    for(const y of [1.85,1.54,-1.48,-4.5]){
      put('block',night,0,y,0,1.79,.32,1.69);
      put('block',gold,0,y+.11,.038,1.85,.116,1.75);
    }
    put('stone',0x1a303e,0,2.06,0,.68,.29,.68);
    for(let j=-1;j<=1;j++)put('shard',0x1dacac,j*.259,2.545,0,.214,j===0?1.257:.828,.214,-j*.26);
    put('bead',cyan,0,2.649,.207,.109,.394,.084);
    for(let j=0;j<6;j++){
      const x=sign*(j*.684+.67);
      put('block',night,x,-1.016,-.25,.786,10.83,.559,-sign*.132);
      leaves(put,x,-3.86+rand()*1.587,1,1.09);
    }
    for(let j=0;j<16;j++){
      const x=sign*(rand()*4.3-1.84),y=4.984+rand()*1.42;
      put('leaf',0x0c2437,x,y,-.1,1.317,1.16,.413);
      const k=3+Math.floor(rand()*6);
      for(let p=0;p<k;p++)put('leaf',p%2?0x0d5360:0x0b3b51,x+.176*Math.sin(p),y-p*.281,.435,.151,.317,.095,p%2?.591:-.57);
    }
    leaves(put,-sign*.54,-4.02,1.24,1.42);
    leaves(put,sign*.287,1.93,.238,.68);
  }));
  // Keep the hanging lamps and flowers round when columns narrow in portrait.
  const ornaments=[-1,1].map(sign=>cluster(put=>{
    const lx=-sign*1.16;
    put('block',night,lx,4.927,.364,.052,3.151,.087);
    put('bead',0xff5949,lx,3.18,.43,.385,.396,.315);
    put('bead',0xffab31,lx,3.18,.522,.321,.369,.275);
    put('bead',0xffdc66,lx,3.18,.583,.207,.338,.246);
    for(const s of [-1,1])put('bead',night,lx+s*.067,3.189,.831,.024,.048,.016);
    for(const s of [-1,1])put('bead',0xff6f57,lx+s*.123,3.139,.805,.042,.025,.016);
    put('bead',night,lx,3.129,.829,.027,.018,.015);
    for(const y of [2.834,3.538])put('block',gold,lx,y,.424,.559,.105,.473);
    put('block',0xdb2c44,lx,2.56,.476,.089,.444,.103);
    blossom(put,-sign*.35,2.17,.817,.244);
    blossom(put,sign*.163,2.113,.79,.149);
    blossom(put,-sign*.42,-3.78,1.72,.327);
    blossom(put,-sign*1.02,-3.935,1.742,.187);
    blossom(put,sign*.254,-3.647,1.73,.206);
    if(sign>0){
      blossom(put,-1.71,5.284,.791,.25);
      blossom(put,-1.24,4.919,.768,.149);
    }
  }));
  const deck=cluster(put=>{
    for(let k=-13;k<=13;k++){
      const x=k*1.432,y=-5.474+Math.sin(k*2.19)*.108;
      put('block',night,x,y-.29,.02,1.398,2.83,1.39,0,0,.28);
      put('block',blue,x,y+.862,.033,1.413,.524,1.698,0,0,.28);
      put('block',stone,x,y+1.106,.057,1.392,.127,1.676,0,0,.28);
      put('edge',0x24cebf,x,y+.829,.908,1.207,.047,.072);
      if(Math.abs(k)>1)leaves(put,x,y+.89,-.566,.65+rand()*.48);
    }
  });
  const altar=cluster(put=>{
    for(const [y,r,h,color] of [[-.88,2.48,1.52,night],[-.39,2.61,.15,gold],[-.226,2.69,.194,blue],[-.075,2.59,.131,stone],[.011,2.37,.066,night]]){
      put('stone',color,0,y,0,r,h,r*.71,0,0,.238);
    }
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,x=1.93*Math.sin(a),z=1.314*Math.cos(a);
      put('edge',i%3===0?0xffda60:cyan,x,.092-.226*z,z,.612,.053,.114,0,a,.21);
    }
  });
  const glow=cluster(put=>{
    for(let j=0;j<85;j++)put('bead',j%3?0x7fffc5:0xffd651,rand()*22-11,rand()*8-4,.13,.009+rand()*.027);
  });
  const forward=new Vector3();
  function draw(camera,size,time,heroX,feetY,preview){
    const w=size.width/size.height,depth=12;
    camera.getWorldDirection(forward);
    const unit=depth*Math.tan(camera.fov*Math.PI/360)/6;
    scene.quaternion.copy(camera.quaternion);
    scene.position.copy(camera.position).addScaledVector(forward,depth);
    scene.scale.setScalar(unit);
    sky.scale.x=Math.max(1,w*.33);
    moon.position.x=Math.min(4.39,w*(preview && w<=1.05 ? 3.57 : 2.58));
    moon.position.y=preview && w<=1.05 ? -.16 : 3.36;
    const spread=5.49*w*Math.max(.84,1-.69*unit/depth);
    sides[0].position.x=-spread;sides[1].position.x=spread;
    const columnWidth=Math.min(1,.66*w+.109);
    for(let i=0;i<sides.length;i++){
      sides[i].scale.x=columnWidth;
      const ornamentWidth=Math.max(.81,columnWidth);
      ornaments[i].scale.x=ornamentWidth;
      ornaments[i].position.x=sides[i].position.x+(i?1:-1)*(ornamentWidth-columnWidth)*1.14;
    }
    const z=1.35,ratio=1-z*unit/depth;
    altar.position.set((heroX-.5)*12*w*ratio,(.5-feetY)*12*ratio,z);
    altar.scale.setScalar(ratio*(preview?Math.min(2.13,w*2.13):Math.min(1.14,w*1.849)));
    deck.position.y=preview?-.32:-.126;
    glow.position.y=Math.sin(time*.71)*.19;
    glow.position.x=Math.cos(time*.44)*.26;
  }
  return {draw};
}
