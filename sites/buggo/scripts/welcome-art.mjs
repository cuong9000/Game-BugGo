import * as T from "three";
import { bouquet, plantBorders, plantGrass, plantWelcomeTrees } from "./welcome-garden.mjs";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { disk, group, stick } from "./house-art.mjs";

// generate the entry set in local metres; keep the central flight path open

const cream = 0xffedc8, ochre = 0xe6b36f, sage = 0x43786b, dark = 0x55352c;
const tile = [0xbb5034, 0xd26540, 0xe58453, 0xc65b3e];
const greens = [0x326749, 0x58903a, 0x89b843, 0xb5cd56];
const finishes = new Map();
function finish(name, color, roughness, metalness = 0, props = {}) {
  const key = name + color;
  if (!finishes.has(key)) finishes.set(key, new T.MeshStandardMaterial({
    name: "BugGO " + name, color, roughness, metalness, ...props
  }));
  return finishes.get(key);
}
const oak = finish("wood", 0x9b5c35, .66);
const iron = finish("metal", 0x54463d, .37, .9);
const gold = finish("door brass", 0xfbc260, .3, .92, {emissive: 0xf69524, emissiveIntensity: .17});
const plaster = finish("plaster", 0xffe0a9, .89);
const amber = finish("lantern", 0xffcc76, .25, 0, {emissive: 0xffb342, emissiveIntensity: 2.5});
const glass = finish("glass", 0x93b9cb, .09, 0, {transparent: true, opacity: .34});
const baked = finish("contact shade", 0x342215, 1, 0, {transparent: true, opacity: .25});
const cube = new T.BoxGeometry();
const sphere = new T.SphereGeometry(1, 9, 6);
const petal = new T.SphereGeometry(1, 5, 3);
const plate = new T.CircleGeometry(1, 20);
function mesh(p, geo, mat, x, y, z, w=1, h=1, d=1) {
  const m = new T.Mesh(geo, typeof mat === "number" ? finish("garden", mat, .69) : mat);
  m.position.set(x,y,z);
  m.scale.set(w,h,d);
  p.add(m);
  return m;
}
function block(p,x,y,z,w,h,d,mat) {
  const r = Math.min(w,h,d);
  if (r < .13) return mesh(p,cube,mat,x,y,z,w,h,d);
  return mesh(p,new RoundedBoxGeometry(w,h,d,1,Math.min(.055,r*.23)),mat,x,y,z);
}
function shade(p,x,y,z,w,d) {
  mesh(p,plate,baked,x,y,z,w,d,1).rotation.x = -Math.PI/2;
}
function spindle(p,x,y,z,profile,mat) {
  return mesh(p,new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(a,b)),16),mat,x,y,z);
}

function entry(p,s) {
  const hinge = group(p, s*1.16, 0, 0);
  hinge.name = s < 0 ? "garden-door-left" : "garden-door-right";
  hinge.userData.hinge = true;
  const cx = -s*.58;
  block(hinge,cx,1.81,-.02,1.149,3.09,.18,dark);
  for (let i=0; i<6; i++) {
    const timber = finish("door wood", [0xad5d32,0xc37944,0xb56837][i%3],.61);
    block(hinge,cx+(i-2.5)*.19,1.81,.079,.184,3.025,.09,timber);
  }
  for (const x of [-.5,.5]) block(hinge,cx+x,1.81,.131,.13,3.045,.076,oak);
  for (const y of [.37,1.37,2.25,3.23]) {
    block(hinge,cx,y,.143,1.12,.145,.081,finish("door wood",0xcd854c,.6));
    for (const dx of [-.46,.46]) mesh(hinge,sphere,gold,cx+dx,y,.19,.033,.033,.023);
  }
  for (const y of [.89,2.73]) {
    block(hinge,cx,y,.142,.755,.676,.069,finish("door wood",0x965333,.72));
    block(hinge,cx,y,.164,.679,.602,.08,finish("door wood",0xbc6d36,.56));
    block(hinge,cx,y,.217,.26,.26,.034,ochre).rotation.z = Math.PI/4;
    mesh(hinge,sphere,gold,cx,y,.24,.067,.067,.036);
  }
  const grip = -s*.35;
  block(hinge,grip,1.72,.171,.182,.513,.08,iron);
  for (const y of [1.545,1.895]) mesh(hinge,sphere,gold,grip,y,.234,.093,.093,.094);
  spindle(hinge,grip,1.72,.297,[[.056,-.18],[.066,-.127],[.051,0],[.066,.127],[.056,.18]],gold);

  block(p,s*1.28,1.82,-.07,.24,3.3,.59,oak);
  block(p,s*1.28,1.83,.247,.13,3.1,.056,ochre);
  for (const y of [.48,3.2]) block(p,s*1.28,y,.012,.33,.184,.558,cream);
  const lamp = group(p,s*1.68,2.38,.43);
  block(lamp,0,.23,-.362,.101,.093,.84,iron);
  spindle(lamp,0,0,0,[[0,-.233],[.122,-.19],[.147,.175],[0,.175]], amber);
  spindle(lamp,0,0,0,[[0,-.34],[.08,-.278],[.181,-.223],[.181,-.18],[0,-.17]],iron);
  spindle(lamp,0,0,0,[[0,.15],[.203,.152],[.208,.189],[.076,.32],[0,.345]],iron);
  for (const dx of [-.102,.102]) block(lamp,dx,0,.106,.024,.393,.023,iron);
}

