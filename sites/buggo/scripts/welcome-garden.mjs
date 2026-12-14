import * as T from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { group, motionPivot } from "./house-art.mjs";

// All planting is local to the welcome facade. Keep seeds independent of the
// path and house so rebuilding one bed won't rearrange the rest of the scene.
function randomStream(seed) {
  return () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
}

const vec = (x,y,z) => new T.Vector3(x,y,z);
const up = vec(0,1,0);
const sun = vec(-.5,.78,.42).normalize();
const foliage = new T.MeshStandardMaterial({
  name:"BugGO foliage", vertexColors:true, roughness:.71, side:T.DoubleSide
});
const bark = new T.MeshStandardMaterial({name:"BugGO wood", vertexColors:true, roughness:.86});
const fruit = new T.MeshStandardMaterial({name:"BugGO citrus", vertexColors:true, roughness:.42});
const palette = [
  [0x16513c, 0x529637, 0xbcdb53], // sweet orange
  [0x1d563d, 0x448551, 0x99c052], // forest
  [0x33653f, 0x75a944, 0xc7df66], // yellow-green
  [0x183f3f, 0x38875a, 0x91cb82]  // cool underplanting
].map(row=>row.map(hex=>new T.Color(hex)));

function tone(colors, light) {
  const [shade,mid,tip]=colors;
  const t=T.MathUtils.clamp(light,0,1);
  return t<.5 ? shade.clone().lerp(mid,t*2) : mid.clone().lerp(tip,t*2-1);
}

// Pack all leaves on a pivot in one indexed buffer, with a folded midrib,
// shaded base and sunlit tip. The exporter batches by finish, not by tint.
class PlantMesh {
  positions=[];
  colors=[];
  indices=[];
  point(position, color, intensity=1) {
    this.positions.push(position.x,position.y,position.z);
    for(const channel of color) this.colors.push(Math.round(Math.min(1,channel*intensity)*255));
  }
  leaf(root, axis, side, length, width, color) {
    const i=this.positions.length/3;
    const ridge=vec(0,0,0).crossVectors(side,axis).normalize();
    const shoulder=root.clone().addScaledVector(axis,length*.26);
    const end=root.clone().addScaledVector(axis,length*.73).addScaledVector(ridge,-length*.035);
    const tip=root.clone().addScaledVector(axis,length).addScaledVector(ridge,-length*.19);
    this.point(root,color,.55);
    this.point(shoulder.clone().addScaledVector(side,width*.89),color,.83);
    this.point(end.clone().addScaledVector(side,width),color,1.04);
    this.point(tip,color,1.24);
    this.point(end.clone().addScaledVector(side,-width),color,.91);
    this.point(shoulder.clone().addScaledVector(side,-width*.89),color,.72);
    this.point(root.clone().addScaledVector(axis,length*.54).addScaledVector(ridge,width*.37),color,1.12);
    for(let j=0;j<6;j++) this.indices.push(i+j,i+(j+1)%6,i+6);
  }
  // Swept, tapered cross sections follow the bends of each limb.
  limb(path, start, end, sides, color) {
    const curve=new T.CatmullRomCurve3(path);
    const steps=(path.length-1)*2;
    const frame=curve.computeFrenetFrames(steps,false);
    for(let i=0;i<=steps;i++){
      const f=i/steps;
      const center=curve.getPointAt(f);
      const radius=end+(start-end)*(1-f)**1.27;
      const offset=this.positions.length/3;
      for(let j=0;j<sides;j++){
        const a=j*2*Math.PI/sides;
        const radial=frame.normals[i].clone().multiplyScalar(Math.cos(a))
          .addScaledVector(frame.binormals[i],Math.sin(a));
        this.point(center.clone().addScaledVector(radial,radius*(1+.045*Math.cos(5*a))),
          color,.84+.12*Math.sin(j*7.3)+.17*f);
        if(i){
          const b=offset+j,c=offset+(j+1)%sides;
          this.indices.push(b-sides,c-sides,b,b,c-sides,c);
        }
      }
    }
  }
  add(parent,material) {
    if(!this.indices.length)return;
    const geo=new T.BufferGeometry();
    geo.setAttribute("position",new T.Float32BufferAttribute(this.positions,3));
    geo.setAttribute("color",new T.Uint8BufferAttribute(this.colors,3,true));
    geo.setIndex(this.indices);
    geo.computeVertexNormals();
    // Keep the plant meshes compressible without a runtime decoder. Round
    // to half a millimetre only after calculating the smooth leaf normals.
    const data=geo.attributes.position.array;
    for(let i=0;i<data.length;i++)data[i]=Math.round(data[i]*2048)/2048;
    parent.add(new T.Mesh(geo,material));
  }
}

