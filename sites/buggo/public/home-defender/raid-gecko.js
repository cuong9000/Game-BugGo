import {
 BufferGeometry,CircleGeometry,Color,CylinderGeometry,Float32BufferAttribute,Group,
 Mesh,MeshBasicMaterial,MeshStandardMaterial,Object3D,SphereGeometry
} from '../house/vendor.js';
import {geckoStage} from './gecko-evolution-config.js';

// The skin, markings and crest change together. Keep the same amber eyes,
// split scarlet scarf and dark saddle through all four evolutions.
const stages=[
 {skin:0x78ca22,shade:0x237539,light:0xd1fb52,crest:0xff591d,edge:0xffbb22},
 {skin:0x06b760,shade:0x005747,light:0x74f83b,crest:0xff8420,edge:0xffd43b},
 {skin:0x1785f8,shade:0x19368c,light:0x43f9ff,crest:0x21eaff,edge:0xb0ffff},
 {skin:0x9337fa,shade:0x452180,light:0xfa79ff,crest:0xffad08,edge:0xffee75}
];
const ink=0x11152a,plate=0x253049,steel=0x526680,gold=0xffae15,ivory=0xffefba,red=0xed2034;
const sides=[-1,1];
const clamp=value=>Math.max(0,Math.min(value,1));

// A wide, swept ridge with a sharp tip. Faceted edges catch the room lights.
function bladeGeometry(){
 const points=[[0,-.1,.73],[.86,0,.03],[0,.04,-.68],[-.86,0,.03],[0,1,-.94],[0,-.22,0]];
 const vertices=[];
 for(let i=0;i<4;i++){
  const next=(i+1)%4;
  vertices.push(...points[i],...points[next],...points[4],...points[next],...points[i],...points[5]);
 }
 const geo=new BufferGeometry();
 geo.setAttribute('position',new Float32BufferAttribute(vertices,3));geo.computeVertexNormals();
 return geo;
}

// One indexed mesh per articulated part. Source shapes are discarded after
// assembly. Only the named colour ranges need uploading on evolution.
function sculptor(compact,portrait){
 const sphere=new SphereGeometry(1,portrait?20:compact?12:16,portrait?12:compact?8:9);
 const bead=new SphereGeometry(1,portrait?10:compact?7:9,portrait?7:compact?4:5);
 const spike=new CylinderGeometry(.035,1,1,8).translate(0,.5,0),blade=bladeGeometry();
 const pose=new Object3D(),color=new Color(),ranges=new Map();
 const hide=new MeshStandardMaterial({vertexColors:true,roughness:.64});
 const enamel=new MeshStandardMaterial({vertexColors:true,roughness:.29,metalness:.15});
 function joint(parent,name,x,y,z,draw,glossy=false){
  const pos=[],normals=[],colors=[],index=[],patches=[];
  function put(source,tint,x,y,z,sx,sy=sx,sz=sx,rx=0,ry=0,rz=0){
   pose.position.set(x,y,z);pose.rotation.set(rx,ry,rz);pose.scale.set(sx,sy,sz);pose.updateMatrix();
   const part=source.clone().applyMatrix4(pose.matrix);
   const offset=pos.length/3,count=part.attributes.position.count;
   pos.push(...part.attributes.position.array);normals.push(...part.attributes.normal.array);
   if(typeof tint==='string'){patches.push({tint,offset,count});color.setHex(stages[0][tint]);}
   else color.setHex(tint);
   for(let i=0;i<count;i++)colors.push(color.r,color.g,color.b);
   for(let i=0;i<(part.index?.count??count);i++)index.push(offset+(part.index?part.index.getX(i):i));
   part.dispose();
  }
  draw(put.bind(null,sphere),put.bind(null,bead),put.bind(null,blade),put.bind(null,spike));
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(pos,3));
  geometry.setAttribute('normal',new Float32BufferAttribute(normals,3));
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3));geometry.setIndex(index);
  if(patches.length)ranges.set(geometry.attributes.color,patches);
  const mesh=new Mesh(geometry,glossy?enamel:hide);mesh.name=name;mesh.position.set(x,y,z);parent.add(mesh);
  return mesh;
 }
 function paint(level){
  for(const [attr,patches] of ranges){
   for(const {tint,offset,count} of patches){
    color.setHex(stages[level-1][tint]);
    for(let i=offset;i<offset+count;i++)attr.setXYZ(i,color.r,color.g,color.b);
   }
   attr.needsUpdate=true;
  }
 }
 function finish(){for(const shape of [sphere,bead,spike,blade])shape.dispose();}
 return {joint,paint,finish};
}

