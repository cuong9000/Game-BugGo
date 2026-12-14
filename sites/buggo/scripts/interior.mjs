import * as T from "three";
import { ball, box, disk, group, motionGroup, stick } from "./house-art.mjs";

const cream = 0xffedc5, oak = 0xb57a4b, walnut = 0x714437, leaf = 0x57956c;
const coral = 0xd96149, teal = 0x388f88, gold = 0xffb83e, black = 0x2c3541;
const surfaces = {
  oak: { name: "BugGO wood", roughness: .62 },
  cloth: { name: "BugGO velvet", roughness: .95 },
  metal: { name: "BugGO metal", metalness: .93, roughness: .28 },
  porcelain: { roughness: .26 },
  glass: { name: "BugGO glass", roughness: .12, transparent: true, opacity: .52, depthWrite: false },
  glow: { emissive: 0xffb24a, emissiveIntensity: 1.6 },
  window: { name: "BugGO window", emissive: 0xa8d7ee, emissiveIntensity: .53, roughness: .11 },
  matt: { roughness: .78 }
};
// Bake the pigment into vertex colors once, allowing the GLB exporter to batch by finish.
const finishes = Object.fromEntries(Object.entries(surfaces).map(([key, settings]) =>
  [key, new T.MeshStandardMaterial({ vertexColors: true, ...settings })]));