const lobe=new T.IcosahedronGeometry(1,1);
lobe.deleteAttribute("normal");
lobe.deleteAttribute("uv");
const core=mergeVertices(lobe);
const citrus=new T.SphereGeometry(1,12,9);
function cluster(batch, center, radii, colors, count, size, rand, exposure) {
  const phase=rand()*6.28;
  // Slightly scalloped silhouette with shaded interior behind the leaf sprays.
  const shape = n => 1+.08*Math.sin(n.x*5+phase)*Math.cos(n.y*4+n.z*2)+.063*Math.sin(n.z*7+n.x*4);
  const offset=batch.positions.length/3;
  for(let i=0;i<core.attributes.position.count;i++){
    const n=vec(0,0,0).fromBufferAttribute(core.attributes.position,i);
    const p=n.clone().multiply(radii).multiplyScalar(.86*shape(n)).add(center);
    batch.point(p,tone(colors,.32+.23*n.dot(sun)+exposure));
  }
  for(const index of core.index.array) batch.indices.push(offset+index);
  for(let i=0;i<count;i++){
    // Prefer the visible hemisphere, retaining the outline and back of each branch.
    const z=1-1.22*(i+.5)/count;
    const radial=Math.sqrt(1-z*z), angle=i*2.39996+phase;
    const n=vec(radial*Math.cos(angle),radial*Math.sin(angle),z);
    const root=n.clone().multiply(radii).multiplyScalar(.735*shape(n)).add(center);
    const light=.43+exposure+.30*n.dot(sun)+.28*(rand()-.5);
    const direction=vec(n.x+.87*(rand()-.5),n.y*.65+.63*(rand()-.4),.09+rand()*.48).normalize();
    const length=size*(.84+.41*rand());
    const side=vec(direction.y,-direction.x,0).normalize();
    batch.leaf(root,direction,side,length,length*.28,tone(colors,light));
    // A second, shorter leaf fans out on alternate shoots.
    if(i%3===0){
      const sprout=direction.clone().addScaledVector(side,rand()>.5 ? .93 : -.93).normalize();
      batch.leaf(root,sprout,vec(sprout.y,-sprout.x,0).normalize(),length*.81,length*.24,tone(colors,light+.09));
    }
  }
}

function orange(parent, leaves, point, r, rand){
  const geometry=citrus.clone(),pos=geometry.attributes.position;
  const colors=[];
  for(let i=0;i<pos.count;i++){
    const tint=new T.Color(0xf26b17).lerp(new T.Color(0xffcd3a),.5+.5*pos.getY(i));
    colors.push(tint.r,tint.g,tint.b);
  }
  geometry.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  const ball=new T.Mesh(geometry,fruit);
  ball.scale.set(r,r*.94,r);
  ball.position.copy(point);
  parent.add(ball);
  const stem=point.clone().addScaledVector(up,r*.91);
  leaves.limb([stem,stem.clone().add(vec(.025,.18,-.08)),stem.clone().add(vec(.04,.41,-.29))],.016,.024,4,palette[1][0]);
  for(const s of [-1,1]){
    const d=vec(s,.18+rand()*.77,.12).normalize();
    leaves.leaf(stem,d,vec(d.y,-d.x,0).normalize(),r*1.4,r*.42,tone(palette[0],.55+rand()*.26));
  }
}

