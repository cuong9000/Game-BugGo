import {mascotColors as face,mascotSmile} from '../house/mascot-details.js';
import {CatmullRomCurve3,Group,Mesh,SphereGeometry,TubeGeometry,Vector3} from '../house/vendor.js';

// A shallow silk hammock behind each target. Batch the strands into one draw.
export function createHammock(art){
 const web=new Group();
 const spokes=8;
 const point=(i,r)=>{
  const a=(i/spokes-.5)*3.64;
  return new Vector3(Math.sin(a)*r,-Math.cos(a)*r*.69-.05,-.36);
 };
 const silk=strands(art,web);
 for(let i=0;i<=spokes;i++){
  silk(point(i,.22),point(i,.95));
  if(i)for(const r of [.57,.75,.93]){
   const mid=point(i-.5,r*.91);
   silk(point(i-1,r),mid);silk(mid,point(i,r));
  }
 }
 art.batch(web);
 return web;
}

function strands(art,web){
 const up=new Vector3(0,1,0);
 return function silk(a,b,r=.009){
  const d=b.clone().sub(a),p=a.clone().lerp(b,.5);
  const strand=art.mesh(web,'stem',0xd8ffff,p.x,p.y,p.z,r,d.length()+r,r,'basic');
  strand.quaternion.setFromUnitVectors(up,d.normalize());
 };
}

// The raised front leg holds a small eight-spoke web in the house portrait.
export function createPortraitWeb(art){
 const web=new Group(),silk=strands(art,web);
 const hub=new Vector3(.544,-.204,.354);
 function point(i,r){
  const a=(i+.18)*Math.PI/4;
  return new Vector3(hub.x+.213*r*Math.cos(a),hub.y+.143*r*Math.sin(a),hub.z-.109*r*Math.sin(a));
 }
 for(let i=0;i<8;i++){
  silk(hub,point(i,1),.0045);
  for(const radius of [.31,.65,1]){
   const mid=point(i+.5,radius*.872);
   silk(point(i,radius),mid,.0035);
   silk(mid,point(i+1,radius),.0035);
  }
 }
 silk(new Vector3(.69,.137,.069),point(1,1),.005);
 art.batch(web);
 return web;
}

