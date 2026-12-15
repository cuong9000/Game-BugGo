import {createHouseDriver,animateHouseDriver,batchPaintedParts} from './house-driver.js';
import {BoxGeometry,Group,Mesh,MeshStandardMaterial,SphereGeometry,CylinderGeometry,TorusGeometry,LatheGeometry,TubeGeometry,CatmullRomCurve3,Vector2,Vector3,Shape,ExtrudeGeometry,MeshBasicMaterial} from '../house/vendor.js';

// All geometry/materials belong to this factory; six vehicles share cached resources.
export function createKartFactory(){
 const geometries=new Map(),materials=new Map();
 const geometry=(key,build)=>{if(!geometries.has(key))geometries.set(key,build());return geometries.get(key);};
 const material=(color,kind='paint')=>{const key=color+kind;if(!materials.has(key))materials.set(key,new MeshStandardMaterial({color,roughness:kind==='rubber'?.9:kind==='fur'?.83:kind==='metal'?.3:.36,metalness:kind==='metal'?.65:.03}));return materials.get(key);};
 const batch=(parent,key,roughness,exclude)=>batchPaintedParts(parent,geometry,materials,key,roughness,exclude);
 const orb=geometry('orb',()=>new SphereGeometry(1,16,10));
 function mesh(parent,geo,color,x,y,z,sx=1,sy=sx,sz=sx,kind){const m=new Mesh(geo,material(color,kind));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
 function rounded(w,h,d,r=.12){return geometry(`box:${w}:${h}:${d}:${r}`,()=>{const s=new Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);const g=new ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:1,curveSegments:3,steps:1});g.translate(0,0,-(d-2*r)/2);return g;});}
 function tube(parent,points,r,color,key,kind){return mesh(parent,geometry(key,()=>new TubeGeometry(new CatmullRomCurve3(points.map(p=>new Vector3(...p))),14,r,7,false)),color,0,0,0,1,1,1,kind);}
 const headGeo=geometry('sculpted-head',()=>{const g=new SphereGeometry(1,24,16),a=g.attributes.position;for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i),z=a.getZ(i);const front=Math.max(0,z);a.setXYZ(i,x*(1-.12*Math.max(0,y)),y*.9,z*.85+front*front*.16-.05);}g.computeVertexNormals();return g;});
 const bodyGeo=geometry('pear-body',()=>new LatheGeometry([new Vector2(0,0),new Vector2(.23,.03),new Vector2(.31,.18),new Vector2(.3,.35),new Vector2(.22,.52),new Vector2(.12,.62),new Vector2(0,.65)],18));
 const earGeo=geometry('curved-ear',()=>{const points=[];for(let i=0;i<=10;i++){const t=i/10*Math.PI/2;points.push(new Vector2(Math.sin(t)*.32,.08*Math.cos(t)));}return new LatheGeometry(points,24);});
 const wheelGeo=geometry('tire',()=>new TorusGeometry(.29,.115,10,28)),rimGeo=geometry('rim',()=>new CylinderGeometry(.2,.2,.17,16));
 const palettes=[0xa9aebb,0xa77b5f,0xf3eee5,0x454b5b,0xe0b66b,0xdfc9a9],paint=[0xffab09,0xa5d9e5,0xde9163,0xca9d67,0x7acfc7,0xa6b4e9];
 function make(index){const group=new Group(),chassis=new Group(),driver=new Group(),wheels=[],cargo=[];group.add(chassis);chassis.add(driver);const color=paint[index],fur=palettes[index];
  mesh(chassis,rounded(1.28,.38,1.82,.13),color,0,.47,0);mesh(chassis,rounded(.8,.16,1.24,.06),0x393e4b,0,.33,0,1,1,1,'metal');
  mesh(chassis,rounded(1.48,.15,.22,.06),index===0?0x25243a:0xe6e3d8,0,.42,1.04,1,1,1,'metal');mesh(chassis,rounded(1.48,.15,.22,.06),0x6f7783,0,.42,-1.02,1,1,1,'metal');
  mesh(chassis,rounded(.72,.55,.2,.08),0x635565,0,.8,-.29);mesh(chassis,rounded(.69,.12,.5,.04),0x53475a,0,.57,-.06);
  for(const side of [-1,1]){
   mesh(chassis,rounded(.28,.18,1.3,.06),color,side*.68,.61,0);
   if(index!==0)mesh(chassis,orb,0xfff6cc,side*.47,.65,.88,.14,.085,.08);mesh(chassis,orb,0xe66c62,side*.45,.59,-.94,.12,.055,.04);
   for(const z of [-.65,.66]){
    const pivot=new Group();pivot.position.set(side*.79,.35,z);chassis.add(pivot);wheels.push(pivot);
    const tire=mesh(pivot,wheelGeo,0x30313b,0,0,0,1,1,1,'rubber');tire.rotation.y=Math.PI/2;
    const rim=mesh(pivot,rimGeo,index===0?0x272339:0xd6e0e3,0,0,0,1,1,1,'metal');rim.rotation.z=Math.PI/2;
    mesh(pivot,orb,index===0?0xff5b0b:color,side*.13,0,0,.025,.095,.095);
    const tread=geometry('tread',()=>new BoxGeometry(.185,.034,.061));
    for(let k=0;k<20;k++){
     const a=k*Math.PI/10;
     mesh(pivot,tread,0x3f3e49,0,Math.sin(a)*.391,Math.cos(a)*.391).rotation.x=Math.PI/2-a;
    }
    if(index===0){
     mesh(pivot,geometry('hub-ring',()=>new TorusGeometry(.189,.017,6,24)),0xffb10e,side*.098,0,0).rotation.y=Math.PI/2;
     for(let j=0;j<5;j++){
      const a=j*Math.PI*.4;
      mesh(pivot,geometry('hub-stud',()=>new CylinderGeometry(.018,.02,.033,6)),0x695762,side*.105,Math.sin(a)*.133,Math.cos(a)*.133).rotation.z=Math.PI/2;
     }
    }
    batch(pivot,'wheel:'+index+':'+side,.45);
    const spring=mesh(chassis,geometry('spring',()=>new TorusGeometry(.09,.025,5,8)),0x89999e,side*.53,.45,z,1,1,1,'metal');spring.rotation.y=Math.PI/2;
   }
  }
  const steering=new Group();steering.position.set(0,.94,.48);steering.rotation.x=.65;chassis.add(steering);mesh(steering,geometry('steering',()=>new TorusGeometry(.2,.035,7,18)),0x5b4c43,0,0,0);tube(steering,[[-.18,0,0],[0,-.02,0],[.18,0,0]],.025,0xb3bbc1,'steer-spoke','metal');
  const engine=mesh(chassis,rounded(.65,.24,.35,.05),0x7a8b93,0,.65,-.7,1,1,1,'metal');for(let i=0;i<4;i++)mesh(engine,rounded(.035,.24,.35,.01),0xc1c8c7,-.25+i*.16,.02,0);
  for(const side of [-1,1])tube(chassis,[[side*.3,.53,-.6],[side*.45,.48,-.9],[side*.45,.48,-1.14]],.07,0xaab6bd,`exhaust:${side}`,'metal');
  // Broad handmade toy shells, rather than colour-only kart variants.
  if(index===0){
   const hood=mesh(chassis,rounded(.98,.24,.55,.07),0xffc137,0,.71,.67);
   for(const [x,z,r] of [[-.337,.12,.071],[-.176,.003,.056],[.278,.061,.103],[.077,.137,.042],[.397,-.09,.037]]){
    mesh(hood,orb,0xffe791,x,.19,z,r+.014,.01,r+.014);
    mesh(hood,orb,0xe9951c,x,.193,z,r,.011,r);
   }
   batch(hood,'hood-spots',.33);
   // A two-level splitter, brake ducts, sill guards and raised wing frame the yellow nose.
   const panel=geometry('aero-panel',()=>new BoxGeometry(1,1,1));
   function bar(color,x,y,z,w,h,d){return mesh(chassis,panel,color,x,y,z,w,h,d);}
   const graphite=0x18182b,red=0xff3810,gold=0xffb008;
   bar(graphite,0,.27,1.072,1.63,.082,.234);
   bar(red,0,.265,1.191,1.64,.033,.018);
   bar(0x090a15,0,.433,1.185,.78,.185,.031);
   for(let j=-4;j<=4;j++)bar(0x535065,j*.075,.433,1.205,.024,.148,.014).rotation.z=-.31;
   for(const s of [-1,1]){
    bar(red,s*.564,.431,1.17,.3,.14,.051);
    bar(graphite,s*.564,.431,1.199,.212,.086,.018);
    bar(0x242338,s*.714,.81,.045,.28,.092,1.522).rotation.x=.045;
    bar(gold,s*.715,.843,.05,.226,.067,1.485).rotation.x=.045;
    bar(red,s*.84,.545,0,.089,.183,.712);
    for(let j=-1;j<=1;j++)bar(graphite,s*.894,.56,j*.127,.027,.148,.054).rotation.x=.36;
    bar(graphite,s*.456,.86,-.854,.069,.538,.128).rotation.x=-.31;
    bar(red,s*.778,1.122,-.966,.064,.235,.438).rotation.x=.18;
    for(let j=0;j<3;j++)bar(0xffdb49,s*(.41+j*.128),1.17,-.958,.07,.025,.27).rotation.y=s*.32;
    bar(0x141827,s*.513,.631,-1.032,.42,.18,.112);
    const nozzle=geometry('nozzle',()=>new CylinderGeometry(.121,.095,.25,16));
    mesh(chassis,nozzle,0x453848,s*.45,.452,-1.128).rotation.x=Math.PI/2;
    const lip=geometry('nozzle-lip',()=>new TorusGeometry(.106,.02,6,16));
    mesh(chassis,lip,0xf59635,s*.45,.452,-1.252);
   }
   bar(graphite,0,1.114,-.958,1.562,.098,.316);
   bar(red,0,1.115,-1.125,1.562,.058,.026);
   const lamps=new Group();chassis.add(lamps);lamps.name='kart-lights';
   for(const s of [-1,1]){
    for(let i=0;i<3;i++)mesh(lamps,panel,0xff2314,s*(.394+i*.113),.63,-1.092,.074,.11,.024).rotation.z=s*.22;
    mesh(lamps,orb,0xfff9b4,s*.572,.648,1.024,.074,.059,.024);
    mesh(lamps,orb,0xff5c0e,s*.45,.452,-1.251,.088,.088,.008);
    mesh(lamps,panel,0xffec92,s*.556,.435,1.211,.168,.027,.013);
   }
   batch(lamps,'kart-bulbs',.2);
   const bulbs=new MeshBasicMaterial({vertexColors:true,toneMapped:false});materials.set('bulbs',bulbs);
   lamps.children[0].material=bulbs;
   for(const side of [-1,1]){
    mesh(chassis,orb,0x70472b,side*.572,.644,.949,.119,.101,.05);
    mesh(chassis,orb,0xffeba0,side*.572,.644,.974,.094,.078,.052);
    mesh(chassis,orb,0xfffceb,side*.568,.662,.992,.058,.046,.045);
   }
  }
  if(index===1){mesh(chassis,rounded(.73,.52,.5,.05),0xf4f0df,0,.85,-.72);mesh(chassis,rounded(.75,.16,.5,.04),0x77b8d7,0,1.16,-.72);}
  if(index===2){const cookie=mesh(chassis,geometry('cookie',()=>new CylinderGeometry(.5,.5,.18,16)),0xc99457,0,.67,-.65);for(let j=0;j<7;j++)mesh(cookie,orb,0x614436,Math.sin(j*2.4)*.32,.1,Math.cos(j*2.4)*.32,.05,.02,.05);}
  if(index===3){mesh(chassis,geometry('peanut-shell',()=>new LatheGeometry([new Vector2(0,-.45),new Vector2(.3,-.35),new Vector2(.4,-.18),new Vector2(.27,0),new Vector2(.4,.22),new Vector2(.25,.4),new Vector2(0,.46)],16)),0xc6a06b,0,.72,-.56,.8,.65,.8).rotation.x=Math.PI/2;}
  if(index===4){const can=mesh(chassis,geometry('soda-can',()=>new CylinderGeometry(.28,.28,.8,18)),0x61b9ac,0,.82,-.63);can.rotation.x=Math.PI/2;mesh(chassis,rounded(.85,.12,.36,.04),0xedf1d8,0,.7,.7);}
  if(index===5){mesh(chassis,rounded(.9,.26,.54,.08),0xc7a2db,0,.72,.66);for(const side of [-1,1])mesh(chassis,orb,0xf8edc4,side*.33,.76,.93,.11,.1,.05);}
  const rider=index===0 ? createHouseDriver(driver,{geometry,mesh,tube,batch}) : makeOpponent();
  function makeOpponent(){
  // Sculpted driver: lathed body, deformed head, curved ear shells and tube limbs.
  const mouse=mesh(driver,bodyGeo,fur,0,.58,.02,1,1,1,'fur');const head=mesh(driver,headGeo,fur,0,1.45,.06,.47,.48,.43,'fur');
  const ears=[],eyes=[],hands=[];
  for(const side of [-1,1]){
   const ear=new Group();ear.position.set(side*.39,1.76,-.02);ear.rotation.x=Math.PI/2;ear.rotation.z=-side*.16;driver.add(ear);ears.push(ear);mesh(ear,earGeo,fur,0,0,0,1,1,1,'fur');mesh(ear,earGeo,0xe9b2bc,0,.013,0,.76,1,.76,'fur');
   const eye=new Group();eye.position.set(side*.19,1.5,.4);driver.add(eye);eyes.push(eye);mesh(eye,orb,0xfff8ec,0,0,0,.13,.16,.075);mesh(eye,orb,0x32303a,0,.01,.058,.075,.1,.035);mesh(eye,orb,0xffffff,-.02,.046,.087,.023,.03,.016);
   mesh(driver,headGeo,0xe0d4cd,side*.13,1.32,.43,.18,.13,.13,'fur');
   tube(driver,[[side*.24,1.1,.02],[side*.37,.98,.22],[side*.17,.96,.47]],.065,fur,`arm:${side}`,'fur');hands.push(mesh(driver,orb,0xdbb3ab,side*.18,.96,.48,.09,.07,.08,'fur'));
   tube(driver,[[side*.17,.71,.1],[side*.23,.66,.27],[side*.25,.62,.46]],.075,fur,`leg:${side}`,'fur');mesh(driver,orb,0xdbc1b9,side*.25,.62,.47,.1,.07,.16,'fur');
   for(let j=0;j<3;j++)tube(driver,[[side*.1,1.32,.5],[side*.3,1.32+(j-1)*.05,.49],[side*.44,1.33+(j-1)*.07,.46]],.008,0x786976,`whisker:${side}:${j}`);
  }
  mesh(driver,orb,0xdb99a7,0,1.34,.55,.08,.065,.065);const mouth=tube(driver,[[-.09,1.24,.45],[0,1.21,.48],[.09,1.24,.45]],.018,0x65505a,'mouth');
  const tail=new Group();driver.add(tail);tube(tail,[[0,.69,-.25],[.1,.56,-.56],[.36,.52,-.86],[.42,.59,-1.1],[.24,.65,-1.25]],.045,0xd3a4ad,'tail','fur');
  // Accessories give each silhouette its own readable identity.
  if(index===4){for(const side of [-1,1]){const lens=mesh(driver,geometry('goggle',()=>new TorusGeometry(.12,.025,7,16)),0xe0b35f,side*.18,1.72,.35);mesh(driver,orb,0x526b7b,side*.18,1.72,.35,.105,.08,.025,'metal');}tube(driver,[[-.43,1.69,.1],[0,1.83,-.28],[.43,1.69,.1]],.035,0x685044,'goggle-strap');}
  if(index===2){mesh(driver,headGeo,0x9fc5e2,0,1.67,.02,.45,.31,.41);mesh(driver,rounded(.12,.04,.66,.01),0xfff5de,0,1.95,.02);}
  if(index===3){mesh(driver,headGeo,0x718cb0,0,1.78,-.04,.42,.15,.37);mesh(driver,rounded(.64,.04,.35,.02),0x536f99,0,1.79,.29);}
  if(index===1||index===5){const scarfColor=index===1?0xd96b59:0x72b7ca;mesh(driver,geometry('scarf',()=>new TorusGeometry(.22,.06,7,16)),scarfColor,0,1.12,.04).rotation.x=Math.PI/2;tube(driver,[[.13,1.1,-.06],[.26,1.03,-.28],[.3,.92,-.44]],.09,scarfColor,'scarf-tail:'+index);}
  for(const ear of ears)batch(ear,'rival-ear:'+index,.57);
  for(const eye of eyes)batch(eye,'rival-eye',.19);
  batch(driver,'rival-body:'+index,.58,[mouse,head,mouth]);
  return {mouse,head,ears,eyes,hands,tail,mouth};
  }
  // Number plates are mesh bars with one through six short embossed marks.
  mesh(chassis,rounded(.48,.25,.06,.02),0xfff8df,0,.52,-1.15);const digits=['bc','abged','abgcd','fgbc','afgcd','afgecd'],segments={a:[0,.085,.13,.025],g:[0,0,.13,.025],d:[0,-.085,.13,.025],f:[-.075,.043,.025,.075],b:[.075,.043,.025,.075],e:[-.075,-.043,.025,.075],c:[.075,-.043,.025,.075]};for(const key of digits[index]){const [x,y,w,h]=segments[key];mesh(chassis,rounded(w,h,.025,.005),0x6a5350,x,.52+y,-1.19);}
  for(let j=0;j<3;j++){const c=mesh(chassis,rounded(.16,.12,.18,.02),0xffd362,(j-1)*.2,.87,-.42);c.visible=false;cargo.push(c);}
  const attachments={};for(const [name,x,y,z] of [['RearLeftWheelFX',-.79,.2,-.65],['RearRightWheelFX',.79,.2,-.65],['FrontLeftWheelFX',-.79,.2,.66],['FrontRightWheelFX',.79,.2,.66],['ExhaustFX',.45,.48,-1.14],['WeaponSpawnFX',0,.8,1],['ShieldFX',0,.9,0],['GroundFX',0,.02,0],['CenterImpactFX',0,.65,0]]){const a=new Group();a.position.set(x,y,z);chassis.add(a);attachments[name]=a;}
  batch(chassis,'racing-shell:'+index,.34,[engine,...cargo]);
  batch(engine,'motor-fins',.42);
  batch(steering,'steering-wheel',.44);
  return{group,chassis,driver,...rider,wheels,cargo,steering,engine,attachments};
 }
 function animate(kart,{time,speed,steer=0,boost=false,hit=false,won=false,reduced=false,preview=false},dt){const moving=Math.min(1,speed/12),lean=reduced?0:steer*.12;kart.driver.rotation.z+=(-lean-kart.driver.rotation.z)*(1-Math.exp(-dt*12));kart.driver.rotation.x=reduced?0:boost?-.1:0;kart.driver.position.y=reduced?0:Math.sin(time*3)*.008+Math.sin(time*18)*moving*.012;kart.steering.rotation.z=-steer*.35;
  if(kart.wedge){
   animateHouseDriver(kart,{time,speed,steer,boost,hit,won,reduced,preview});
   return;
  }
  for(const [i,e]of kart.ears.entries())e.rotation.z=(i?-.16:.16)+(reduced?0:Math.sin(time*11+i)*moving*.04);kart.tail.rotation.y=reduced?0:Math.sin(time*4)*.055-steer*.16;
  const blink=Math.sin(time*1.9+1)> .994;for(const e of kart.eyes)e.scale.y=blink?.08:hit?1.15:1;kart.head.rotation.z=reduced?0:hit?Math.sin(time*25)*.1:won?Math.sin(time*7)*.08:0;kart.mouth.scale.y=boost||won?1.12:1;
 }
 return{make,animate,dispose(){for(const g of geometries.values())g.dispose();for(const m of materials.values())m.dispose();}};
}