function orchardTree(parent, side, tier, x,z,scale) {
  const rand=randomStream(8191+side*197+tier*941);
  const root=group(parent,side*x,.02,z,scale);
  const branches=new PlantMesh(), leaves=new PlantMesh();
  const wood=new T.Color(tier===0?0x915134:0x826147);
  const lean=side*(.12+rand()*.21);
  const crown=motionPivot(root,"orchard-sway",[0,1.85,0],side);
  const trunk=[vec(0,-.05,0),vec(-lean*.38,.49,.04),vec(lean*.45,1.48,-.06),
    vec(lean,2.18,.03),vec(-lean*.26,3.25,-.1),vec(lean,4.7,0)];
  branches.limb(trunk,.42,.056,12,wood);
  const layers=[
    // branch height, radius of spread, crown height, number of branches
    [1.58,1.46,3.43,5],[2.24,1.16,4.68,5],[3.21,.61,5.56,3]
  ];
  for(const [height,spread,top,number] of layers){
    const start=trunk[height<2?2:height<3?3:4];
    for(let j=0;j<number;j++){
      const a=(j+rand()*.35)*Math.PI*2/number+height*.66+side*.43;
      const arch = !tier && top>5 ? -.46*side : 0;
      const dx=spread*Math.cos(a)+arch,dz=spread*Math.sin(a);
      const tip=vec(dx,top+(rand()-.48)*.84,dz);
      const joint=vec(dx*.67,height+.89+rand()*.3,dz*.68);
      branches.limb([start,vec(dx*.4+lean*.56,height+.29,dz*.21),joint,tip],.155,.036,7,wood);
      const fork=tip.clone().add(vec(-Math.sin(a)*.62,-.39,.46*Math.cos(a)));
      branches.limb([joint,joint.clone().lerp(fork,.61).add(vec(.08,-.09,.08)),fork],.07,.018,5,wood);
      const colors=palette[tier===0 && j===1 && top<4 ? 1 : tier];
      const size=.79+rand()*.32;
      cluster(leaves,tip,vec(size,size*.86,size*.87),colors,tier===0?70:22,
        tier===0 ? .362 : .434,rand,(top-4.1)*.076);
      cluster(leaves,fork,vec(.58,.49,.56),colors,tier===0?29:10,.308,rand,(top-4.6)*.07);
      if(!tier && dz>-.28 && top<5.3){
        for(let k=0;k<2;k++){
          const p=tip.clone().add(vec((k-.5)*.42,-.42-rand()*.28-k*.09,size*.75));
          orange(crown,leaves,p,.116+rand()*.048,rand);
        }
      }
    }
  }
  // The smaller branch reaches the edge of portrait framing above the shutters.
  if(tier===0) {
    const end=vec(-1.81*side,4.12,.38);
    branches.limb([trunk[4],vec(-1.32*side,3.47,.39),end],.115,.019,7,wood);
    cluster(leaves,end,vec(.61,.55,.52),palette[0],45,.26,rand,.04);
    orange(crown,leaves,end.clone().add(vec(-side*.28,-.25,.43)),.131,rand);
  }
  branches.add(root,bark);
  leaves.add(crown,foliage);
}

// Soft five-petalled flowers with a shallow cup and a pollen centre.
const flowers = new T.MeshStandardMaterial({name:"BugGO petals",vertexColors:true,roughness:.74,side:T.DoubleSide});
const petalColors=[0xff685c,0xffba39,0xfff6cd,0xff8090,0xfff9dd].map(c=>new T.Color(c));

function floret(batch, center, radius, tint, rand) {
  const phase=rand()*Math.PI;
  const normal=vec(rand()-.5,.14+rand()*.88,1).normalize();
  const across=vec(1,0,-normal.x/normal.z).normalize();
  const rising=vec(0,0,0).crossVectors(normal,across);
  for(let k=0;k<5;k++){
    const a=phase+k*Math.PI*.4;
    const axis=across.clone().multiplyScalar(Math.cos(a)).addScaledVector(rising,Math.sin(a));
    const side=vec(0,0,0).crossVectors(axis,normal);
    const base=batch.positions.length/3;
    batch.point(center,tint,.58);
    for(let j=0;j<6;j++){
      const angle=j*Math.PI/5;
      const p=center.clone().addScaledVector(axis,(.62+.42*Math.sin(angle))*radius)
        .addScaledVector(side,.39*radius*Math.cos(angle)).addScaledVector(normal,radius*(.32-.14*Math.sin(angle)));
      batch.point(p,tint,1.06);
      if(j)batch.indices.push(base,base+j,base+j+1);
    }
    const i=batch.positions.length/3;
    batch.point(center.clone().addScaledVector(normal,radius*.34),new T.Color(0xffef88));
    batch.point(center.clone().addScaledVector(axis,radius*.34).addScaledVector(side,radius*.26).addScaledVector(normal,radius*.12),new T.Color(0xffaf34));
    batch.point(center.clone().addScaledVector(axis,radius*.34).addScaledVector(side,-radius*.26).addScaledVector(normal,radius*.12),new T.Color(0xffaf34));
    batch.indices.push(i,i+1,i+2);
  }
}