function coat(node, finish) {
  node.userData.finish = finish;
  return node;
}
function bake(node) {
  if (!node.isMesh || node.material.isMeshBasicMaterial || node.material.vertexColors) return;
  const color = node.material.color;
  const n = node.geometry.attributes.position.count;
  const rgb = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) color.toArray(rgb, 3 * i);
  node.geometry = node.geometry.clone();
  node.geometry.setAttribute("color", new T.BufferAttribute(rgb, 3));
  node.material = finishes[node.userData.finish ?? (node.parent.userData.fabric ? "cloth" : "matt")];
}
function bead(g,x,y,z,r,c) {
  return ball(g,x,y,z,r,r,r,c,true);
}
function hoop(g,x,y,z,r,w,c,vertical=false) {
  const m = new T.Mesh(new T.TorusGeometry(r,w,5,24), new T.MeshStandardMaterial({color:c}));
  m.position.set(x,y,z);
  if (!vertical) m.rotation.x = Math.PI/2;
  g.add(m);
  return m;
}
function rod(g,a,b,w=.018,c=0xe5d6bb) {
  return coat(stick(g,a,b,w,c),"metal");
}
function books(g,x,y,z,count) {
  for (let i=0;i<count;i++) {
    const h=.23+.057*((i*7)%4);
    box(g,x+i*.092,y+h/2,z,.086,h,.21,[coral,teal,cream,walnut,gold][i%5]);
    box(g,x+i*.092,y+h*.76,z+.107,.062,.022,.008,cream);
  }
}
function bouquet(g,x,y,z,size=1) {
  const vase=group(g,x,y,z,size);
  coat(ball(vase,0,.15,0,.155,.18,.155,teal,true),"porcelain");
  coat(disk(vase,0,.305,0,.08,.13,.08,teal),"porcelain");
  const stems=motionGroup(vase,"decor-leaves",0,.36,0);
  for (let i=0;i<5;i++) {
    const a=i*2.4, dx=.22*Math.sin(a), dz=.18*Math.cos(a), h=.23+i*.058;
    stick(stems,[0,0,0],[dx,h,dz],.012,leaf);
    ball(stems,dx*.78,h*.5,dz*.5,.09,.034,.045,leaf,true).rotation.z=dx*2;
    for(let j=0;j<5;j++) {
      const b=j*1.257;
      bead(stems,dx+.053*Math.cos(b),h+.053*Math.sin(b),dz,.045,[cream,coral,gold][i%3]);
    }
    bead(stems,dx,h,dz+.04,.035,gold);
  }
}
function picture(g,x,y,w) {
  const frame=group(g,x,y,-2.17,w);
  coat(box(frame,0,0,0,1,1.14,.12,walnut),"oak");
  box(frame,0,0,.07,.89,1.02,.025,cream);
  box(frame,0,0,.09,.72,.86,.018,0xf8cb8d);
  disk(frame,.13,.15,.11,.13,.02,.13,cream).rotation.x=Math.PI/2;
  for(const d of [-1,1]) {
    ball(frame,d*.096,-.23,.111+d*.012,.262,.14,.012,d>0?teal:leaf,true).rotation.z=d*.31;
  }
}
function drape(g,x,y,w,h,c) {
  rod(g,[x-w*.68,y,-2.01],[x+w*.68,y,-2.01],.023,oak);
  for (const side of [-1,1]) {
    const cx=x+side*w*.53;
    const curtain=motionGroup(g,"decor-curtain",cx,y,-1.99,1,side);
    const cloth=new T.PlaneGeometry(1,1,24,12);
    const p=cloth.attributes.position;
    for (let i=0;i<p.count;i++) {
      const u=p.getX(i), v=.5-p.getY(i), fold=Math.cos(8*Math.PI*u);
      const pinch=Math.exp(-70*(v-.66)**2);
      p.setXYZ(i,u*.38*(1-.65*pinch)+side*.066*pinch,-h*v+.018*fold*v,.049*fold*(1-.57*pinch));
    }
    cloth.computeVertexNormals();
    const panel=new T.Mesh(cloth,new T.MeshStandardMaterial({color:c}));
    curtain.add(coat(panel,"cloth"));
    disk(curtain,side*.066,-h*.66,0,.094,.056,.052,gold);
    for(const dx of [-.135,0,.135]) hoop(g,cx+dx,y-.01,-2,.036,.009,oak,true);
  }
}
function kitchen(g) {
  for(const x of [-1.49,-.82,-.15]) {
    coat(box(g,x,.309,-1.488,.566,.38,.07,0xedb36a),"oak");
    coat(box(g,x,.309,-1.446,.48,.305,.022,0xe09d57),"oak");
    rod(g,[x-.115,.43,-1.408],[x+.115,.43,-1.408]);
  }
  // Inset basin, arched tap, burner and copper stockpot.
  coat(box(g,-1,1.062,-1.8,.59,.035,.44,0xc4d6dd),"metal");
  box(g,-1,1.084,-1.8,.493,.014,.33,0x728d95);
  rod(g,[-1,1.05,-2.04],[-1,1.4,-2.04],.027);
  rod(g,[-1,1.4,-2.04],[-1,1.4,-1.82],.027);
  rod(g,[-1,1.4,-1.82],[-1,1.34,-1.82],.027);
  coat(hoop(g,-.37,1.395,-1.74,.148,.023,cream),"metal");
  for (const side of [-1,1]) hoop(g,-.37+side*.156,1.309,-1.74,.053,.015,black,true);
  for(let i=0;i<3;i++) {
    const mist=motionGroup(g,"decor-steam",-.37+i*.064-.064,1.405,-1.74);
    coat(ball(mist,0,.145,0,.027,.13,.031,cream,true),"glass");
  }
  coat(box(g,.93,2.266,-1.85,.858,.51,.58,cream),"porcelain");
  box(g,.854,2.266,-1.55,.602,.351,.034,black);
  box(g,.854,2.266,-1.528,.511,.26,.019,0x576670);
  for(const y of [2.18,2.33]) bead(g,1.249,y,-1.53,.054,teal);
  for(const [x,y,c] of [[.82,1.62,cream],[1.08,1.52,teal],[1.17,1.72,coral]]) bead(g,x,y,-1.38,.057,c);
  box(g,1.71,.157,-2.024,.46,.31,.14,0x392323);
  disk(g,1.71,.311,-2.024,.23,.14,.23,0x392323).rotation.x=Math.PI/2;
  coat(disk(g,-1.38,.08,.44,.32,.054,.316,cream),"porcelain");
  const cheese=group(g,-1.38,.217,.44);
  disk(cheese,0,0,0,.24,.217,.235,0xffbf35,3).rotation.y=Math.PI;
  for(const [x,y] of [[-.083,.033],[.058,-.037]]) bead(cheese,x,y,.102,.041,0xc67a22);
}
function living(g) {
  drape(g,-.26,2.97,1.54,1.59,0xf29a66);
  for(const x of [-.86,-.04]) {
    coat(box(g,x,.66,-1.38,.75,.017,.016,cream),"cloth");
    bead(g,x,.996,-1.698,.035,cream);
  }
  for(const x of [-1.31,.46]) disk(g,x,.1,-1.59,.055,.2,.055,walnut);
  picture(g,-1.641,2.23,.5);
  for(const y of [1.425,2.64]) {
    coat(box(g,1.412,y,-2.087,.932,.076,.29,oak),"oak");
    books(g,1.06,y+.04,-2.084,5);
  }
  coat(disk(g,1.49,1.894,-1.59,.28,.055,.28,cream),"glow");
  const tv=group(g,1.627,0,-.51);
  tv.rotation.y=-.78;
  coat(box(tv,0,.373,0,.964,.105,.388,oak),"oak");
  for(const side of [-1,1]) stick(tv,[side*.394,0,.079],[side*.331,.375,.079],.041,walnut);
  disk(tv,0,.49,0,.062,.169,.062,black);
  box(tv,0,.861,0,.991,.598,.1,black);
  coat(box(tv,0,.861,.06,.927,.54,.024,0x3d5a6b),"porcelain");
  coat(box(tv,-.22,.861,.08,.059,.52,.005,0x81a4a8),"glass").rotation.z=-.42;
  coat(disk(g,-1.29,.484,.576,.5,.101,.355,oak),"oak");
  for(const dx of [-.33,.33]) for(const dz of [-.2,.2])
    stick(g,[-1.29+dx,.01,.576+dz],[-1.29+dx*.8,.45,.576+dz*.8],.037,walnut);
  bouquet(g,-1.45,.536,.576,.58);
  coat(disk(g,-1.09,.621,.632,.079,.173,.079,cream),"porcelain");
  disk(g,-1.09,.709,.632,.066,.008,.066,walnut);
  hoop(g,-.998,.626,.632,.049,.014,cream,true);
}
function bedroom(g) {
  drape(g,.55,2.986,1.43,1.421,0xc882a1);
  picture(g,-1.046,2.11,.878);
  const quilt=new T.PlaneGeometry(1.41,1.04,30,14);
  const p=quilt.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i), y=p.getY(i);
    p.setZ(i,.024*Math.cos(x*25+y*3)+.014*Math.sin(y*17)-.142*(x/.705)**12);
  }
  quilt.computeVertexNormals();
  const quiltMesh=new T.Mesh(quilt,new T.MeshStandardMaterial({color:0xa485c7}));
  quiltMesh.position.set(-1.04,.75,-1.03);
  quiltMesh.rotation.x=-Math.PI/2;
  g.add(coat(quiltMesh,"cloth"));
  coat(ball(g,-1.04,.704,-1.817,.54,.149,.264,cream,true),"cloth");
  coat(box(g,.319,.822,-1.926,.863,1.64,.528,oak),"oak");
  for(const s of [-1,1]){
    coat(box(g,.32+s*.201,.839,-1.641,.376,1.48,.066,0xf0bc91),"oak");
    bead(g,.32+s*.064,.815,-1.593,.037,walnut);
    bead(g,.319+s*.117,1.993,-1.879,.069,coral);
  }
  coat(disk(g,1.32,1.119,-1.87,.224,.02,.206,cream),"glow");
  disk(g,.319,1.814,-1.9,.178,.15,.178,coral).rotation.x=Math.PI/2;
  disk(g,.319,1.814,-1.815,.145,.044,.145,cream).rotation.x=Math.PI/2;
  const hand=motionGroup(g,"decor-clock",.319,1.814,-1.788);
  box(hand,0,.059,0,.014,.118,.016,black);
  stick(g,[.319,1.814,-1.784],[.251,1.858,-1.784],.011,black);
}
function dining(g) {
  drape(g,.78,3.005,1.34,1.52,0x71a583);
  rod(g,[1.28,3.12,-1.22],[1.28,2.49,-1.22],.014,walnut);
  coat(bead(g,1.28,2.365,-1.22,.116,cream),"glow");
  const shade = new T.Mesh(new T.CylinderGeometry(.086,.31,.213,24,1,true),
    new T.MeshStandardMaterial({color:teal}));
  shade.position.set(1.28,2.439,-1.22);
  g.add(coat(shade,"porcelain"));
  hoop(g,1.28,2.333,-1.22,.306,.018,gold);
  bouquet(g,-.61,1.019,-1.878,.94);
  picture(g,-1.063,2.237,.901);
  coat(disk(g,1.25,1.122,-1.4,.579,.01,.503,0xf5c9a7),"cloth");
  const chair=group(g,.455,0,-1.35);
  chair.rotation.y=1.32;
  for(const x of [-.21,.21]) for(const z of [-.212,.212])
    stick(chair,[x,0,z],[x,z<0?1.33:.574,z],.037,walnut);
  coat(box(chair,0,1.196,-.216,.494,.258,.087,oak),"oak");
  coat(box(chair,0,.593,0,.536,.153,.542,teal),"cloth");
  for(const [x,c] of [[1.574,coral],[1.428,leaf],[1.256,gold]]) {
    bead(g,x,1.217,-1.64,.104,c);
    stick(g,[x,1.29,-1.64],[x+.024,1.366,-1.64],.009,walnut);
  }
  coat(disk(g,1.625,1.288,-1.31,.089,.306,.089,0xcef9fa),"glass");
  coat(disk(g,1.625,1.224,-1.31,.081,.168,.081,0x68bedd),"glass");
  for(let i=0;i<9;i++) bead(g,.77+.08*i,.077,.523+.118*Math.sin(i*5),.019+i*.002,oak);
}
function bath(g) {
  for(let i=-4;i<=4;i++) box(g,i*.454,.636,-2.122,.015,1.154,.012,cream);
  for(let i=-4;i<=4;i++) {
    box(g,i*.475,.003,0,.012,.007,3.96,0x84b4b3);
    box(g,0,.003,i*.475,4.072,.007,.012,0x84b4b3);
  }
  coat(ball(g,1.301,1.108,-1.78,.36,.139,.294,cream,true),"porcelain");
  disk(g,1.301,1.229,-1.78,.198,.011,.15,0x91cacf);
  rod(g,[1.301,1.069,-2.07],[1.301,1.386,-2.07],.033);
  rod(g,[1.301,1.386,-2.07],[1.301,1.386,-1.836],.033);
  rod(g,[-.54,1.441,-2.036],[.463,1.441,-2.036]);
  coat(box(g,-.069,1.151,-2.009,.524,.627,.117,0xed9b82),"cloth");
  for(const y of [.895,.951]) box(g,-.069,y,-1.946,.526,.023,.009,cream);
  for(const [x,h,c] of [[1.652,.53,teal],[1.407,.356,coral],[1.829,.276,gold]]) {
    coat(disk(g,x,h/2,-1.051,.093,h,.093,c),"porcelain");
    disk(g,x,h+.04,-1.051,.052,.08,.052,cream);
    disk(g,x,h*.54,-1.051,.095,h*.32,.095,cream);
  }
  for(const x of [-1.602,-1.323]) {
    ball(g,x,.068,.612,.126,.051,.232,teal,true);
    ball(g,x,.117,.532,.128,.075,.114,cream,true);
  }
  coat(disk(g,1.48,.013,.507,.169,.016,.169,0xe2eff1),"metal");
  for(let i=-2;i<=2;i++) box(g,1.48+i*.049,.024,.507,.019,.005,.184,black);
  const drip=motionGroup(g,"decor-drop",-1.45,1.002,-1.94);
  coat(ball(drip,0,0,0,.026,.044,.026,0x62bdda,true),"glass");
  const ripple=motionGroup(g,"decor-ripple",-1.45,.752,-1.94);
  coat(hoop(ripple,0,0,0,.098,.013,cream),"glass");
}
function storage(g) {
  books(g,.936,2.01,-1.895,7);
  books(g,.942,1.185,-1.791,2);
  for(const [x,y] of [[1.538,.403],[1.611,1.185]]) {
    coat(disk(g,x,y+.139,-1.856,.085,.278,.085,teal),"porcelain");
    disk(g,x,y+.304,-1.856,.045,.114,.045,walnut);
    disk(g,x,y+.153,-1.856,.088,.124,.088,cream);
  }
  coat(box(g,-1.297,.894,-1.702,.663,.259,.451,coral),"metal");
  box(g,-1.297,1.066,-1.702,.182,.136,.041,black);
  box(g,-1.297,.932,-1.47,.084,.101,.021,cream);
  const ladder=group(g,.286,0,-1.08);
  ladder.rotation.x=-.328;
  for(const x of [-.251,.251]) coat(box(ladder,x,1.425,0,.077,2.85,.084,walnut),"oak");
  for(let i=0;i<8;i++) coat(box(ladder,0,.266+.328*i,0,.473,.061,.091,oak),"oak");
  const web=motionGroup(g,"decor-web",1.913,2.959,-1.579);
  for(let i=0;i<=5;i++){
    const a=i*Math.PI/10;
    const at=(angle,r)=>[-r*Math.sin(angle),-r*Math.cos(angle),.029*r];
    coat(stick(web,[0,0,0],at(a,.876),.006,cream),"glass");
    if(i>0) for(const r of [.22,.407,.603,.783])
      coat(stick(web,at(a,r),at(a-Math.PI/10,r),.005,cream),"glass");
  }
  for(let i=0;i<3;i++) {
    const dust=motionGroup(g,"decor-dust",-1+i*.206,1.43,-1.272);
    for(let j=0;j<9;j++) bead(dust,Math.sin(j*5)*.29,.11*j,.19*Math.cos(j),.009,cream);
  }
}