function windowBay(p,x,y,w,h,z,shutters) {
  const bay = group(p,x,y,z);
  block(bay,0,0,0,w,h,.092,finish("warm room",0x88553b,.89,0,{emissive:0xdf7726,emissiveIntensity:.29}));
  for (const s of [-1,1]) {
    for (let i=0;i<4;i++) {
      mesh(bay,sphere,finish("velvet",cream,.96),s*w*(.408-i*.063),h*.117,.071,.083*w,.374*h,.044).rotation.z = -s*.105*i;
      mesh(bay,sphere,finish("velvet",cream,.96),s*w*(.431-i*.046),-h*.366,.069,.061*w,.157*h,.042).rotation.z = s*.143*i;
    }
    block(bay,s*w*.5,0,.119,.107,h+.164,.21,cream);
    block(bay,0,s*h*.5,.119,w+.102,.107,.21,cream);
    if(shutters) {
      const panel = group(bay,s*(w*.5+.297),0,.053);
      panel.rotation.y = s*.18;
      block(panel,0,0,0,.419,h+.048,.135,sage);
      for(let j=-5;j<=5;j++) block(panel,0,j*h/12,.084,.348,h/15,.064,0x77a68b).rotation.x = -.36;
    }
  }
  block(bay,0,0,.128,w,h,.017,glass);
  block(bay,0,0,.17,.071,h,.065,cream);
  block(bay,0,.03,.17,w,.068,.065,cream);
  block(bay,0,-h*.5-.112,.177,w+.358,.139,.49,ochre);
}

// Overlapping half-round barrel tiles. Share the strip profile across roofs.
const barrel = new T.CylinderGeometry(.49,.53,1,7,1,true,-Math.PI/2,Math.PI);
barrel.rotateX(-Math.PI/2);
function tiles(p,w,len,cols,rows) {
  block(p,0,-.078,0,w,.15,len,0x8e3a26);
  for (let row=0;row<rows;row++) {
    for (let i=0;i<cols;i++) {
      const mat = finish("terracotta",tile[(row*7 + i*3 + i*row)%4],.81,0,{side:T.DoubleSide});
      mesh(p,barrel,mat,((i+.5)/cols-.5)*w,.008,((row+.5)/rows-.5)*len,w/cols,.248,len/rows+.038).rotation.x=-.064;
    }
  }
  block(p,0,-.108,len*.5,w+.066,.188,.16,oak);
  block(p,0,-.171,len*.5+.081,w+.06,.064,.075,cream);
}