export function createRaidGecko({compact=false,portrait=false}={}){
 const root=new Group();root.name='raid-gecko';
 const {joint,paint,finish}=sculptor(compact,portrait);
 const shadow=new Mesh(new CircleGeometry(1,22),new MeshBasicMaterial({color:0x071c30,opacity:.32,transparent:true,depthWrite:false}));
 shadow.name='contact';shadow.rotation.x=-Math.PI/2;shadow.scale.set(.75,.87,1);shadow.position.set(0,.052,-.24);root.add(shadow);
 const body=joint(root,'body',0,.46,-.26,(oval,dot)=>{
  oval('shade',0,-.03,0,.46,.34,.8);oval('skin',0,.035,.025,.46,.35,.78);
  oval(ivory,0,-.102,.059,.415,.29,.64);
  for(const s of sides)for(let i=0;i<3;i++)dot('light',s*(.432-i*.034),.115,-.05-i*.18,.049,.072,.062,.35);
 });
 const saddle=joint(body,'saddle',0,.23,-.12,(oval,dot,fin)=>{
  for(let i=0;i<3;i++){
   const z=.27-i*.28,y=.074-i*.034,w=.475-i*.051;
   oval(ink,0,y-.045,z,w,.172,.27);oval(steel,0,y,z,w*.98,.165,.26);
   oval(plate,0,y+.035,z+.035,w*.97,.16,.237);
   for(const s of sides){
    dot(gold,s*w*.78,y+.113,z,.055,.044,.06);
    fin('crest',s*.17,y+.145,z,.103,.19,.18,-.22,0,-s*.53);
   }
  }
 },true);
 const scarf=joint(body,'scarf',0,.11,.43,(oval,dot)=>{
  oval(0x8a1432,0,-.04,0,.53,.21,.33);oval(red,0,.038,0,.55,.205,.335);
  dot(0xff4931,-.46,.055,-.07,.21,.195,.19);
  dot(gold,0,-.04,.317,.124,.124,.04);dot(plate,0,-.04,.346,.077,.077,.033);
 });
 const ribbons=joint(scarf,'ribbons',-.49,.06,-.08,(oval,dot,fin)=>{
  fin(red,-.12,0,0,.194,.85,.144,-1.14,0,.49);
  fin(0xff4329,0,.02,0,.16,.62,.142,-1.01,0,.92);
 });
 const head=joint(body,'head',0,.505,.61,(oval,dot,fin,point)=>{
  oval('skin',0,.015,0,.681,.472,.565);
  oval('shade',0,-.113,.18,.65,.309,.47);
  oval(0x44132b,0,-.211,.286,.57,.157,.434);
  for(const s of sides){
   oval('skin',s*.402,.106,.09,.306,.349,.36);
   oval('shade',s*.397,.091,.285,.29,.316,.242);
   // Paired cheek streaks and pale triangular teeth.
   for(let i=0;i<2;i++)dot('light',s*(.612-i*.049),-.098-i*.079,.312,.053,.046,.153,-.38,s*.43);
   point(0xfffceb,s*.371,-.157,.592,.072,.183,.074,Math.PI,0,-s*.16);
  }
  oval('skin',0,-.073,.355,.599,.21,.383);
  oval('light',0,-.124,.428,.528,.133,.32);
  for(const s of sides){
   dot('shade',s*.122,-.014,.692,.039,.03,.022,-.41,0,s*.33);
   for(let i=0;i<3;i++)dot('light',s*(.218+.081*i),.423-i*.017,-.067-i*.055,.057-i*.008,.03,.067-i*.006);
  }
  fin('light',0,.435,.136,.144,.057,.24,-.2);
 });
 const jaw=joint(head,'jaw',0,-.237,.062,(oval)=>{
  oval(ivory,0,-.015,.211,.561,.126,.444);
  oval(0x681930,0,.044,.239,.52,.091,.402);
  oval(0xff5472,0,.069,.383,.351,.074,.232);
 });
 const mouth=new Object3D();mouth.name='mouth';mouth.position.set(0,-.275,.693);head.add(mouth);
 const eyes=joint(head,'eyes',0,.112,.348,(oval,dot)=>{
  for(const s of sides){
   oval(ink,s*.36,.012,0,.268,.257,.212);
   oval(0xf28007,s*.353,.01,.036,.229,.221,.206);
   oval(0xffd52e,s*.349,.018,.058,.21,.2,.195);
   oval(ink,s*.32,.022,.197,.087,.178,.079,0,-s*.13,-s*.09);
   dot(0xffffff,s*.318-.039,.095,.258,.046,.049,.028);
   dot(0xfff5b1,s*.318+.034,-.049,.271,.018);
  }
 },true);
 const brows=joint(head,'brows',0,.266,.329,(oval,dot,fin)=>{
  for(const s of sides){
   oval(ink,s*.368,0,.037,.337,.093,.187,-.06,s*.08,s*.327);
   oval('shade',s*.36,.056,.031,.336,.089,.184,-.06,s*.08,s*.327);
   oval('light',s*.371,.078,.086,.319,.059,.137,-.06,s*.08,s*.327);
   fin('skin',s*.524,.056,-.106,.122,.256,.205,-.56,0,-s*.85);
  }
 });
 const crown=joint(head,'crest',0,.39,-.134,(oval,dot,fin)=>{
  for(const s of sides)fin('crest',s*.147,-.032,-.044,.128,.281,.266,-.23,0,-s*.39);
  fin('crest',0,0,0,.185,.405,.387,-.18);
  fin('edge',0,.005,.105,.121,.282,.259,-.12);
 });
 const horns=joint(head,'temple-guards',0,.24,-.084,(oval,dot,fin,point)=>{
  for(const s of sides){
   oval(plate,s*.493,.016,0,.199,.163,.238,-.22,0,-s*.48);
   point(gold,s*.494,.055,0,.164,.41,.17,-.61,0,-s*.56);
   point(ivory,s*.563,.157,-.071,.119,.411,.12,-.76,0,-s*.57);
  }
 },true);
 const fins=joint(head,'ear-fins',0,.003,-.14,(oval,dot,fin)=>{
  for(const s of sides)for(let j=0;j<3;j++){
   const x=s*.567,y=.129-j*.121,r=-s*(.77+j*.392);
   fin(ink,x,y,0,.145,.543-j*.055,.308,-.39,0,r);
   fin('crest',x,y,.044,.116,.494-j*.054,.29,-.39,0,r);
   fin('edge',x,y,.083,.057,.434-j*.052,.23,-.39,0,r);
  }
 },true);
 const legs=[];
 for(const s of sides)for(const front of [true,false]){
  const limb=joint(root,(front?'fore':'hind')+(s<0?'-left':'-right'),s*.287,.38,front?.013:-.706,(oval,dot)=>{
   const dir=front?1:-1;
   oval('shade',s*.169,-.059,-dir*.093,.247,.153,.151,0,s*dir*.498,-s*.33);
   oval('skin',s*.323,-.147,-dir*.013,.146,.129,.249,dir*.489);
   oval(plate,s*.352,-.187,dir*.068,.166,.144,.104,dir*.433);
   dot(gold,s*.362,-.218,dir*.143,.148,.13,.048,dir*.433);
   oval('skin',s*.401,-.247,dir*.182,.164,.076,.143);
   // Fanned adhesive toe pads, broader than the fingers.
   for(let j=-1;j<=1;j++){
    const x=s*(.452+.118*j),z=dir*(.314-.057*Math.abs(j));
    dot('skin',x,-.255,z,.045,.042,.136,0,dir*s*(j*.61+.29));
    dot('light',x+s*(j*.056+.042),-.269,z+dir*.092,.071,.044,.075);
   }
  });
  legs.push({limb,side:s,front});
 }
 const tail=[];
 for(let i=0;i<6;i++){
  const r=.228-.03*i;
  tail.push(joint(i?tail[i-1]:body,'tail-'+i,0,i?0:-.043,i?-.292:-.567,(oval,dot,fin)=>{
   oval('skin',0,0,-.152,r,r*.91,.267);
   oval(i%2?plate:'shade',0,0,-.225,r*1.015,r*.93,.087);
   dot(i%2?gold:'light',0,0,-.26,r*.99,r*.9,.039);
   if(i<5)fin('crest',0,r*.74,-.128,r*.575,r*.99,r*.86,-.298);
  }));
 }
 const plume=joint(tail.at(-1),'plume',0,0,-.28,(oval,dot,fin)=>{
  for(const s of [-1,0,1])fin(s?'crest':'edge',s*.054,0,0,.128,s?.304:.485,.135,-1.29,0,s*.632);
 },true);
 finish();

 let stage=0,previousX,previousZ,heading,travel,walk,stride,offsetX,offsetZ,growth;
 const resting=.21;
 function reset(){
  root.visible=false;previousX=previousZ=undefined;
  root.rotation.y=heading=resting;walk=stride=growth=offsetX=offsetZ=travel=0;
 }
 function evolve(level){
  stage=level;paint(stage);
  horns.visible=stage>=2;fins.visible=stage>=3;plume.visible=stage===4;
  crown.scale.setScalar(.86+.095*stage);
  horns.scale.y=stage===4?1.42:1;
  fins.scale.y=stage===4?1:.78;
  saddle.scale.y=.74+.135*stage;
 }

 // Local +Z points through the snout. Measure footsteps from simulated travel,
 // never from the display frame rate or the extra spacing beside the hero.
 function update(pet,player,dt,time,reduced,aim=null,open=false,lunge=0){
  if(!pet.owned||pet.retreat>0){if(root.visible)reset();return;}
  const joining=!root.visible;
  root.visible=true;
  if(stage!==pet.level){
   evolve(geckoStage(pet.level).level);
   growth=joining||reduced?0:.45;
  }
  const dx=pet.x-(previousX??pet.x),dz=pet.z-(previousZ??pet.z),distance=Math.hypot(dx,dz);
  previousX=pet.x;previousZ=pet.z;
  if(distance>.0001){
   heading=Math.atan2(dx,dz);travel=.105;
   stride+=Math.min(distance,.35)*5.5;
  }else travel=Math.max(0,travel-dt);
  if(reduced)walk=travel>0?1:0;
  else walk+=((travel>0?1:0)-walk)*(1-Math.exp(-dt*16));
  const moving=travel>0||walk>.15;
  const desired=aim?Math.atan2(aim.x-pet.x,aim.z-pet.z):moving?heading:resting;
  const turn=Math.atan2(Math.sin(desired-root.rotation.y),Math.cos(desired-root.rotation.y));
  const snap=reduced||(aim&&pet.state!=='prepare');
  if(snap)root.rotation.y=desired;
  else root.rotation.y+=turn*(1-Math.exp(-dt*(aim?22:14)));
  // Make room beside the hero. When the hero turns left and crosses the
  // follow point, let the gecko pass in front of their feet. Drop the
  // offset on approach so contact and the tongue use the simulated target.
  const gapX=pet.x-player.x,gapZ=pet.z-player.z;
  const space=!aim&&pet.state!=='move'?clamp((1.92-Math.hypot(gapX,gapZ))*1.15):0;
  const crossing=clamp((gapX+.75)*1.6);
  const lateral=.54+walk*(.09+.21*Math.abs(Math.cos(heading)))-crossing*.31;
  const front=.17+crossing*clamp(1.54-gapZ);
  const blend=joining||reduced?1:1-Math.exp(-dt*14);
  offsetX+=(lateral*space-offsetX)*blend;offsetZ+=(front*space-offsetZ)*blend;
  root.position.set(pet.x-offsetX,0,pet.z+offsetZ);
  if(!reduced&&lunge>0&&aim){
   const pull=Math.sin(Math.PI*lunge/.2)*.26;
   root.position.x+=(aim.x-pet.x)*pull;root.position.z+=(aim.z-pet.z)*pull;
  }
  growth=Math.max(0,growth-dt);
  const pulse=reduced?0:Math.sin(growth/.45*Math.PI);
  root.scale.setScalar(.92+(stage-1)*.039+pulse*.095);
  const t=reduced?0:time,pace=reduced?0:walk,sway=Math.sin(stride)*pace;
  const breath=Math.sin(t*3.4),roar=stage===3&&open&&!reduced;
  body.position.y=.46+breath*.018+Math.abs(sway)*.041+pulse*.092;
  body.rotation.set(roar?(pet.state==='prepare'?.12:-.13):0,sway*.088,-sway*.039);
  head.rotation.set((aim?-.22:-.53)+pace*.18+breath*.024-(roar?.239:0),
   -sway*.066+Math.sin(t*1.84)*.065*(aim?0:1),-sway*.046);
  eyes.scale.y=reduced?1:1-.93*clamp(1-Math.abs((time+1.2)%3.86-.11)/.105);
  brows.position.y=.266-(open?.046:0);
  jaw.rotation.x=open?(roar?.62:.39):.015;
  mouth.position.y=open?-.337:-.275;
  ribbons.rotation.x=Math.sin(t*6.1)*.113+pace*.34;
  for(const {limb,side,front} of legs){
   const phase=side*(front?1:-1),lift=Math.max(0,Math.cos(stride)*phase)*pace;
   limb.position.y=.38+lift*.118;
   limb.position.z=(front?.013:-.706)+sway*phase*.176;
   limb.rotation.y=side*(front?1:-1)*lift*.28;
  }
  const cyclone=stage===4&&pet.state==='attack'&&!reduced;
  for(let i=0;i<tail.length;i++){
   const wave=Math.sin(t*(cyclone?14:4.1)-i*.57);
   tail[i].rotation.y=(i===0?.66:.405)*(1-pace*.72)+wave*(cyclone?.51:.115)-sway*.105;
   tail[i].rotation.x=(i===0?-.21:.111)+Math.sin(t*3.3-i*.56)*.049;
  }
 }
 function dispose(){
  root.removeFromParent();
  const materials=new Set();
  root.traverse(node=>{if(node.isMesh){node.geometry.dispose();materials.add(node.material);}});
  materials.forEach(material=>material.dispose());root.clear();
 }
 reset();
 return {root,mouth,update,reset,dispose};
}
