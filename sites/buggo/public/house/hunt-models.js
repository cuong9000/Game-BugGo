import {
  BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute,
  Group, Mesh, MeshStandardMaterial, Object3D, SphereGeometry
} from './vendor.js';
import {connectEvolutionRig} from './character-evolution.js';

const sides=[-1,1], ink=0x13172a, pearl=0xfff9dc, gold=0xffae14;

// Each insect is batched into a carapace and two independently flapping wings.
function sculptor(){
  const sphere=new SphereGeometry(1,12,8),detail=new SphereGeometry(1,10,7);
  const taper=new CylinderGeometry(.024,1,1,7).translate(0,.5,0);
  const satin=new MeshStandardMaterial({vertexColors:true,roughness:.38});
  const polished=new MeshStandardMaterial({vertexColors:true,roughness:.27,metalness:.035});
  const pose=new Object3D(),pigment=new Color();
  function sculpt(parent,name,x,y,z,draw,gloss=false){
    const positions=[],normals=[],colors=[],index=[];
    function place(source,tint,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0){
      pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(rx,ry,rz,'YXZ');pose.updateMatrix();
      const geo=source.clone().applyMatrix4(pose.matrix);
      const first=positions.length/3,count=geo.attributes.position.count;
      pigment.setHex(tint);
      positions.push(...geo.attributes.position.array);normals.push(...geo.attributes.normal.array);
      for(let i=0;i<count;i++)colors.push(pigment.r,pigment.g,pigment.b);
      for(let i=0;i<geo.index.count;i++)index.push(first+geo.index.getX(i));
      geo.dispose();
    }
    draw(...[sphere,detail,taper].map(source=>place.bind(null,source)));
    const geometry=new BufferGeometry();
    geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
    geometry.setAttribute('normal',new Float32BufferAttribute(normals,3));
    const attr=new Float32BufferAttribute(colors,3);
    geometry.setAttribute('color',attr);geometry.setIndex(index);
    const mesh=new Mesh(geometry,gloss?polished:satin);
    mesh.name=name;mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  function finish(){for(const shape of [sphere,detail,taper])shape.dispose();}
  return {sculpt,finish};
}

// gecko-evolution.glb is built by the same gecko() as the living-room mascot.
// It has separate joints for its hands and legs and no baked-in tongue or prey.
export function createHuntGecko(evolution){
  const parts=new Map();
  evolution.traverse(node=>{
    const motion=node.userData.motion;
    if(motion){
      if(!parts.has(motion))parts.set(motion,[]);
      parts.get(motion).push(node);
    }
    if(node.isMesh){
      const material=node.material;
      const pigment=material.color.getHex();
      material.roughness=Math.min(material.roughness,.31);
      if(pigment===0x241410||pigment===0xa36629)material.roughness=.14;
      if(pigment===0xcde064)material.roughness=.47;
      node.castShadow=false;
    }
  });
  const first=id=>parts.get(id)[0];
  const body=first('breathe'),head=first('gecko-head'),mouth=first('arena-mouth');
  const jaw=first('arena-jaw'),smile=first('arena-smile'),tail=first('gecko-tail');
  const hand=parts.get('evo-arm').find(arm=>arm.userData.direction===1);
  const gaze=parts.get('gecko-gaze'),eyelids=parts.get('blink');
  const rig=connectEvolutionRig(body,{housePalette:true});
  const jawY=jaw.position.y,mouthY=mouth.position.y;
  let armRest=0;
  function pose(age){
    // Keep the hatchling's fingers and belly readable even at gameplay scale.
    const shape=rig.pose(3.7+(age-1)*.7);
    armRest=hand.rotation.z;
    return shape;
  }
  function animate(t,open,blink,x,y,greeting=0){
    for(const eye of gaze)eye.rotation.set(.205+y*.34,-.33+x*.37,0);
    for(const lid of eyelids)lid.scale.y=1-.936*blink;
    smile.scale.y=.77+open*.44;
    jaw.position.y=jawY-open*.055;
    mouth.position.y=mouthY-open*.049;
    hand.rotation.z=armRest+greeting*(.42+.135*Math.sin(t*12));
    tail.rotation.y=Math.sin(t*2.81)*(.114+greeting*.13);
  }
  return {body,head,mouth,pose,animate};
}

export function createHuntInsect(kind){
  const boss=kind==='boss',rare=kind==='rare',bee=kind==='bee';
  const paint=bee?0xffc116:rare?0xffb014:boss?0x994afb:0x32848f;
  const stripe=rare?0xc5550a:bee?0x402141:boss?0x441788:0x266b78;
  const {sculpt,finish}=sculptor(),fly=new Group();fly.name=kind;
  sculpt(fly,'carapace',0,.51,0,(oval,bead,tip)=>{
    oval(stripe,0,-.017,-.193,.384,.346,.588);
    oval(paint,0,.008,-.194,.394,.337,.546);
    for(const z of [-.423,-.093])oval(stripe,0,.002,z,.416,.352,.091);
    for(const s of sides){
      for(let j=-1;j<=1;j++){
        bead(ink,s*.256,-.331,j*.179,.039,.176,.046,.21,0,s*.493);
        bead(stripe,s*.33,-.463,j*.179+.012,.047,.048,.079);
      }
      bead(ink,s*.14,.423,.284,.032,.18,.031,-.4,0,-s*.38);
      bead(bee?stripe:gold,s*.211,.575,.22,.058);
    }
    if(bee)tip(ink,0,-.059,-.761,.109,.254,.101,-Math.PI/2);
    oval(paint,0,.069,.332,.411,.392,.337);
    for(const s of sides){
      oval(ink,s*.205,.116,.551,.215,.254,.179);
      oval(bee?pearl:rare?0xffef87:0xfff9eb,s*.206,.12,.574,.198,.226,.178);
      oval(ink,s*.174,.107,.665,.144,.177,.131);
      bead(0xffffff,s*.171-.036,.169,.785,.054);
      bead(pearl,s*.171+.045,.06,.787,.019);
      if(boss||bee)oval(stripe,s*.194,.297,.657,.196,.048,.082,0,0,s*.371);
    }
    oval(ink,0,-.059,.673,.075,.076,.112);
  },true);
  for(const s of sides){
    const wing=sculpt(fly,'wing',s*.109,.791,-.211,(oval,bead)=>{
      oval(rare?0xffdd67:0xb6d9ec,s*.167,.254,-.158,.177,.399,.049,-.418,0,-s*.617);
      oval(rare?pearl:0xe5f2f4,s*.169,.272,-.12,.14,.346,.041,-.418,0,-s*.617);
      bead(0xffffff,s*.221,.29,-.079,.021,.275,.037,-.418,0,-s*.617);
    });
    wing.userData={motion:'fly-wing',direction:s};
  }
  finish();
  return fly;
}