function gable(p,x,y,z,half,rise,depth) {
  const shape = new T.Shape().moveTo(-half,0).lineTo(0,rise).lineTo(half,0).closePath();
  mesh(p,new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),plaster,x,y,z-depth);
  for (const s of [-1,1]) {
    const plane = group(p,x+s*half/2,y+rise/2,z-depth/2+.17);
    plane.rotation.z = -s*Math.atan2(rise,half);
    const span = Math.hypot(half,rise)+.29;
    block(plane,0,0,0,span,.202,depth+.48,tile[1]);
    block(plane,0,-.102,depth/2+.24,span,.173,.153,cream);
    block(plane,0,.048,depth/2+.24,span,.126,.157,tile[2]);
    for(let i=0;i<6;i++) block(plane,0,.11,(i-2.5)*(depth+.48)/6,span,.065,(depth+.48)/6-.021,tile[i%4]);
  }
}

function cottage(p) {
  for(const s of [-1,1]) {
    block(p,s*3.33,2.79,-2.48,4.34,5.58,4.08,plaster);
    block(p,s*3.41,.307,-.423,4.16,.568,.139,0xd4a279);
    block(p,s*5.42,2.812,-.383,.181,5.612,.194,oak);
    block(p,s*3.65,3.64,-.358,3.54,.169,.21,oak);
    block(p,s*3.65,5.17,-.064,2.15,1.44,.934,plaster);
    gable(p,s*3.65,5.88,.41,1.23,1.01,2.85);
    windowBay(p,s*3.65,5.056,1.39,1.352,.411,false);
    windowBay(p,s*3.65,2.15,1.89,1.871,-.425,true);
    entry(p,s);
    stick(p,[s*5.573,.34,-.291],[s*5.573,5.53,-.291],.075,iron);
    for (const y of [.565,3.65,5.35]) disk(p,s*5.573,y,-.291,.104,.11,.104,ochre);
  }
  block(p,0,4.55,-2.48,2.36,2.39,4.08,plaster);
  block(p,0,3.45,-.061,2.87,.185,.621,oak);
  block(p,0,3.556,.203,3.18,.139,.19,ochre);
  const porch = group(p,0,4.03,.109);
  porch.rotation.x = .362;
  tiles(porch,4.55,1.58,15,4);
  const roof = group(p,0,6.566,-1.629);
  roof.rotation.x = .492;
  tiles(roof,11.77,4.18,36,8);
  stick(p,[-5.92,5.43,.246],[5.92,5.43,.246],.087,iron);
  for (const dx of [-.085,.085]) block(p,4.243+dx,7.29,-2.62,.432,1.438,.69,tile[1]);
  block(p,4.243,8,-2.62,.79,.215,.876,cream);
  block(p,4.243,8.137,-2.62,.852,.128,.918,oak);
  block(p,0,.073,.349,3.697,.127,1.825,finish("stone",0xcb9c75,.83));
  block(p,0,.191,.061,3.325,.123,1.535,finish("stone",0xf2cea2,.82));
}

function blossoms(p,x,y,z,r,n) {
  for(let i=0;i<n;i++) {
    const a = i*2.4;
    const b = .43+i/n*1.14;
    const dx = r*Math.cos(a)*Math.sin(b), dz = r*Math.sin(a)*Math.sin(b);
    const dy = r*(.4+.81*Math.cos(b));
    mesh(p,petal,greens[i%4],x+dx*.63,y+dy*.62,z+dz*.63,.095,.262,.092).rotation.z = -dx*2;
    const bloom = group(p,x+dx,y+dy,z+dz);
    bloom.rotation.x=-.514;
    const tone = [0xff7063,0xffc444,0xfff5ce,0xee847e][i%4];
    for(let k=0;k<5;k++) {
      const t = k*Math.PI*.4;
      mesh(bloom,petal,tone,.072*Math.cos(t),.072*Math.sin(t),0,.078,.048,.034).rotation.z=t;
    }
    mesh(bloom,petal,0xffab29,0,0,.036,.05,.05,.031);
  }
}

function cutawayTree(p,x,y,z,r) {
  const t = group(p,x,y,z,r);
  spindle(t,0,0,0,[[.383,0],[.238,.49],[.168,1.731],[.125,3.2]],oak);
  for (let i=0;i<9;i++) {
    const a = 2.4*i;
    const spread = 1.29*(1-.087*i);
    const dx = spread*Math.cos(a), dz = spread*Math.sin(a);
    stick(t,[0,1.739,0],[dx,2.58+i*.26,dz],.085,0x9b5c35);
    mesh(t,sphere,greens[1+(i%2)],dx,3.15+i*.26,dz,1.14,1.15,.99);
  }
}