// Model space faces +Z. Only visual pivots move, never the puzzle targets.
export function createCreatureKit(art){
 const shell=art.own(new SphereGeometry(1,30,20));
 const tube=(points,r)=>art.own(new TubeGeometry(new CatmullRomCurve3(points.map(p=>new Vector3(...p))),16,r,8,false));
 const legs=Array.from({length:4},(_,i)=>tube([
  [0,0,0],[.117,.086+i*.011,0],[.206,.079+i*.017,.028],
  [.312,-.036+i*.01,.087],[.379,-.212,.132+i*.013]
 ],.052));
 const grin=art.own(mascotSmile());
 // Latitude bands on the rounded abdomen match the striping of the house spider.
 const bands=[0,.54,.96,1.32,1.62,1.98,2.35,Math.PI];
 const abdomen=[0x9e4529,0xc66634,0xde803a,0xb45a35,0xec8a42,0xbc5a31,0xe48139].map((color,i)=>({
  geo:art.own(new SphereGeometry(1,32,6,0,Math.PI*2,bands[i],bands[i+1]-bands[i])),color
 }));
 const feeler=tube([[0,0,0],[.038,.09,.01],[.125,.12,.015]],.009);
 function put(parent,geo,color,x,y,z,kind='standard'){
  const m=new Mesh(geo,art.material(color,kind));
  m.position.set(x,y,z);parent.add(m);return m;
 }
 function oval(parent,color,x,y,z,sx,sy,sz,kind='standard'){
  const m=put(parent,sx>.12?shell:art.shapes.round,color,x,y,z,kind);
  m.scale.set(sx,sy,sz);return m;
 }
 return function character(type,color){
  const group=new Group(),refs={legs:[],pupils:[],wings:[],eyes:[]};
  const spider=type==='Spider',gold=type==='GoldenFly';
  const coat=color??(spider?face.spider:gold?0xffc324:0x20b5b2);
  const dark=spider?0x893813:gold?0x91450f:0x154569;
  if(spider){
   const rear=new Group();group.add(rear);
   rear.position.set(-.097,.115,-.188);
   rear.rotation.set(.893,0,-.25);
   for(const {geo,color} of abdomen)put(rear,geo,color,0,0,0,'chitin').scale.set(.415,.401,.361);
   oval(group,coat,.025,.046,.151,.365,.334,.304,'chitin');
   for(const s of [-1,1]){
    for(let i=0;i<4;i++){
     const pivot=new Group();group.add(pivot);
     pivot.position.set(s*(.192+.025*i),-.047+.048*i,.142-.082*i);
     const raised=s===1&&i===3;
     const rest=s*(i-1.5)*.238+(raised ? .248 : 0);
     pivot.rotation.z=rest;
     pivot.scale.set(s*(.86+i*.048),1,1);
     const limb=put(pivot,legs[i],face.arch,0,0,0,'chitin');
     limb.castShadow=true;
     oval(pivot,face.foot,.379,-.213,.132+i*.013,.064,.085,.069,'chitin').rotation.z=.394;
     refs.legs.push({joint:pivot,side:s,i,rest});
    }
    oval(group,0xffad66,.025+s*.248,.027,.397,.057,.032,.027,'chitin');
   }
  }else{
   oval(group,dark,0,-.04,-.015,.175,.188,.154);
   oval(group,coat,0,.058,.063,.186,.168,.164);
   oval(group,gold?0xffe68b:0x88fae0,0,-.11,.077,.145,.051,.084);
   for(const s of [-1,1]){
    const wing=new Group();group.add(wing);wing.position.set(s*.112,.074,-.055);
    const blade=oval(wing,0xcbf5ff,s*.09,.125,0,.096,.2,.022,'gold');
    blade.rotation.z=-s*.56;
    blade.material=blade.material.clone();
    Object.assign(blade.material,{transparent:true,opacity:.79,depthWrite:false});
    oval(wing,0xf2ffff,s*.112,.145,.023,.012,.126,.01,'basic').rotation.z=-s*.56;
    refs.wings.push({wing,side:s});
    put(group,feeler,dark,s*.04,.19,.074).scale.x=s;
    oval(group,dark,s*.165,.31,.089,.022,.022,.022);
    for(let j=0;j<3;j++)oval(group,dark,s*(.075+j*.04),-.18+.022*j,0,.012,.071,.015).rotation.z=s*(.42+j*.22);
   }
   group.scale.setScalar(1.4);
  }
  for(const s of [-1,1]){
   const eye=new Group();group.add(eye);refs.eyes.push(eye);
   eye.position.set((spider ? .025 : 0)+s*(spider ? .147 : .081),spider ? .117 : .093,spider ? .392 : .192);
   const r=spider?.141:.083;
   if(!spider)oval(eye,dark,0,.008,-.012,r*1.053,r*1.14,r*.72);
   oval(eye,face.white,0,0,0,r,r*1.108,r*.78,'pearl');
   const pupil=new Group();eye.add(pupil);
   const x=spider ? r*.115 : -s*r*.075,y=spider ? r*.036 : 0,z=r*.55;
   pupil.position.set(x,y,z);refs.pupils.push({pupil,x,y,z});
   oval(pupil,spider?face.iris:0x12374a,0,0,0,r*.683,r*.788,r*.464,'pearl');
   oval(pupil,spider?face.pupil:0x161326,0,r*.048,r*.152,r*.613,r*.704,r*.406,'pearl');
   oval(pupil,0xffffff,-r*.21,r*.39,r*.485,r*.205,r*.209,r*.11,'basic');
   oval(pupil,0xfff8cc,r*.29,-r*.12,r*.507,r*.105,r*.109,r*.068,'basic');
  }
  if(spider){
   const smile=new Group();
   group.add(smile);
   smile.position.set(.046,-.061,.444);
   smile.rotation.x=-.27;
   smile.scale.y=.035;
   put(smile,grin,face.mouth,0,0,0).scale.set(.143,4.08,.143);
   oval(smile,face.tongue,.011,-1.97,.016,.059,.633,.014,'chitin');
   refs.mouth=smile;
  }else{
   refs.mouth=oval(group,0x512031,0,-.027,.221,.037,.02,.021);
   oval(group,0xff7b7c,0,-.037,.241,.021,.009,.005);
  }
  return {group,refs};
 };
}