export function bouquet(parent,x,y,z,radius,count,seed) {
  const rand=randomStream(seed);
  const leaves=new PlantMesh(), petals=new PlantMesh();
  const pos=vec(x,y,z);
  for(let i=0;i<count;i++){
    const a=i*2.39996+seed;
    const spread=Math.sqrt((i+.5)/count);
    const stemBase=pos.clone().add(vec(Math.cos(a)*radius*.24,0,Math.sin(a)*radius*.24));
    const head=pos.clone().add(vec(Math.cos(a)*spread,1.16-spread*.6+rand()*.18,Math.sin(a)*spread).multiplyScalar(radius));
    leaves.limb([stemBase,stemBase.clone().lerp(head,.52).addScaledVector(up,radius*.13),head],.014,.007,3,palette[0][1]);
    for(const s of [-1,1]){
      const axis=vec(Math.cos(a+s*.92),.12+rand()*.94,Math.sin(a+s*.92)).normalize();
      const side=vec(axis.y,-axis.x,.08).normalize();
      leaves.leaf(stemBase.clone().lerp(head,.21),axis,side,radius*.86,radius*.24,tone(palette[0],.26+rand()*.48));
    }
    floret(petals,head,Math.min(.148,radius*(.31+rand()*.133)),petalColors[(i+seed)%5],rand);
  }
  leaves.add(parent,foliage);
  petals.add(parent,flowers);
}

export function plantGrass(parent, pathX) {
  const rand=randomStream(3407);
  const grass=new PlantMesh();
  for(let i=0;i<880;i++){
    const z=rand()*(i<590 ? 7 : 32);
    const x=pathX(z)+(1.32+rand()**1.6*4.63)*(i%2?1:-1);
    const length=.065+rand()*.16;
    const base=vec(x,.02,z);
    const color=tone(palette[2],.22+rand()*.55);
    for(let j=0;j<3;j++) {
      const a=i+j*2.1;
      const lean=vec(Math.cos(a),0,Math.sin(a));
      const side=vec(-lean.z,0,lean.x);
      const h=length*(.71+.38*rand());
      const mid=base.clone().addScaledVector(up,h*.65).addScaledVector(lean,h*.22);
      const idx=grass.positions.length/3;
      grass.point(base,color,.39);
      grass.point(mid.clone().addScaledVector(side,.023),color,.75);
      grass.point(mid.clone().addScaledVector(side,-.023),color,.75);
      grass.point(base.clone().addScaledVector(up,h).addScaledVector(lean,h*.76),color,1.23);
      grass.indices.push(idx,idx+1,idx+2,idx+1,idx+3,idx+2);
    }
  }
  grass.add(parent,foliage);
}

export function plantBorders(parent,side,shade) {
  const rand=randomStream(480+side*19);
  const leaves=new PlantMesh(), petals=new PlantMesh();
  function shrub(x,z,r,style) {
    const h=r*(.65+rand()*.4);
    shade(parent,x,.031,z,r*1.22,r);
    cluster(leaves,vec(x,h*.77,z),vec(r,h,r*.85),palette[style],Math.round(42*r),r*.56,rand,.055);
    if(style===3)for(let j=0;j<4;j++){
      const dx=(rand()-.5)*r*1.19;
      floret(petals,vec(x+dx,h*(1.22+rand()*.43),z+r*.59),r*.173,petalColors[j%2?2:3],rand);
    }
    // Radial rosette of longer blades around the skirt of the shrub.
    for(let j=0;j<9;j++){
      const a=j*2.39996;
      const axis=vec(Math.cos(a),.16+rand(),Math.sin(a)).normalize();
      const side=vec(axis.y,-axis.x,0).normalize();
      leaves.leaf(vec(x+r*.75,.03,z+.29*r),axis,side,r*(.54+rand()*.32),r*.134,tone(palette[1],.28+.47*rand()));
    }
  }
  for(let i=0;i<31;i++){
    const x=side*(2.72+rand()*5.58);
    const z=rand()*1.14+(Math.abs(x)>5?2.27:-.17);
    shrub(x,z,.27+rand()*.29,[1,0,3,2,1][i%5]);
  }
  // Continue the planting along the path visible in portrait layouts.
  for(let i=0;i<16;i++){
    const z=4.76+i*.68+rand()*.68;
    const x=side*(3.32+rand()*.92)+.11*(z-4);
    shrub(x,z,.36+rand()*.38,[0,1,3,1,2][i%5]);
  }
  leaves.add(parent,foliage);
  petals.add(parent,flowers);
}

export function plantWelcomeTrees(parent,side) {
  orchardTree(parent,side,0,7.12,.54,side<0?1.19:1.13);
  orchardTree(parent,side,1,10.64,-3.57,side<0?1.28:1.47);
  orchardTree(parent,side,2,7.53,-8.72,side<0?1.42:1.39);
}