function garden(p) {
  let seed = 621;
  const rand = () => ((seed = Math.imul(seed,1664525)+1013904223 >>> 0) / 4294967296);
  const field = new T.PlaneGeometry(58,64,67,72);
  field.rotateX(-Math.PI/2);
  field.translate(0,0,14);
  const pos = field.attributes.position;
  const tint = [];
  for(let i=0;i<pos.count;i++) {
    const x = pos.getX(i), z=pos.getZ(i);
    const mix = .37+.11*Math.sin(x*3+z)+.29*rand();
    const occlusion = Math.min(1,.62+Math.abs(z)*.2);
    const c = new T.Color(0x558536).lerp(new T.Color(0xb0cf55),mix).multiplyScalar(occlusion);
    tint.push(c.r,c.g,c.b);
  }
  field.setAttribute("color",new T.Float32BufferAttribute(tint,3));
  mesh(p,field,finish("grass",0xffffff,.93,0,{vertexColors:true}),0,.021,0);
  const pathX=z=>Math.max(0,z-3)*.144 + Math.sin(Math.max(0,z-10)*.33)*1.3;
  for(let i=0;i<51;i++) {
    const z=1.601+i*.652;
    const x=pathX(z);
    const stones = i%2 ? [-.86,0,.86] : [-.655,.655];
    for (const dx of stones) {
      const slab = new T.CylinderGeometry(1,1.055,.051,9);
      mesh(p,slab,finish("stone",[0xf6d4a2,0xe6be93,0xd9b595][Math.floor(rand()*3)],.86),x+dx,.034,z,
        (i%2?.453:.699),1,.363).rotation.y=rand()*.17;
    }
  }
  for(const s of [-1,1]) {
    const pot = group(p,s*2.1,0,1.1);
    shade(pot,0,.028,.051,.587,.481);
    spindle(pot,0,0,0,[[.29,.021],[.308,.084],[.417,.526],[.456,.541],[.463,.657],[.401,.661],[.394,.566]],finish("terracotta",0xc65b3e,.81));
    disk(pot,0,.59,0,.397,.05,.397,dark);
    disk(pot,0,.571,0,.466,.042,.466,ochre);
    bouquet(pot,0,.61,0,.447,15,20+s);
    block(p,s*3.65,1.065,-.031,1.972,.34,.4,sage);
    block(p,s*3.65,1.236,-.031,2.036,.09,.462,cream);
    for(const i of [-1,0,1]) bouquet(p,s*3.65+i*.584,1.235,.05,.322,9,9+i+s);
    for(const y of [.52,1.126]) block(p,s*9.147,y,1.854,8.251,.133,.138,oak);
    for(let i=0;i<18;i++) {
      const x=s*(5.052+i*.447);
      block(p,x,.762,1.95,.366,1.454,.145,cream);
      block(p,x,1.469,1.95,.258,.258,.118,cream).rotation.z=Math.PI/4;
      mesh(p,petal,oak,x,1.124,2.029,.032,.032,.022);
    }
    plantWelcomeTrees(p,s);
    plantBorders(p,s,shade);
    for(let i=0;i<17;i++) {
      const x = s*(2.62+rand()*2.116), z=1.32+rand()*4.5;
      if(i%3===0) bouquet(p,x,.028,z,.274,6,40+i+s);
      else mesh(p,sphere,i%2?0x98b248:0xaa9874,x,.068,z,.106+rand()*.119,.099,.154);
    }
  }
  plantGrass(p,pathX);
  for(let i=0;i<32;i++){
    const z=rand()*10;
    const x=pathX(z)+(1.48+rand()*3.9)*(i%2?1:-1);
    mesh(p,petal,ochre,x,.041,z,.113,.021,.057).rotation.y=i;
  }

  const mail = group(p,-4.369,0,2.751);
  mail.rotation.y=.472;
  shade(mail,0,.031,0,.589,.352);
  block(mail,0,.697,0,.178,1.348,.181,oak);
  block(mail,0,1.299,0,.808,.137,.89,ochre);
  const dome = new T.Shape().moveTo(-.359,0).lineTo(-.359,.345)
    .absarc(0,.345,.359,Math.PI,0,true).lineTo(.359,0).closePath();
  mesh(mail,new T.ExtrudeGeometry(dome,{depth:.842,bevelSegments:2,bevelSize:.024,bevelThickness:.024}),tile[1],0,1.367,-.429);
  block(mail,0,1.769,.452,.448,.064,.025,dark);
  block(mail,.418,1.903,0,.064,.806,.066,iron);
  block(mail,.423,2.226,.133,.071,.211,.298,0xd33e27);
}

