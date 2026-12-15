import {createCreatureKit,createHammock} from './creatures.js';
import {CatmullRomCurve3,Group,Mesh,TorusGeometry,TubeGeometry,Vector3} from '../house/vendor.js';
import {createMapArt} from './map-art.js';

export const GAMEPLAY_TYPES=Object.freeze(['Spider','Fly','GoldenFly','Rope','Anchor','AutomaticAnchor','ElasticRope','CollectibleStar','WoodenBlock','LeafPlatform','BranchPlatform','MushroomBouncePad','MovingMushroom','Spring','WindFan','RotatingGear','MovingPlatform','ConveyorBelt','Pulley','Counterweight','PressureSwitch','MovingDoor','FallingRock','CrystalObstacle','FloatingBubble','GravitySwitch','AntCarrier','BeetleObstacle','DragonflyWindZone','SporeDraft','SpikeTrap','TeleportPortal','ElectricTrap','PatrolBee']);
export function createGameplayObjects(root,{detailed=false}={}){
 const art=createMapArt(),pool=new Map(),active=[],cuts=new Map();let visualTime=0;
 const coilPoints=Array.from({length:65},(_,i)=>new Vector3(Math.cos(i/64*Math.PI*12)*.22,i/64,Math.sin(i/64*Math.PI*12)*.22));
 const coil=art.own(new TubeGeometry(new CatmullRomCurve3(coilPoints),100,.027,5,false));
 const portalRing=art.own(new TorusGeometry(1,.065,6,40));
 const ring=(parent,color,r,kind='light')=>{const node=new Mesh(portalRing,art.material(color,kind));node.scale.setScalar(r);parent.add(node);return node;};
 const mesh=(parent,...args)=>art.mesh(parent,...args);
 function addCaveWarning(parent,refs,y){
  const marker=new Group();parent.add(marker);marker.position.set(0,y,.22);marker.visible=false;refs.caveWarning=marker;
  refs.caveWarningSign=mesh(marker,'cone',0xe5a343,0,.14,0,.14,.26,.035);
  mesh(marker,'box',0xfff5d7,0,.15,.05,.022,.072,.018);mesh(marker,'round',0xfff5d7,0,.088,.05,.014,.014,.012);
  refs.caveWarningDots=[-1,0,1].map(i=>mesh(marker,'round',0xe5a343,i*.1,-.045,.01,.033,.033,.025));
  refs.caveWarningColors=[art.material(0xe5a343),art.material(0xdd6d58)];
 }
 function caveWarning(rope,game){
  const window=Math.max(.1,Math.min(20,Number(rope?.warningSeconds)||1)),remaining=(rope?.breakAfter??.7)-(game.time-(rope?.created??0));
  return {active:!!rope&&!rope.cut&&rope.type==='fragile'&&remaining>0&&remaining<=window,fraction:Math.max(0,Math.min(1,remaining/window))};
 }
 function showCaveWarning(refs,phase,game,reduced){
  if(!refs.caveWarning)return;refs.caveWarning.visible=phase.active;
  const material=refs.caveWarningColors[phase.fraction<=1/3?1:0];refs.caveWarningSign.material=material;
  refs.caveWarningDots.forEach((dot,i)=>{dot.visible=i<Math.ceil(phase.fraction*3);dot.material=material;});
  refs.caveWarningSign.scale.x=.14*(reduced?1:1+Math.sin(game.time*12)*.05);
 }
 function classicCharacter(type,color){
  const group=new Group(),refs={legs:[],pupils:[],wings:[]},spider=type==='Spider',gold=type==='GoldenFly';
  if(spider){
   mesh(group,'round',color??0xd98246,0,.05,0,.36,.28,.30);mesh(group,'round',color??0xf0ac6b,0,.17,.22,.31,.29,.27);
   for(const side of[-1,1])for(let i=0;i<4;i++){const joint=new Group();group.add(joint);joint.position.set(side*.27,.03+(i-1.5)*.06,0);joint.rotation.z=side*(.5+i*.2);mesh(joint,'stem',0x97674c,side*.11,-.08,(i-1.5)*.09,.035,.30,.035).rotation.z=side*.8;mesh(joint,'round',0xaf7956,side*.21,-.17,(i-1.5)*.09,.045,.045,.045);mesh(joint,'stem',0xa16b50,side*.26,-.28,(i-1.5)*.09,.03,.25,.03).rotation.z=-side*.35;refs.legs.push({joint,side,i});}
  }else{
   mesh(group,'round',color??(gold?0xe9bb4e:0x5b9f9b),0,0,0,.16,.14,.17);mesh(group,'round',color??(gold?0xffd575:0x8cc4b6),0,.06,.15,.15,.14,.12);
   for(const side of[-1,1]){const wing=new Group();group.add(wing);wing.position.set(side*.07,.14,-.03);const blade=mesh(wing,'round',0xe4f9f2,side*.07,.13,0,.09,.20,.025);blade.material=blade.material.clone();blade.material.transparent=true;blade.material.opacity=.72;refs.wings.push({wing,side});}
   for(let i=0;i<4;i++)mesh(group,'stem',0x50686a,(i%2?1:-1)*.10,-.13,(Math.floor(i/2)-.5)*.12,.012,.12,.012).rotation.z=(i%2?1:-1)*.6;
  }
  for(const side of[-1,1]){const x=side*(spider?.135:.07),y=spider?.27:.11,z=spider?.43:.25,r=spider?.13:.075;mesh(group,'round',0xfff8e9,x,y,z,r,r*1.1,r*.7);const pupil=mesh(group,'round',0x303443,x,y-.01,z+r*.6,r*.48,r*.64,r*.35);refs.pupils.push({pupil,x,y:y-.01,z:z+r*.6});mesh(group,'round',0xffffff,x-r*.12,y+r*.2,z+r*.95,r*.14,r*.14,r*.1);}
  refs.mouth=mesh(group,'round',0x85575d,0,spider?-.02:-.02,spider?.44:.265,spider?.11:.045,spider?.035:.02,.025);
  if(!spider)group.scale.setScalar(1.4);
  return {group,refs};
 }
 const character=detailed?createCreatureKit(art):classicCharacter;
 const mascot=character('Spider');
 function make(type){
  const node=new Group();root.add(node);const actor={type,node,refs:{},extras:[],config:null,impactAt:-10,caughtAt:null};
  actor.reset=config=>{
   actor.extras.forEach(material=>material.dispose());actor.extras=[];art.release(node);node.clear();node.visible=true;node.scale.setScalar(1);node.rotation.set(0,0,0);actor.config=config;actor.collider={radius:config.radius,w:config.w,h:config.h};actor.caughtAt=null;actor.impactAt=-10;actor.catchCount=0;actor.chewUntil=0;actor.lastVisited=0;
   const w=config.w??1,h=config.h??.22,r=config.radius??.45;
   const refs=actor.refs={};
   if(['Spider','Fly','GoldenFly'].includes(type)){const built=character(type,config.color);node.add(built.group);if(detailed&&type==='Spider')node.add(createHammock(art));actor.refs={...built.refs,character:built.group};for(const{wing}of built.refs.wings)wing.traverse(child=>{if(child.isMesh&&child.material.transparent)actor.extras.push(child.material);});}
   else if(!detailed&&(['Rope','ElasticRope'].includes(type))){actor.refs.thread=mesh(node,'stem',type==='ElasticRope'?0x7ccaca:config.type==='fragile'?0xe2b7d2:0xfff4dd,0,0,0,.021,1,.021);if(config.visualStyle==='cave-warning'){refs.normalThreadMaterial=refs.thread.material;refs.caveWarningColors=[art.material(0xe5a343),art.material(0xdd6d58)];}}
   else if(!detailed&&(type==='Anchor'||type==='AutomaticAnchor')){mesh(node,'disc',type==='AutomaticAnchor'?0x8ebdb0:0xc49971,0,0,-.05,.15,.12,.15).rotation.x=Math.PI/2;mesh(node,'round',0xffd990,0,0,.05,.07,.07,.07);if(config.visualStyle==='cave-warning')addCaveWarning(node,refs,.22);}
   else if(!detailed&&(type==='CollectibleStar')){mesh(node,'star',0xf4c553,0,0,0,.21,.21,.21,'gold');mesh(node,'star',0xffdf8b,-.02,.025,.025,.145,.145,.145);}
   else if(['Rope','ElasticRope'].includes(type)){refs.edge=mesh(node,'stem',0x25435a,0,0,-.025,.046,1,.033,'basic');
    refs.thread=mesh(node,'stem',type==='ElasticRope'?0x7ccaca:config.type==='fragile'?0xe2b7d2:0xf9ffff,0,0,0,.026,1,.026,'basic');if(config.visualStyle==='cave-warning'){refs.normalThreadMaterial=refs.thread.material;refs.caveWarningColors=[art.material(0xe5a343),art.material(0xdd6d58)];}}
   else if(type==='Anchor'||type==='AutomaticAnchor'){const auto=type==='AutomaticAnchor';
    mesh(node,'disc',auto?0x158e92:0x734024,0,0,0,.205,.13,.205).rotation.x=Math.PI/2;
    ring(node,auto?0x8affec:0xffba55,.168,'gold').position.z=.08;
    mesh(node,'round',auto?0x82e9ee:0xffbd41,0,0,.088,.115,.115,.085,'gold');
    mesh(node,'round',0xffffe4,-.034,.037,.164,.035,.03,.012,'basic');if(config.visualStyle==='cave-warning')addCaveWarning(node,refs,.22);}
   else if(type==='CollectibleStar'){mesh(node,'star',0x944017,0,-.015,-.038,.24,.24,.19,'basic');
    mesh(node,'star',0xffaa0a,0,0,0,.225,.225,.225,'basic');
    mesh(node,'star',0xffe750,0,.012,.049,.17,.17,.16,'light');
    refs.spark=mesh(node,'round',0xffffe2,-.045,.058,.093,.036,.017,.017,'basic');
    refs.spark.rotation.z=.48;}
   else if(['MushroomBouncePad','MovingMushroom'].includes(type)){actor.refs.cap=mesh(node,'round',type==='MovingMushroom'?0xc299bd:0xd99ba9,0,0,.03,w/2,h*.65,.32);for(let i=0;i<3;i++)mesh(node,'round',0xffe7bc,(i-1)*w*.23,h*.42,.24,.055,.035,.035);mesh(node,'stem',0xe4d5b3,0,-.44,-.18,.10,.8,.10);}
   else if(type==='Spring'){const spring=new Mesh(coil,art.material(0xb2bfc1,'gold'));spring.position.y=-.6;spring.scale.set(w*.6,.55,.8);node.add(spring);actor.refs.coil=spring;mesh(node,'box',0xdea76f,0,0,0,w,h,.5);mesh(node,'box',0xad8e69,0,-.65,-.05,w*.9,.12,.5);}
   else if(['WindFan','SporeDraft','DragonflyWindZone'].includes(type)){
    const fan=new Group();node.add(fan);fan.position.set(-w/2-.28,0,0);mesh(fan,'disc',0x9bbabc,0,0,0,.35,.15,.35).rotation.x=Math.PI/2;const blades=new Group();fan.add(blades);actor.refs.blades=blades;
    for(let i=0;i<4;i++){const blade=mesh(blades,'leaf',type==='DragonflyWindZone'?0xb5d5a2:0xe6d3a6,0,0,.12,.15,.18,.2);blade.rotation.z=i*Math.PI/2;}
    actor.refs.air=[];for(let i=0;i<8;i++){const particle=mesh(node,'round',0xc8e8c7,0,0,.03,.025,.025,.025,'basic');actor.refs.air.push(particle);}
    if(type==='DragonflyWindZone'){mesh(fan,'round',0x719f9a,0,0,.18,.11,.3,.1);for(const side of[-1,1])mesh(fan,'leaf',0xe0eee0,side*.03,0,.16,.3,.25,.2).rotation.z=side*1.3;}
   }
   else if(type==='RotatingGear'&&config.visualStyle==='warehouse-rotor'){
    // This authored warehouse rotor has a rectangular rotating collider. Show its full span.
    refs.rotorBar=mesh(node,'box',0xa58b67,0,0,0,w,h,.18);
    mesh(node,'box',0xdac396,0,h*.24,.105,w*.96,h*.16,.04);
    mesh(node,'box',0x7b958f,0,-h*.24,.105,w*.96,h*.16,.04);
    const hub=Math.min(w,h)*.33;
    mesh(node,'disc',0xc4a67d,0,0,.13,hub,.08,hub).rotation.x=Math.PI/2;
    for(let i=0;i<8;i++){const a=i*Math.PI/4,tooth=mesh(node,'box',0xd8b98b,Math.cos(a)*hub,Math.sin(a)*hub,.13,hub*.28,hub*.28,.07);tooth.rotation.z=a;}
    mesh(node,'round',0x7d858b,0,0,.19,hub*.45,hub*.45,.035);
    for(const side of [-1,1])mesh(node,'round',0xf0d29b,side*w*.41,0,.13,h*.18,h*.18,.03);
   }
   else if(type==='RotatingGear'){mesh(node,'disc',0xc4a67d,0,0,0,r*.8,.22,r*.8).rotation.x=Math.PI/2;for(let i=0;i<10;i++){const a=i*Math.PI/5;const tooth=mesh(node,'box',0xd8b98b,Math.cos(a)*r*.82,Math.sin(a)*r*.82,0,r*.28,r*.26,.22);tooth.rotation.z=a;}mesh(node,'round',0x7d858b,0,0,.13,r*.2,r*.2,.07);}
   else if(type==='CrystalObstacle'){for(let i=0;i<3;i++){const crystal=mesh(node,'cone',i%2?0xbaa8cf:0x9ebcd2,(i-1)*w*.26,0,0,w*.24,h,.25);crystal.rotation.z=(i-1)*.17;}}
   else if(type==='SpikeTrap'){
    mesh(node,'box',0x937f91,0,-h*.30,0,w,h*.30,.34);
    refs.spikes=[];const count=Math.max(3,Math.min(9,Math.ceil(w/.19)));
    for(let i=0;i<count;i++)refs.spikes.push(mesh(node,'cone',i%2?0xf1c3a6:0xdcb1ae,((i+.5)/count-.5)*w,h*.10,.025,w/count*.43,h*.70,.14));
    refs.warning=mesh(node,'star',0xebbc78,0,-h*.32,.195,.075,.075,.03,'light');
   }
   else if(type==='TeleportPortal'){
    const portalColor=config.color??0x9c88d8;
    refs.portalOuter=ring(node,portalColor,r);refs.portalInner=ring(node,0xb7e9dd,r*.80);refs.portalInner.position.z=.04;
    const veil=mesh(node,'disc',0xceb9ec,0,0,-.045,r*.78,.025,r*.78,'basic');veil.rotation.x=Math.PI/2;
    veil.material=veil.material.clone();veil.material.transparent=true;veil.material.opacity=.17;veil.material.depthWrite=false;actor.extras.push(veil.material);
    refs.portalMotes=[];for(let i=0;i<6;i++)refs.portalMotes.push(mesh(node,'round',i%2?0xf8dda3:0xc6f4df,0,0,.075,r*.065,r*.065,r*.045,'light'));
    refs.portalPulse=ring(node,0xffdf9c,r*1.08);refs.portalPulse.position.z=.08;refs.portalPulse.visible=false;
   }
   else if(type==='ElectricTrap'){
    mesh(node,'box',0x9d978d,0,-h*.12,-.04,w,h*.76,.32);
    for(const side of[-1,1]){mesh(node,'stem',0xc7b9a0,side*w*.42,0,.12,.06,h*.90,.06);mesh(node,'round',0xebc378,side*w*.42,h*.40,.12,.095,.07,.09,'gold');}
    refs.charge=mesh(node,'round',0x9bb8ac,0,-h*.08,.15,.08,.07,.045,'light');
    refs.electricArcs=[];for(let i=0;i<7;i++){const arc=mesh(node,'box',0xb5edfa,(i/6-.5)*w*.75,(i%2?.13:-.13)*h,.19,w*.15,.025,.03,'light');arc.rotation.z=(i%2?1:-1)*.55;arc.visible=false;refs.electricArcs.push(arc);}
    refs.electricHalo=ring(node,0xf3c375,Math.max(w,h)*.60);refs.electricHalo.scale.y=h*.75;refs.electricHalo.position.z=.10;
   }
   else if(type==='PatrolBee'){
    refs.beeModel=new Group();node.add(refs.beeModel);const body=refs.beeModel;
    mesh(body,'round',0xefbc59,-r*.12,0,0,r*.80,r*.57,r*.55);
    for(const x of[-.40,-.03,.33]){const band=mesh(body,'disc',0x82674b,r*x,0,.005,r*.55,r*.085,r*.53);band.rotation.z=Math.PI/2;}
    mesh(body,'cone',0x8c7258,-r*.99,-r*.03,0,r*.16,r*.32,r*.16).rotation.z=Math.PI/2;
    mesh(body,'round',0xf2cf82,r*.56,r*.10,r*.10,r*.48,r*.48,r*.45);
    refs.beeWings=[];for(const side of[-1,1]){const wing=new Group();wing.position.set(side*r*.22,r*.33,-r*.10);body.add(wing);const blade=mesh(wing,'round',0xe4f9f2,side*r*.23,r*.38,0,r*.22,r*.55,.025);blade.material=blade.material.clone();blade.material.transparent=true;blade.material.opacity=.72;blade.material.depthWrite=false;actor.extras.push(blade.material);refs.beeWings.push({wing,side});}
    for(const side of[-1,1]){const x=r*(.55+side*.19),y=r*.24,z=r*.47;mesh(body,'round',0xfff6e8,x,y,z,r*.22,r*.27,r*.15);mesh(body,'round',0x343541,x+r*.035,y-r*.01,z+r*.11,r*.10,r*.15,r*.075);mesh(body,'round',0xffffff,x+r*.025,y+r*.08,z+r*.18,r*.035,r*.035,r*.025);mesh(body,'stem',0x8b7054,r*(.55+side*.17),r*.58,r*.08,.018,r*.38,.018).rotation.z=-side*.28;}
    for(const side of[-1,1])for(let i=0;i<3;i++)mesh(body,'stem',0x8b7054,r*(i-1)*.27,-r*.55,side*r*.28,.014,r*.33,.014).rotation.z=side*.55;
   }
   else if(type==='FloatingBubble'){const sphere=mesh(node,'round',0xb9eeed,0,0,0,r,r,r*.65);sphere.material=sphere.material.clone();sphere.material.transparent=true;sphere.material.opacity=.28;sphere.material.depthWrite=false;actor.extras.push(sphere.material);mesh(node,'round',0xf4ffff,-r*.32,r*.32,r*.55,r*.18,r*.10,.015,'basic');}
   else if(type==='PressureSwitch'||type==='GravitySwitch'){mesh(node,'box',0x87958b,0,-h*.35,0,w,h*.7,.35);actor.refs.button=mesh(node,'box',type==='GravitySwitch'?0xb39fd1:0xe2a588,0,h*.2,.025,w*.8,h*.6,.3);if(type==='GravitySwitch')mesh(node,'cone',0xffe6a9,0,.22,.10,.10,.28,.10).rotation.z=Math.PI;}
   else if(type==='Pulley'){mesh(node,'disc',0x9fa7a4,0,0,0,.25,.15,.25).rotation.x=Math.PI/2;actor.refs.wheel=mesh(node,'box',0xe2bb85,0,0,.12,.38,.055,.05);}
   else if(type==='LeafPlatform'){const leaf=mesh(node,'leaf',0x8fbb7e,-w/2,0,0,h/.7,w/1.55,.4);leaf.rotation.z=-Math.PI/2;leaf.rotation.x=.16;mesh(node,'box',0xadc98a,0,0,.06,w,h*.4,.1);}
   else if(type==='BranchPlatform'){mesh(node,'stem',0xba936c,0,0,0,h*.55,w,h*.55).rotation.z=Math.PI/2;for(const side of[-1,1])mesh(node,'round',0xddba8c,side*w*.47,0,0,h*.57,h*.57,h*.57);}
   else if(['MovingPlatform','ConveyorBelt','AntCarrier','WoodenBlock','MovingDoor'].includes(type)){
    mesh(node,'box',type==='MovingDoor'?0xb69372:type==='MovingPlatform'?0xafb8a8:0xc6a27a,0,0,0,w,h,.44);
    if(type==='WoodenBlock'||type==='MovingDoor'){for(const x of[-w*.36,w*.36])mesh(node,'box',0xe3c497,x,0,.245,.06,h*.9,.04);const brace=mesh(node,'box',0xe1bd8d,0,0,.26,.07,Math.hypot(w,h)*.85,.04);brace.rotation.z=Math.atan2(w,h);}
    if(type==='ConveyorBelt'){actor.refs.rollers=[];for(let i=0;i<6;i++){const roller=mesh(node,'disc',0x8c9998,(i/5-.5)*w,-h*.2,.24,.07,.07,.07);roller.rotation.x=Math.PI/2;actor.refs.rollers.push(roller);}}
    if(type==='AntCarrier'){actor.refs.antLegs=[];for(const side of[-1,1]){for(let i=0;i<3;i++)mesh(node,'round',0xb2774f,side*w*.26+(i-1)*.09,-.25,.05,.09,.08,.08);for(let i=0;i<4;i++){const leg=mesh(node,'stem',0x865f4d,side*w*.26+(i-1.5)*.08,-.37,.05,.014,.18,.014);leg.rotation.z=(i%2?1:-1)*.45;actor.refs.antLegs.push(leg);}}}
   }
   else if(type==='BeetleObstacle'){mesh(node,'round',0x859c85,0,0,0,r,r*.66,r*.7);mesh(node,'round',0xb9ad78,0,-r*.5,.06,r*.65,r*.4,r*.55);for(const side of[-1,1])for(let i=0;i<3;i++)mesh(node,'stem',0x6b7770,side*r*.8,(i-1)*r*.38,0,.025,r*.6,.025).rotation.z=side*(.65+i*.2);}
   else if(type==='Counterweight'||type==='FallingRock'){const size=type==='Counterweight'?r*2:r;mesh(node,type==='Counterweight'?'box':'rock',type==='Counterweight'?0x9a9c98:0x9298a5,0,0,0,size,size,size);if(type==='FallingRock'&&config.visualStyle==='cave-warning')addCaveWarning(node,refs,r+.2);}
   else throw Error('No Three.js object factory for '+type);
  };
  actor.update=(game,time,reduced)=>updateActor(actor,game,time,reduced);
  actor.dispose=()=>{art.release(node);actor.extras.forEach(material=>material.dispose());node.removeFromParent();};return actor;
 }
 function take(type,config,index){const key=type+':'+index;if(!pool.has(key))pool.set(key,make(type));const actor=pool.get(key);actor.reset(config);active.push(actor);return actor;}
 function reset(game){for(const actor of pool.values())actor.node.visible=false;active.length=0;cuts.clear();let index=0;
  for(const body of game.bodies)take(body.role==='weight'?body.type:body.type,{...body,id:body.id},index++);
  for(const target of game.targets)take('Spider',target,index++);
  for(const object of game.objects)take(object.type,object,index++);
  for(const star of game.stars)take('CollectibleStar',star,index++);
  for(const rope of game.ropes){take(rope.type==='elastic'?'ElasticRope':'Rope',rope,index++);take('Anchor',{id:rope.id+'-anchor',rope:rope.id,...(rope.visualStyle==='cave-warning'?{visualStyle:rope.visualStyle}:{})},index++);}
 }
 const up=new Vector3(0,1,0),from=new Vector3(),to=new Vector3(),delta=new Vector3();
 function update(game,time,reduced){visualTime=time;
  // Automatically attached ropes enter the same bounded actor pool.
  for(const rope of game.ropes)if(!active.some(actor=>actor.config.id===rope.id&&['Rope','ElasticRope'].includes(actor.type)))take(rope.type==='elastic'?'ElasticRope':'Rope',rope,100+game.ropes.indexOf(rope));
  for(const actor of active)actor.update(game,time,reduced);
 }
 function updateActor(actor,game,time,reduced){const{node,type,refs,config}=actor;let state;
   if(type==='Spider')state=game.targets.find(target=>target.id===config.id);
   else if(['Fly','GoldenFly','Counterweight','FallingRock'].includes(type))state=game.bodies.find(body=>body.id===config.id);
   else if(type==='CollectibleStar')state=game.stars.find(star=>star.id===config.id);
   else if(type==='Anchor')state=game.ropes.find(rope=>rope.id===config.rope);
   else if(type==='Rope'||type==='ElasticRope')state=game.ropes.find(rope=>rope.id===config.id);
   else state=game.objects.find(object=>object.id===config.id);
   if(!state){node.visible=false;return;}actor.state=state;node.visible=true;
   if(!detailed&&type==='CollectibleStar'){node.visible=!state.collected&&state.visible!==false&&!state.expired;node.position.set(...state.point,.25);node.rotation.z=reduced?0:Math.sin(time*1.3+state.id)*.07;return;}
   if(type==='CollectibleStar'){node.visible=!state.collected&&state.visible!==false&&!state.expired;node.position.set(...state.point,.49);const phase=time*3+state.point[1]*2;
    node.rotation.z=reduced?0:Math.sin(phase)*.09;
    refs.spark.visible=reduced||Math.sin(phase)>.05;
    node.scale.setScalar(reduced?1:1+.056*Math.sin(phase));return;}
   if(type==='Anchor'){node.position.set(...state.anchor,.14);node.visible=!state.cut;showCaveWarning(refs,caveWarning(state,game),game,reduced);return;}
   if(type==='Rope'||type==='ElasticRope'){
    if(config.visualStyle==='cave-warning'){const phase=caveWarning(state,game);refs.thread.material=phase.active?refs.caveWarningColors[phase.fraction<=1/3?1:0]:refs.normalThreadMaterial;}
    const body=game.bodies.find(body=>body.id===state.body);let shrink=1;if(state.cut){if(!cuts.has(state.id))cuts.set(state.id,time);shrink=Math.max(0,1-(time-cuts.get(state.id))/.22);}node.visible=shrink>0&&!body.caught;
    from.set(...state.anchor,.20);to.set(body.x,body.y,.20);delta.copy(to).sub(from);node.position.copy(from).addScaledVector(delta,shrink*.5);const length=delta.length();
    node.quaternion.setFromUnitVectors(up,delta.normalize());node.scale.set(1,length*shrink,1);return;
   }
   node.position.set(state.x,state.y,['Fly','GoldenFly'].includes(type)?.34:.14);node.rotation.z=state.angle??0;
   if(type==='FallingRock'&&config.visualStyle==='cave-warning')showCaveWarning(refs,caveWarning(game.ropes.find(r=>r.body===state.id&&r.type==='fragile'&&r.visualStyle==='cave-warning'),game),game,reduced);
   if(type==='Spider'){
    node.position.y-=.10;const fly=game.bodies.find(body=>body.role!=='weight'&&!body.caught)??game.primary;const distance=Math.hypot(fly.x-state.x,fly.y-state.y),happy=game.state==='won',sad=game.state==='lost';
    if(!reduced&&happy)node.position.y+=Math.abs(Math.sin(time*5))*.06;if(state.caught>actor.catchCount){actor.catchCount=state.caught;actor.chewUntil=time+.6;}refs.mouth.scale.y=.035*(distance<.8&&!state.caught?2.6:time<actor.chewUntil?1.2+Math.sin(time*12)*.7:1);
    refs.pupils.forEach(({pupil,x,y,z})=>pupil.position.set(x+Math.max(-.035,Math.min(.035,(fly.x-state.x)*.035)),y+Math.max(-.035,Math.min(.035,(fly.y-state.y)*.025))-(sad?.035:0),z));
    if(!detailed){refs.legs.forEach(({joint,side,i})=>joint.rotation.z=side*(.5+i*.2)+(reduced?0:Math.sin(time*2+i)*.025)+(sad?side*.15:0));return;}
    refs.legs.forEach(({joint,side,i,rest})=>joint.rotation.z=rest+side*((sad?-.15:0)+(reduced?0:Math.sin(time*3+i)*.074)));
    const blink=reduced?1:1-.91*Math.pow(Math.max(0,Math.cos(time*1.87)),260);
    refs.eyes.forEach(eye=>eye.scale.y=blink);
    refs.character.rotation.z=reduced?0:.064*Math.sin(time*2.7);
    refs.character.scale.setScalar(1+(reduced?0:.022*Math.sin(time*3.5)));
   }else if(type==='Fly'||type==='GoldenFly'){
    if(state.visited.length>actor.lastVisited){actor.lastVisited=state.visited.length;actor.impactAt=time;}const impact=Math.max(0,1-(time-actor.impactAt)/.20);refs.character.scale.set(1.4*(1+impact*.12),1.4*(1-impact*.10),1.4);
    if(state.caught){actor.caughtAt??=time;node.scale.setScalar(Math.max(0,1-(time-actor.caughtAt)*3));node.visible=time-actor.caughtAt<.34;}else{node.scale.setScalar(1);node.rotation.z=Math.max(-.3,Math.min(.3,-state.vx*.055));}
    refs.wings.forEach(({wing,side})=>wing.rotation.z=side*((detailed?-.32:.35)+(reduced?0:Math.sin(time*(state.vy<-3?48:33))*.42)));refs.mouth.scale.y=.02*(state.vy<-3?2:1);
   }else if(refs.cap){const squash=Math.max(0,1-(game.time-(state.deformedAt??-10))/.25);refs.cap.scale.y=(config.h??.18)*.65*(1-squash*.35);}
   if(refs.coil)refs.coil.scale.y=.55*(1-Math.max(0,1-(game.time-(state.deformedAt??-10))/.25)*.35);
   if(refs.blades){refs.blades.rotation.z=state.active?time*12:0;refs.air.forEach((particle,i)=>{particle.visible=state.active;const p=(time*.55+i/8)%1,fx=config.force?.[0]??1,fy=config.force?.[1]??0,d=Math.hypot(fx,fy)||1,travel=(p-.5)*(Math.abs(fx)>Math.abs(fy)?config.w??2:config.h??2);particle.position.set(fx/d*travel-fy/d*Math.sin(i*2)*.35,fy/d*travel+fx/d*Math.sin(i*2)*.35,.03);});}
   if(refs.rollers)refs.rollers.forEach(roller=>roller.rotation.z=time*(config.speed??1)*4);
   if(refs.antLegs)refs.antLegs.forEach((leg,i)=>leg.rotation.z=Math.sin(time*9+i)*.3);
   if(refs.button){const active=state.used||state.state==='active';refs.button.position.y=(active?-.1:.2)*(config.h??.15);refs.button.material=art.material(active?0x8db798:type==='GravitySwitch'?0xb39fd1:0xe2a588);}
   if(type==='FloatingBubble')node.visible=state.state!=='popped';
   if(type==='AutomaticAnchor')node.scale.setScalar(state.used?1:1+(reduced?0:Math.sin(time*2)*.05));
   if(type==='SpikeTrap'){node.userData.mechanic='spike';refs.warning.visible=state.active;refs.warning.scale.setScalar(.075*(reduced?1:1+Math.sin(time*3)*.08));refs.spikes.forEach((spike,i)=>spike.material=art.material(state.active?(i%2?0xf1c3a6:0xdcb1ae):0xaaa4a2));}
   if(type==='TeleportPortal'){
    const active=state.active!==false,impact=Math.max(0,1-(game.time-(state.lastTeleportAt??-10))/.45);
    refs.portalOuter.material=art.material(active?(config.color??0x9c88d8):0x9a9b9e,active?'light':'standard');
    refs.portalInner.rotation.z=reduced?0:time*.75;
    refs.portalMotes.forEach((mote,i)=>{const a=i*Math.PI/3+(reduced?0:time*.55);mote.visible=active;mote.position.set(Math.cos(a)*(config.radius??.45)*.9,Math.sin(a)*(config.radius??.45)*.9,.075);});
    refs.portalPulse.visible=active&&impact>0;refs.portalPulse.scale.setScalar((config.radius??.45)*(1.08+(1-impact)*.65));
    node.userData.portalPulse=impact;node.userData.active=active;
   }
   if(type==='ElectricTrap'){
    const phase=state.active===false?'safe':state.telegraph??'safe',warning=phase==='warning',charged=phase==='active';
    refs.charge.material=art.material(charged?0xb4efff:warning?0xffc458:0x9bb8ac,'light');
    refs.electricHalo.visible=warning||charged;refs.electricHalo.material=art.material(charged?0xa7ecff:0xffc458,'light');
    refs.electricHalo.rotation.z=reduced?0:Math.sin(time*(charged?10:4))*.025;
    refs.electricArcs.forEach((arc,i)=>{arc.visible=charged;arc.scale.y=.025*(reduced?1:1+Math.sin(time*24+i)*.3);});
    node.userData.telegraph=phase;
   }
   if(type==='PatrolBee'){
    refs.beeModel.scale.x=state.vx<-.001?-1:1;
    refs.beeWings.forEach(({wing,side})=>wing.rotation.z=side*(.35+(reduced||state.active===false?0:Math.sin(time*38)*.42)));
    node.userData.facing=refs.beeModel.scale.x;
   }
 }
 return {art,mascot:mascot.group,reset,update,pool,dispose(){for(const actor of pool.values())actor.dispose();pool.clear();art.release(mascot.group);art.dispose();}};
}