const details = {
  "mouse-smash": kitchen, "hungry-gecko": living, "ninja-cat": dining,
  "jumping-box": bath, "crazy-fly": bedroom, "ant-smash": storage
};

// Reuse the existing feathered contact mesh, including its alpha gradient.
const contacts = {
  "mouse-smash": [[-.8,-1.78,1.4,.51],[.92,-1.74,.85,.57],[-1.38,.44,.41,.39]],
  "hungry-gecko": [[-.43,-1.74,1.46,.63],[1.59,-.52,.62,.55],[-1.29,.58,.63,.41]],
  "ninja-cat": [[-.94,-1.86,1.04,.45],[1.25,-1.4,.62,.51],[.46,-1.35,.49,.45]],
  "jumping-box": [[-.98,-1.67,1.22,.65],[1.25,-1.68,.71,.56],[-1.46,.62,.36,.31]],
  "crazy-fly": [[-1.04,-1.27,.98,1.25],[.35,-1.88,.65,.56],[1.32,-1.83,.53,.46]],
  "ant-smash": [[1.29,-1.84,.84,.54],[-1.28,-1.71,.63,.55],[-.39,-1.78,.48,.41]]
};
function groundFurniture(g,id) {
  const source = g.children.find(node=>node.material?.name==="BugGO contact shade");
  if (!source) return;
  source.geometry.computeBoundingBox();
  const size = source.geometry.boundingBox.getSize(new T.Vector3());
  for(const [x,z,rx,rz] of contacts[id]) {
    const shade = source.clone();
    shade.scale.set(2*rx/size.x,1,2*rz/size.z);
    shade.position.set(x, -.063, z);
    g.add(shade);
  }
}
export function enrichRoom(g,id) {
  // Window panes, upholstery and furniture already present in the base scene.
  g.traverse(node=>{
    if(!node.isMesh || node.material.isMeshBasicMaterial) return;
    const {r,g:green,b} = node.material.color;
    if(node.position.z < -2.13 && node.position.y > 1.7 && b>r && b>green) coat(node,"window");
    else if (id==="hungry-gecko" && b>r && node.position.y < 1.2) coat(node,"cloth");
    else if (id==="jumping-box") coat(node,"porcelain");
    else if (r>green && green>b && r-b>.25) coat(node,"oak");
  });
  details[id](g);
  groundFurniture(g,id);
  coat(box(g,0,3.032,-2.169,4.067,.071,.136,cream),"oak");
  coat(box(g,0,3.097,-2.147,4.067,.063,.176,oak),"oak");
  for (const side of [-1,1]) {
    coat(box(g,side*1.984,1.543,-2.168,.075,3.01,.139,cream),"oak");
  }
  g.traverse(bake);
}