export function buildGardenGate(gate) {
  cottage(gate);
  garden(gate);
}

// Cutaway leaves a clear sightline over the upper rooms from all orbit limits.
export function dressHouse(top, garden) {
  const ridge = 8.53;
  for (const [y,z] of [[7.04,-3.32],[7.47,-.86]]) {
    const face = group(top,0,(y+ridge)/2,(z-2)/2);
    face.rotation.x = Math.atan2(ridge-y,z+2);
    tiles(face,13.64,Math.hypot(z+2,ridge-y),39,4);
  }
  for (let i=-12;i<=12;i++) {
    const cap = mesh(top,barrel,finish("ridge",tile[(i+12)%3],.78,0,{side:T.DoubleSide}),
      i*.54,8.603,-2,.497,.407,.574);
    cap.rotation.y=Math.PI/2;
  }
  // Corbelled chimney crown, dark flue, and staggered brick courses.
  block(top,3.82,8.491,-2.235,.698,1.146,.584,cream);
  for (let row=0;row<6;row++) {
    const y = 8.041+row*.173;
    const split = row%2?.106:-.106;
    for (const s of [-1,1]) {
      block(top,3.82+s*.179+split/2,y,-2.235,.346-s*split,.16,.599,tile[(row+(s+1)/2)%3]);
    }
  }
  block(top,3.82,9.034,-2.235,.808,.139,.695,cream);
  block(top,3.82,9.147,-2.235,.857,.096,.747,tile[0]);
  block(top,3.82,9.198,-2.235,.567,.018,.478,dark);

  for (const s of [-1,1]) {
    // Tall planting stays at the rear, just outside the side partitions.
    cutawayTree(garden,s*7.334,0,-.99,.478);
    cutawayTree(garden,s*8.59,-1.085,-3.434,.964);
    for (let i=0;i<14;i++) {
      const a = -.36 + .088*i;
      const x = s*7.61*Math.cos(a);
      const z = .07+4.017*Math.sin(a);
      const r = .381+.081*Math.cos(i*2.41);
      const h = .352+.055*Math.sin(i*2);
      mesh(garden,sphere,greens[i%3],x,h*.78,z,r*1.236,h,r);
      shade(garden,x,.012,z,r*1.34,r*1.08);
      for (let j=0;j<5;j++) {
        const b = j*2.4+i;
        mesh(garden,petal,greens[1+(j+i)%3],x+r*.66*Math.cos(b),h*1.54,z+r*.73*Math.sin(b),
          .1,.179,.083).rotation.z = Math.cos(b);
      }
      if(i%3===1) blossoms(garden,x,h*1.73,z,.225,4);
    }

    for (let i=0;i<18;i++) {
      const x = s*(1.956+i*.228);
      const z = .08+4.261*Math.sqrt(1-(x/7.883)**2)-.128*(1+Math.cos(i*2.4));
      const r = .138+.059*Math.sin(i*1.83);
      mesh(garden,sphere,i%2?0x958979:0xc4ad86,x,.061,z,r*1.26,r*.683,r);
      if(i%4===0) blossoms(garden,x,.066,z-.25,.241,5);
      if(i%3===1) mesh(garden,sphere,greens[1+(i%2)],x+.064,.115,z-.267,.283,.218,.256);
      for(let k=-1;k<=1;k++) {
        mesh(garden,petal,greens[2+k],x+.091*k,.122,z+.062,.049,.194,.047).rotation.z=-k*.496;
      }
    }
  }
}
