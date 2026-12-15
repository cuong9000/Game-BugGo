import {CatmullRomCurve3,Group,Mesh,SphereGeometry,TubeGeometry,Vector3} from '../house/vendor.js';

// Larger menu rig and small in-game insects share a red segmented silhouette.
export function swarmBody(parent,size,mesh){
 const coral=0xf34437,burgundy=0x982038;
 mesh(parent,'sphere',burgundy,0,size,.44*size,.72*size,.62*size,1.03*size);
 mesh(parent,'sphere',coral,0,1.24*size,-.48*size,.91*size,.83*size,.83*size);
 for(const z of [.45,.94]){
  mesh(parent,'sphere',coral,0,size,z*size,(z<.8?.76:.65)*size,(z<.8?.67:.58)*size,.19*size);
 }
 for(const s of [-1,1]){
  const antenna=mesh(parent,'cylinder',burgundy,s*.56*size,1.94*size,-.58*size,.021,size,.021);
  antenna.rotation.z=-s*.58;
 }
}

export function createMenuMosquito({mat,own}){
 const root=new Group(),bug=new Group();root.name='raid-mosquito';root.add(bug);
 const shell=own(new SphereGeometry(1,32,22));
 const red=0xfa3e33,rust=0xa11931,wine=0x55162d,cream=0xfff4d2;
 const wings=[],legs=[],eyes=[];
 function oval(parent,color,x,y,z,w,h,d,style='soft'){
  const node=new Mesh(shell,mat(color,style));node.position.set(x,y,z);node.scale.set(w,h,d);parent.add(node);return node;
 }
 function line(parent,color,r,points){
  const curve=new CatmullRomCurve3(points.map(p=>new Vector3(...p)));
  const node=new Mesh(own(new TubeGeometry(curve,16,r,7,false)),mat(color));parent.add(node);
  return node;
 }
 for(let i=0;i<6;i++){
  const r=.36-i*.04;
  oval(bug,i%2?rust:red,-.22-i*.22,-.23-.10*i+.017*i*i,-.16-.14*i,r,r,.33);
 }
 oval(bug,rust,0,-.12,0,.51,.45,.45);
 oval(bug,red,.2,.15,.3,.64,.59,.55);
 oval(bug,0xff8952,.22,-.02,.54,.49,.36,.34);
 for(const s of [-1,1]){
  const eye=new Group();eye.position.set(.22+s*.255,.25,.73);bug.add(eye);eyes.push(eye);
  oval(eye,rust,0,0,-.02,.267,.339,.173);
  oval(eye,cream,0,0,0,.255,.321,.184);
  oval(eye,0x532239,.035,-.012,.123,.175,.224,.115,'metal');
  oval(eye,0x170f29,.037,.009,.167,.141,.174,.10);
  oval(eye,0xffffff,-.025,.098,.255,.044,.056,.022);
  oval(eye,cream,.105,-.032,.254,.024,.024,.018);
  oval(bug,0xff5043,.22+s*.42,-.006,.724,.105,.049,.035);
  line(bug,wine,.024,[[.2+s*.18,.58,.3],[.2+s*.25,.92,.21],[.2+s*.44,1.04,.3],[.2+s*.55,.96,.31]]);
  oval(bug,0xff8c43,.2+s*.55,.96,.31,.064,.064,.064);
  const wing=new Group();wing.position.set(-.16,.12,-.25);bug.add(wing);wings.push({wing,s});
  const blade=oval(wing,0xa3e9ff,s*.76,.48,-.17,.94,.342,.081,'wing');
  blade.rotation.z=s*.6;
  line(wing,0xefffff,.022,[[0,0,0],[s*.56,.65,-.11],[s*1.3,1.06,-.18],[s*1.53,.94,-.18],[s*1.42,.56,-.18],[s*.8,.21,-.14],[0,0,0]]);
  line(wing,0xb2e4f3,.016,[[0,0,0],[s*.91,.53,-.09],[s*1.51,.9,-.16]]);
  line(wing,0xd6faff,.012,[[s*.74,.44,-.08],[s*.87,.69,-.1],[s*1.02,1,-.16]]);
  for(let i=0;i<3;i++){
   const joint=new Group();bug.add(joint);legs.push({joint,i,s});
   joint.position.set(s*.21,-.17,-.23+i*.16);
   const reach=.96-.22*i,drop=.44+i*.16;
   line(joint,wine,.036,[[0,0,0],[s*reach*.7,.13-i*.14,.13],[s*reach,.014-i*.14,.24],[s*(reach+.09),-drop,.41]]);
   oval(joint,red,s*(reach+.09),-drop,.41,.075,.09,.083);
  }
 }
 oval(bug,wine,.19,-.17,.865,.134,.082,.049);
 oval(bug,0xff6782,.20,-.2,.908,.086,.038,.019);
 line(bug,wine,.042,[[.26,-.018,.84],[.32,-.059,1.03],[.52,-.14,1.27],[.94,-.32,1.63]]);
 oval(bug,0xfa4137,.94,-.32,1.63,.057,.055,.09);
 // Pose in camera space so the insect stays above the title on tall displays.
 const offset=new Vector3();
 function pose(camera,world,time,reduced,aspect,landscape){
  const t=reduced?0:time;
  const distance=camera.position.distanceTo(world.position)*.56;
  const span=distance*2*Math.tan(camera.fov*Math.PI/360);
  offset.set(landscape?-aspect*.222:0,(landscape?0:.21)+Math.sin(t*2.2)*.009,0);
  offset.multiplyScalar(span);offset.z=-distance;
  root.position.copy(camera.position).add(offset.applyQuaternion(camera.quaternion));
  world.worldToLocal(root.position);root.quaternion.copy(camera.quaternion);
  root.scale.setScalar(span/world.scale.x*(landscape?.212:Math.min(.14,aspect*.232)));
  bug.rotation.set(-.06,.19+.082*Math.sin(t*1.25),-.075+.037*Math.sin(t*2));
  for(const {s,wing} of wings)wing.rotation.y=s*(.16+.43*Math.sin(t*21));
  for(const {joint,i,s} of legs)joint.rotation.z=s*(.05*Math.sin(t*4+i));
  for(const eye of eyes)eye.scale.y=reduced?1:1-.88*Math.pow(Math.max(0,Math.cos(t*1.8)),170);
 }
 return {root,pose};
}
