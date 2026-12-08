import {skinForestPanel,clearForestPanel} from '../framework/forest-panels.js';
import {BackSide,BoxGeometry,CircleGeometry,Color,CylinderGeometry,GLTFLoader,Group,Mesh,MeshBasicMaterial,MeshStandardMaterial,RingGeometry,SphereGeometry,Vector3} from '../house/vendor.js';
import {DEFENDER_STEP,ENEMIES,SHOP_RARITY,WAVE_SECONDS,WEAPONS} from './config.js';
import {DEFENDER_GAME,DEFENDER_RULES,HomeDefender} from './engine.js';
import {avatar,icon,safe,setting} from '../ui.js';
import {getSiteAudio,SOUND_KEY} from '../audio/audio-manager.js';
import {houseRooms} from '../house/rooms.js';
import {createEvolutionTimeline} from '../gameplay/evolution-stages.js';
import {connectEvolutionRig,createGrowthEffects} from '../house/character-evolution.js';
import {crystalIcon,itemArt,itemTypeIcon} from './item-art.js';
import {createEquipmentSlots,EQUIPMENT_SLOTS,LEVEL_COLORS,placeEquipment,reconcileEquipmentSlots} from './inventory-slots.js';
import {weaponVisual} from './weapon-visual-config.js';
import {UpgradeCard} from './upgrade-card.js';
import {WaveTimerBar,updateWaveTimerBar} from './wave-timer-bar.js';
import {ResourceCounter,createResourceCounter} from './resource-counter.js';
import {FloatingDamageText} from './floating-damage-text.js';
import {geckoStage} from './gecko-evolution-config.js';
import {CombatVFX} from './combat-vfx.js';
import {createDefenderPresentation} from './presentation.js';
import {CameraFeedback} from './camera-feedback.js';
import {CrystalFeedback} from './crystal-feedback.js';
import {EffectObjectPool} from './effect-object-pool.js';
import {createGameOverPresentation,gameOverMarkup} from './game-over.js';
import {applyForestResult} from '../framework/forest-game-over.js';
import {ActorBatchRenderer} from './actor-batch-renderer.js';
import {ACESFilmicToneMapping,CatmullRomCurve3,TubeGeometry} from '../house/vendor.js';
import {HemisphereLight} from '../house/vendor.js';

const BEST_KEY='buggo.home-defender.local.best';
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const SHOP_CARD_COLORS={common:'#fffdf5',uncommon:'#7bc976',rare:'#6bbce8',epic:'#aa82d5',legendary:'#e46e69'};
const unlockedIcon='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 7.5-2"/><path d="M12 15v2"/></svg>';

export function mountHomeDefender(host,view,{signal,onReturnHome,onGamePhase,api,getUser}){
 if(!view){host.textContent='Home Defender cần WebGL. Hãy bật tăng tốc đồ họa rồi thử lại.';return ()=>{};}
 const abort=new AbortController(),options={signal:abort.signal},motionPreference=matchMedia('(prefers-reduced-motion: reduce)');let disposed=false;
 signal.addEventListener('abort',dispose,{once:true});
 const room=houseRooms.find(item=>item.id==='crazy-fly'),world=new Group();world.position.set(room.x,room.y+.2,0);world.scale.setScalar(.18);
 const geometry={sphere:new SphereGeometry(1,14,10),gem:new SphereGeometry(1,4,2),box:new BoxGeometry(1,1,1),cylinder:new CylinderGeometry(1,1,1,10),beam:new CylinderGeometry(.03,.045,1,7),disc:new CircleGeometry(1,20),ring:new RingGeometry(.83,1,40),swingArc:new RingGeometry(.8,1,32,1,-.95,Math.PI*1.35)};
 const materials=new Map();
 const combatVFX=new CombatVFX(world,{quality:innerWidth<650?'medium':'high',reduced:motionPreference.matches});
 const fillLight=new HemisphereLight(0xfff6e5,0xb9b0a0,.45);world.add(fillLight);
 const dyingActors=[],cameraFeedback=new CameraFeedback(),weaponEffectPool=new EffectObjectPool();let qualityPreference=setting('buggo.home-defender.graphics')||'auto',cameraEffects=setting('buggo.home-defender.camera')!=='false';
 motionPreference.addEventListener('change',event=>{combatVFX.reduced=event.matches;},options);
 const basicWeaponMaterial=new MeshBasicMaterial({color:0x000000,wireframe:true});
 const bloodMaterial=new MeshBasicMaterial({color:0xffce88,depthTest:false,depthWrite:false});
 const petOutlineMaterial=new MeshBasicMaterial({color:0x201f1b,side:BackSide});
 function material(color,basic=false){const key=`${color}:${basic}`;if(!materials.has(key))materials.set(key,basic?new MeshBasicMaterial({color,side:2}):new MeshStandardMaterial({color,roughness:.75}));return materials.get(key);}
 function shape(parent,type,color,x,y,z,sx=1,sy=sx,sz=sx){const mesh=new Mesh(geometry[type],material(color));mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);parent.add(mesh);return mesh;}
 function stageWeaponMesh(group,visual){
  const nodes=[];group.traverse(node=>{if(node.isMesh)nodes.push(node);});
  if(!visual.outline){const stageMaterial=material(visual.webglColor),detailMaterial=material(Number.parseInt(visual.stroke.slice(1),16));
   for(const node of nodes)node.material=node.geometry===geometry.ring||Math.min(node.scale.x,node.scale.y,node.scale.z)<.04?detailMaterial:stageMaterial;
   return;}
  const black=material(visual.webglColor,true);
  for(const node of nodes){
   if(node.geometry===geometry.sphere||node.geometry===geometry.disc){
    node.visible=false;
    const outline=new Mesh(geometry.ring,black);outline.position.copy(node.position);outline.rotation.copy(node.rotation);
    if(node.geometry===geometry.sphere&&node.scale.y<.1){outline.rotation.x=-Math.PI/2;outline.position.y+=.065;outline.scale.set(node.scale.x,node.scale.z,1);}
    else outline.scale.set(node.scale.x,node.scale.y,1);
    node.parent.add(outline);
   }else node.material=node.geometry===geometry.ring?black:basicWeaponMaterial;
  }
 }
 const presentation=createDefenderPresentation(),arenaRoom=presentation.room(),hero=presentation.character();world.add(arenaRoom,hero.root);const human=hero.root,actorBatches=new ActorBatchRenderer(world);const crystalFeedback=new CrystalFeedback(world,value=>presentation.crystal(value));
 const contactMaterial=new MeshBasicMaterial({color:0x514437,transparent:true,opacity:.13,depthWrite:false});
 const playerShadow=new Mesh(geometry.disc,contactMaterial);playerShadow.rotation.x=-Math.PI/2;playerShadow.scale.set(.65,.42,1);world.add(playerShadow);
 const playerHealth=new Group();world.add(playerHealth);playerHealth.rotation.x=-.85;
 shape(playerHealth,'box',0x344a4a,0,0,0,1.12,.15,.055);
 const playerHealthFill=shape(playerHealth,'box',0x76cf75,0,0,.042,1.02,.09,.04);
 const petVisual=new Group();world.add(petVisual);
 function disposeRig(scene){const geometries=new Set(),materials=new Set(),textures=new Set();scene.traverse(node=>{if(node.geometry)geometries.add(node.geometry);const own=node.material;if(own)for(const item of Array.isArray(own)?own:[own]){materials.add(item);if(item.map)textures.add(item.map);}});textures.forEach(item=>item.dispose());materials.forEach(item=>item.dispose());geometries.forEach(item=>item.dispose());}
 const fallback=new Group();petVisual.add(fallback);
 shape(fallback,'sphere',0x6bc35d,0,.37,.1,.45,.38,.53);
 shape(fallback,'sphere',0x8bd65e,0,.62,-.34,.48,.4,.43);
 for(const side of [-1,1]){shape(fallback,'sphere',0xfff8e9,side*.23,.78,-.65,.19,.2,.13);shape(fallback,'sphere',0x332d31,side*.25,.79,-.76,.09,.12,.05);}
 shape(fallback,'sphere',0xbad96a,0,.26,.48,.24,.2,.35);
 let loadedRig=null,evolutionRig=null,paintGrowth=null,mouthNode=null,jawNode=null,jawBase=0,tongueTimer=0,tongueTarget=null,petMouthTimer=0,petLunge=0,petLungeTarget=null,tailReturn=0,tailReturnFrom=null,attackHeading=0,petTintLevel=1;
 const petStageColors=[1,2,3,4].map(level=>new Color(geckoStage(level).color)),petTintFrom=petStageColors[0].clone(),petTintTo=petStageColors[0].clone(),petTintCurrent=petStageColors[0].clone(),petTintMaterials=[];
 const pendingTongues=[],petOutlines=[],evolutionTimeline=createEvolutionTimeline(),loader=new GLTFLoader();
 void loader.loadAsync('/assets/house/gecko-evolution.glb').then(({scene})=>{if(disposed||signal.aborted){disposeRig(scene);return;}
  loadedRig=scene;scene.scale.setScalar(.82);petVisual.add(scene);fallback.visible=false;
  let body;const outlineCandidates=[],skinShades=new Map([[0x7dc52e,1],[0x69ad2b,.82],[0x88c937,1.07],[0x93cd38,1.1],[0xa5d542,1.16],[0xa0d43d,1.12]]);
  scene.traverse(node=>{if(!body&&node.userData?.motion==='breathe')body=node;if(node.userData?.motion==='arena-mouth')mouthNode=node;if(node.userData?.motion==='arena-jaw'){jawNode=node;jawBase=node.position.y;}
   if(node.isMesh&&node.geometry){outlineCandidates.push(node);const shade=skinShades.get(node.material?.color?.getHex());if(shade!==undefined&&!petTintMaterials.some(item=>item.material===node.material))petTintMaterials.push({material:node.material,shade});}});
  for(const node of outlineCandidates.slice(0,18)){const outline=new Mesh(node.geometry,petOutlineMaterial);outline.scale.setScalar(1.045);outline.visible=false;node.add(outline);petOutlines.push(outline);}
  if(body){evolutionRig=connectEvolutionRig(body);paintGrowth=createGrowthEffects(body);evolutionTimeline.reset(game?.pet.level??1);evolutionRig.pose(game?.pet.level??1);}
 }).catch(()=>{ /* Procedural pet remains playable if the optional GLB fails. */ });
 const enemyVisuals=new Map(),projectileVisuals=new Map(),crystalVisuals=new Map(),warningVisuals=new Map(),effects=[];
 const petRings=Array.from({length:4},()=>{const material=new MeshBasicMaterial({color:0x1976d2,transparent:true,opacity:0,side:2,depthWrite:false}),mesh=new Mesh(geometry.ring,material);mesh.rotation.x=-Math.PI/2;mesh.visible=false;world.add(mesh);return {mesh,life:0,ttl:0,range:0};});
 geometry.tail=new TubeGeometry(new CatmullRomCurve3([new Vector3(0,0,0),new Vector3(.2,.04,.15),new Vector3(.42,.05,.07),new Vector3(.53,0,-.15)]),12,.075,6,false);const tailEnergy=new Mesh(geometry.tail,material(0x9333ea,true));tailEnergy.scale.setScalar(1);tailEnergy.visible=false;world.add(tailEnergy);
 const bloodDrops=Array.from({length:48},()=>{const mesh=new Mesh(geometry.sphere,bloodMaterial);mesh.scale.setScalar(.085);mesh.visible=false;world.add(mesh);return {mesh,ttl:0,vx:0,vy:0,vz:0};});
 const criticalSparks=Array.from({length:24},()=>{const mesh=new Mesh(geometry.sphere,material(0xffc24b,true));mesh.scale.setScalar(.06);mesh.visible=false;world.add(mesh);return {mesh,ttl:0,vx:0,vy:0,vz:0};});
 const particlePools=[bloodDrops,criticalSparks];
 function petWave(x,z,color,range,life=.42){const item=petRings.find(ring=>ring.ttl<=0);if(!item)return;item.ttl=life;item.life=life;item.range=range;item.mesh.position.set(x,.64,z);item.mesh.scale.setScalar(.2);item.mesh.material.color.setHex(color);item.mesh.visible=true;}
 let bossVisual=null;
 const bossWarning=shape(world,'ring',0xf28a77,0,.04,0,1,1,1);bossWarning.rotation.x=-Math.PI/2;bossWarning.visible=false;
 function enemyVisual(enemy){const group=presentation.enemy(enemy);world.add(group);return group;}
 function syncEnemyVisual(visual,enemy,player,dt){presentation.animateEnemy(visual,enemy,player,dt,animation,motionPreference.matches);}
 function crystalVisual(crystal){const group=presentation.crystal(crystal.value);world.add(group);return group;}
 function beam(from,to,color,ttl=.18){const mesh=new Mesh(geometry.beam,material(color,true)),a=new Vector3(from.x,from.y??.8,from.z),b=new Vector3(to.x,to.y??.8,to.z),direction=b.clone().sub(a);
  mesh.position.copy(a).add(b).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new Vector3(0,1,0),direction.clone().normalize());mesh.scale.set(1,direction.length(),1);world.add(mesh);effects.push({mesh,ttl});
 }
 function weaponEnergy(event,visual){
  if(visual.glow<=0||effects.length>78)return;
  const life=.25+visual.glow*.35,glowMaterial=new MeshBasicMaterial({color:visual.webglColor,transparent:true,opacity:visual.glow,side:2,depthWrite:false});
  const halo=new Mesh(geometry.ring,glowMaterial);halo.rotation.x=-Math.PI/2;halo.position.set(event.x,.08,event.z);halo.scale.setScalar(.3+visual.glow*.36);world.add(halo);
  effects.push({mesh:halo,kind:'weaponAura',ttl:life,life,opacity:visual.glow,ownMaterial:glowMaterial});
  for(let index=0;index<visual.particles&&effects.length<84;index++){
   const angle=index*Math.PI*2/visual.particles+animation*3,spark=new Mesh(geometry.sphere,material(visual.webglColor,true));
   spark.position.set(event.x,.75,event.z);spark.scale.setScalar(visual.level===5?.065:.045);world.add(spark);
   effects.push({mesh:spark,kind:'weaponSpark',ttl:life,life,vx:Math.cos(angle)*1.1,vz:Math.sin(angle)*1.1,vy:.7+index*.09});
  }
 }
 function swatterModel(event,visual){
  const electric=event.weapon==='electric',color=visual.webglColor,group=new Group();
  if(event.critical)group.scale.setScalar(1.42);
  group.position.set(event.x,0,event.z);
  group.rotation.y=Math.atan2(event.from.x-event.x,event.from.z-event.z);
  world.add(group);
  const headY=.9;
  // Keep the paddle face on the insect and point the handle back toward the player.
  const face=shape(group,'sphere',electric?0x365a67:0xffd6ad,0,headY,0,.43,.055,.53);
  face.rotation.y=electric?.08:0;
  const rim=shape(group,'ring',electric?0x5ee1df:0xc65348,0,headY+.064,0,.46,.59,1);
  rim.rotation.x=-Math.PI/2;
  const shaft=shape(group,'cylinder',electric?0x386273:0x845b48,0,headY,.77,.065,.72,.065);
  shaft.rotation.x=Math.PI/2;
  const grip=shape(group,'cylinder',electric?0xf9c45d:0xf1ad85,0,headY,1.09,.092,.31,.092);
  grip.rotation.x=Math.PI/2;
  if(electric){
   for(const x of [-.22,0,.22])shape(group,'box',0xb8fff1,x,headY+.072,0,.022,.012,.77);
   for(const z of [-.3,-.1,.1,.3])shape(group,'box',0xb8fff1,0,headY+.077,z,.63,.012,.022);
   shape(group,'sphere',0xfff0a2,0,headY+.12,0,.09,.035,.09);
  }else{
   for(const x of [-.2,0,.2])for(const z of [-.27,0,.27])shape(group,'sphere',0x9e5145,x,headY+.065,z,.035,.009,.035);
   shape(group,'box',0xfff0d6,0,headY+.076,-.43,.23,.015,.035);
  }
  stageWeaponMesh(group,visual);
  const trailOpacity=visual.outline?.25:Math.min(.9,.4+visual.glow),trailMaterial=new MeshBasicMaterial({color,transparent:true,opacity:trailOpacity,side:2,depthWrite:false});
  const trail=new Mesh(geometry.swingArc,trailMaterial);trail.rotation.x=-Math.PI/2;trail.position.y=headY+.09;trail.scale.setScalar(.67);group.add(trail);
  const life=motionPreference.matches?.16:.38;
  effects.push({mesh:group,kind:'swatterSwing',life,ttl:life,from:event.from,target:{x:event.x,z:event.z},trailMaterial,trailOpacity,ownMaterial:trailMaterial,poolKey:event.weapon+':'+visual.level+':'+!!event.critical});
  weaponEnergy(event,visual);
 }
 function weaponModel(event){if(effects.length>84)return;const type=event.weapon,visual=weaponVisual(event.visualLevel),poolKey=type+':'+visual.level+':'+!!event.critical,cached=weaponEffectPool.take(poolKey);
  if(cached){cached.ttl=cached.life;cached.from=event.from;cached.target={x:event.x,z:event.z};cached.mesh.position.set(cached.kind==='swatterSwing'?event.x:event.from.x,0,cached.kind==='swatterSwing'?event.z:event.from.z);cached.mesh.rotation.set(0,Math.atan2(event.from.x-event.x,event.from.z-event.z),0);if(cached.trailMaterial)cached.trailMaterial.opacity=cached.trailOpacity;world.add(cached.mesh);effects.push(cached);weaponEnergy(event,visual);if(type==='zapper')petWave(event.from.x,event.from.z,visual.webglColor,event.range);return;}
  if(type==='electric'||type==='swatter'){swatterModel(event,visual);return;}
  const color=visual.webglColor,group=new Group();group.position.set(event.from.x,0,event.from.z);if(event.critical)group.scale.setScalar(1.42);
  group.rotation.y=Math.atan2(event.from.x-event.x,event.from.z-event.z);world.add(group);
  if(type==='gun'){
   shape(group,'box',0x6f8f9d,.58,1.19,-.33,.35,.26,.55);
   const barrel=shape(group,'cylinder',color,.58,1.22,-.76,.09,.72,.09);barrel.rotation.x=Math.PI/2;
   const grip=shape(group,'box',0x6f8f9d,.59,.96,-.22,.13,.31,.15);grip.rotation.x=-.2;
  }else if(type==='spray'||type==='vacuum'){
   shape(group,'cylinder',type==='spray'?0x91c687:0x8cb2c6,.6,1.05,-.2,.17,.37,.17);
   const nozzle=shape(group,'cylinder',color,.6,1.24,-.5,.07,.42,.07);nozzle.rotation.x=Math.PI/2;
   if(type==='vacuum')shape(group,'sphere',0xe6f5f3,.6,1.05,-.2,.2,.22,.2);
  }else if(type==='zapper'){
   shape(group,'cylinder',0x6a5c8d,.65,.85,-.2,.17,.62,.17);shape(group,'sphere',color,.65,1.2,-.2,.27,.35,.27);
  }else if(type==='wind'){
   shape(group,'cylinder',0x72a8a5,.66,1.02,-.28,.13,.44,.13);shape(group,'disc',color,.66,1.2,-.5,.34,.34,1);
  }else if(type==='trap'){
   group.position.set(event.x,0,event.z);const plate=shape(group,'disc',color,0,.06,0,.43,.43,1);plate.rotation.x=-Math.PI/2;
  }
  stageWeaponMesh(group,visual);effects.push({mesh:group,ttl:type==='zapper'?.34:.24,life:type==='zapper'?.34:.24,kind:'weaponGroup',poolKey});
  if(type==='zapper'){const opacity=visual.outline?.2:Math.min(.78,.42+visual.glow),ringMaterial=new MeshBasicMaterial({color,transparent:true,opacity,side:2,depthWrite:false}),ring=new Mesh(geometry.ring,ringMaterial);
   ring.rotation.x=-Math.PI/2;ring.position.set(event.from.x,.065,event.from.z);world.add(ring);effects.push({mesh:ring,ttl:.42,life:.42,range:event.range,kind:'pulse',opacity,ownMaterial:ringMaterial});}
  else if(type==='spray'||type==='vacuum'||type==='wind')beam({x:event.from.x,y:1.2,z:event.from.z},{x:event.x,y:.6,z:event.z},color,.12);
  weaponEnergy(event,visual);
  if(event.critical)beam({x:event.from.x,y:1.2,z:event.from.z},{x:event.x,y:.9,z:event.z},0xffc34b,.13);
 }
 function impact(event){if(effects.length>85)return;const melee=event.source==='electric'||event.source==='swatter';
  if(melee){
   const electric=event.source==='electric',visual=weaponVisual(event.visualLevel),color=visual.webglColor,opacity=visual.outline?.45:Math.min(.95,.58+visual.glow);
   const flashMaterial=new MeshBasicMaterial({color,transparent:true,opacity,side:2,depthWrite:false});
   const flash=new Mesh(geometry.ring,flashMaterial);flash.rotation.x=-Math.PI/2;flash.position.set(event.x,.94,event.z);flash.scale.setScalar(.33);world.add(flash);
   effects.push({mesh:flash,kind:'swatterFlash',life:.24,ttl:.24,opacity,ownMaterial:flashMaterial});
   if(visual.outline)return;
   if(electric){for(let i=0;i<3+Math.min(3,visual.level-2);i++){const angle=i*Math.PI/(1.5+Math.min(1.5,(visual.level-2)*.5)),mid=angle+.22,end=angle-.12;
    beam({x:event.x+Math.cos(angle)*.27,y:.95,z:event.z+Math.sin(angle)*.27},
     {x:event.x+Math.cos(mid)*.46,y:.95,z:event.z+Math.sin(mid)*.46},color,.16);
    beam({x:event.x+Math.cos(mid)*.46,y:.95,z:event.z+Math.sin(mid)*.46},
     {x:event.x+Math.cos(end)*.68,y:.95,z:event.z+Math.sin(end)*.68},color,.16);
   }}else for(let i=0;i<3+visual.level;i++){const angle=i*Math.PI*2/(3+visual.level);
    beam({x:event.x+Math.cos(angle)*.31,y:.95,z:event.z+Math.sin(angle)*.31},
     {x:event.x+Math.cos(angle)*.54,y:.95,z:event.z+Math.sin(angle)*.54},color,.15);
   }
   return;
  }
  const visual=WEAPONS[event.source]?weaponVisual(event.visualLevel):null,color=visual?.webglColor??0xed7fa3,mesh=new Mesh(geometry.sphere,visual?.outline?basicWeaponMaterial:material(color,true));
  mesh.position.set(event.x,.7,event.z);mesh.scale.setScalar(event.source==='gun'?.31:.24);world.add(mesh);effects.push({mesh,ttl:.27});
  if(!visual||visual.glow>0){const halo=new Mesh(geometry.ring,material(color,true));halo.position.set(event.x,.7,event.z);halo.scale.setScalar(event.source==='gun'?.43:.34);world.add(halo);effects.push({mesh:halo,ttl:.27});}}
 function injuryEffect(event){if(effects.length>76)return;
  const height=(event.flying?.28:0)+(event.radius??.4)*.9,flashMaterial=new MeshBasicMaterial({color:event.critical?0xffd36b:0xffe4bd,transparent:true,opacity:event.critical?.72:.4,depthTest:false,depthWrite:false});
  const flash=new Mesh(geometry.sphere,flashMaterial);flash.position.set(event.x,height,event.z);flash.scale.setScalar(Math.max(.2,(event.radius??.4)*1.2));world.add(flash);
  effects.push({mesh:flash,kind:'injuryFlash',ttl:.17,life:.17,opacity:flashMaterial.opacity,ownMaterial:flashMaterial});
  for(let i=0;i<(event.critical?6:3);i++){const drop=bloodDrops.find(item=>item.ttl<=0);if(!drop)break;
   const angle=(i+Math.random()*.25)*Math.PI*2/(event.critical?6:3);drop.mesh.position.set(event.x,height,event.z);drop.mesh.scale.setScalar(.085);drop.mesh.visible=true;
   drop.ttl=.32;drop.vx=Math.cos(angle)*1.5;drop.vy=1.35+Math.random()*.45;drop.vz=Math.sin(angle)*1.5;}
 }
 function criticalImpact(event){
  petWave(event.x,event.z,0xffb83b,event.source==='swatter'?1.05:.78,.28);
  for(let i=0;i<5;i++){const spark=criticalSparks.find(item=>item.ttl<=0);if(!spark)break;
   const angle=i*Math.PI*2/5;spark.mesh.position.set(event.x,.8,event.z);spark.mesh.scale.setScalar(.06);spark.mesh.visible=true;
   spark.ttl=.27;spark.vx=Math.cos(angle)*1.7;spark.vy=1.1;spark.vz=Math.sin(angle)*1.7;}
  if(event.source==='electric')for(let i=0;i<2;i++)beam({x:event.x-.3+i*.6,y:.95,z:event.z-.35},{x:event.x+.3-i*.6,y:1.28,z:event.z+.35},0xffe27a,.14);
  if(event.source==='spray')for(const side of [-1,1])beam({x:event.from.x,y:1.1,z:event.from.z},{x:event.x+side*.4,y:.9,z:event.z},0xffd66d,.15);
  if(event.source==='zapper')petWave(event.x,event.z,0xffc455,1.2,.32);
 }
 function removeVisuals(map,active){for(const [id,mesh] of map)if(!active.has(id)){if(map===enemyVisuals)presentation.releaseEnemy(mesh);else world.remove(mesh);map.delete(id);}}

 host.innerHTML=`<section class="defender-game" aria-label="BugGO Home Defender"><div class="defender-input" tabindex="0" aria-label="Di chuyển bằng WASD, phím mũi tên hoặc cần điều khiển cảm ứng"></div><div class="defender-damage-layer" aria-hidden="true"></div><div class="defender-top-resources">${ResourceCounter({kind:'crystal'})}${ResourceCounter({kind:'score'})}</div><div class="defender-hud">${WaveTimerBar({currentWave:1,totalWaves:WAVE_SECONDS.length,timeRemaining:WAVE_SECONDS[0],waveDuration:WAVE_SECONDS[0]})}</div><div class="defender-boss" hidden><strong></strong><meter min="0" max="100" value="100"></meter></div><p class="defender-tip" role="status"></p><div class="defender-pet-badge" data-defender-pet hidden>🦎 Lv.1</div><div class="defender-loadout"></div><div class="defender-joystick" aria-label="Di chuyển nhân vật"><span></span></div><div class="defender-overlay"><div class="defender-card" role="dialog" aria-modal="true" tabindex="-1"></div></div></section>`;
 const root=host.firstElementChild,input=root.querySelector('.defender-input'),overlay=root.querySelector('.defender-overlay'),card=root.querySelector('.defender-card'),tip=root.querySelector('.defender-tip'),joystick=root.querySelector('.defender-joystick'),thumb=joystick.firstElementChild,waveTimer=root.querySelector('[data-defender-wave-timer]');
 const gameOverPresentation=createGameOverPresentation({reduced:()=>motionPreference.matches});
 const resourceCounters={crystal:createResourceCounter(root.querySelector('[data-defender-resource="crystal"]'),{reducedMotion:()=>motionPreference.matches}),score:createResourceCounter(root.querySelector('[data-defender-resource="score"]'),{reducedMotion:()=>motionPreference.matches})};
 const floatingDamage=new FloatingDamageText(root.querySelector('.defender-damage-layer'),{reducedMotion:()=>motionPreference.matches});
 const damagePoint=new Vector3();
 const sound=getSiteAudio(),audioOwner=new EventTarget(),audioSession=sound.connectGame(audioOwner),keys=new Set();
 let displayHealth=1,observedHp=0,game,slots,selectedSlot=-1,inspectedSlot=-1,pendingSaleSlot=-1,seed,last=0,accumulator=0,animation=0,previousState='',lastHud='',lastInput='',stickPointer=null,stick={x:0,z:0},audioContext,attackPulse=0,round=null,owner=null,starting=false,onlineUnavailable=false;
 const cameraPosition=new Vector3(room.x,room.y+3,2),cameraLook=new Vector3(room.x,room.y,0);
 function tone(kind){if(setting(SOUND_KEY)==='true'||document.hidden)return;try{audioContext??=new AudioContext();if(audioContext.state!=='running')return;
  const osc=audioContext.createOscillator(),gain=audioContext.createGain(),t=audioContext.currentTime;
  osc.frequency.setValueAtTime(kind==='hit'?180:kind==='victory'?900:kind==='tongue'?550:kind==='sonic'?280:kind==='tail'?640:kind==='critical'?760:480,t);osc.frequency.exponentialRampToValueAtTime(kind==='hit'?100:kind==='victory'?1300:kind==='sonic'?120:kind==='tail'?1020:kind==='critical'?1140:680,t+.13);
  gain.gain.setValueAtTime(.021,t);gain.gain.exponentialRampToValueAtTime(.001,t+.16);osc.connect(gain).connect(audioContext.destination);osc.start();osc.stop(t+.17);
 }catch{}}
 function phase(){const value=game.state;onGamePhase(value==='over'||value==='victory'?'ended':value==='playing'?'playing':value==='ready'?'ready':'paused');audioSession.update(value==='ready'?'menu':value==='playing'?'playing':'paused',null,game.level);}
 function reset(){actorBatches.reset();combatVFX.reset();for(const item of dyingActors)presentation.releaseEnemy(item.actor);dyingActors.length=0;hero.reset();cameraFeedback.reset();crystalFeedback.reset();displayHealth=1;observedHp=0;seed=crypto.getRandomValues(new Uint32Array(1))[0];game=new HomeDefender(seed);observedHp=game.player.hp;slots=createEquipmentSlots(game.weapons);selectedSlot=-1;inspectedSlot=-1;pendingSaleSlot=-1;round=null;owner=null;starting=false;onlineUnavailable=false;last=0;accumulator=0;lastHud='';lastInput='';resourceCounters.crystal.reset(0);resourceCounters.score.reset(0);keys.clear();stick={x:0,z:0};thumb.style.transform='';previousState='';attackPulse=0;tongueTimer=0;petMouthTimer=0;petLunge=0;tailReturn=0;tailReturnFrom=null;attackHeading=0;petTintLevel=1;petTintFrom.copy(petStageColors[0]);petTintTo.copy(petStageColors[0]);petTintCurrent.copy(petStageColors[0]);tailEnergy.visible=false;for(const item of [...petRings,...bloodDrops,...criticalSparks]){item.ttl=0;item.mesh.visible=false;}pendingTongues.length=0;evolutionTimeline.reset(1);
  floatingDamage.clear();
  for(const map of [enemyVisuals,projectileVisuals,crystalVisuals,warningVisuals]){for(const mesh of map.values()){if(map===enemyVisuals)presentation.releaseEnemy(mesh);else world.remove(mesh);}map.clear();}for(const effect of effects){world.remove(effect.mesh);if(!weaponEffectPool.release(effect))effect.ownMaterial?.dispose();}effects.length=0;if(bossVisual)bossVisual.visible=false;phase();showCard();}
 function saveBest(){if(game.state==='over'||game.state==='victory')setting(BEST_KEY,Math.max(Number(setting(BEST_KEY)||0),game.score));}
 const weaponModes={arc:'Đánh vòng cung',cone:'Phun theo hình nón',melee:'Đập cận chiến',vacuum:'Hút và làm chậm',pulse:'Xung quanh người chơi',push:'Đẩy lùi',slow:'Làm chậm',projectile:'Bắn đạn xa'};
 function weaponDetails(weapon){if(weapon.type==='pet'){const stage=geckoStage(weapon.level),pet=game.pet;
   return `<span class="defender-weapon-details-art">${itemArt('pet',weapon.level)}</span><strong>Pet Tắc kè · Cấp ${weapon.level}</strong><span>${stage.name} · ${stage.label}</span><span>Sát thương ${(pet.damage*stage.damage).toFixed(1)} · Tầm ${stage.range}m</span><span>Hồi chiêu ${Math.max(.25,stage.cooldown/pet.attackSpeed).toFixed(2)}s · Tối đa ${stage.targets} mục tiêu</span>`;}
  const spec=WEAPONS[weapon.type],power=1+(weapon.level-1)*.55;
  const damage=(spec.damage*power*game.player.damage).toFixed(1),range=(spec.range*game.player.range).toFixed(1);
  const cooldown=(spec.cooldown/(game.player.attackSpeed*Math.max(1,1+(weapon.level-1)*.18))).toFixed(2);
  return `<span class="defender-weapon-details-art">${itemArt(weapon.type,weapon.level)}</span><strong>${spec.name} · Cấp ${weapon.level}</strong><span>Sát thương ${damage} · Tầm ${range}m</span><span>Nhịp đánh ${cooldown}s · ${weaponModes[spec.mode]}</span>`;
 }
 function inventorySlot(weapon,index){if(!weapon)return `<div class="defender-inventory-slot defender-inventory-slot--empty ${selectedSlot===index?'is-selected':''}"><button type="button" class="defender-slot-main" data-defender="select-slot" data-slot="${index}" aria-label="Ô trang bị ${index+1} trống, chọn trang bị" aria-pressed="${selectedSlot===index}">+</button></div>`;
  const color=weapon.type==='pet'?geckoStage(weapon.level).color:LEVEL_COLORS[Math.min(weapon.level-1,LEVEL_COLORS.length-1)],canSell=game.weapons.length>1,name=weapon.type==='pet'?'Pet Tắc kè':WEAPONS[weapon.type].name;
  return `<div class="defender-inventory-slot ${inspectedSlot===index?'is-inspected':''}" style="--slot-accent:${color}"><button type="button" class="defender-slot-main" data-defender="inspect-slot" data-slot="${index}" aria-label="Xem ${name}, cấp ${weapon.level}" aria-expanded="${inspectedSlot===index}">${itemArt(weapon.type,weapon.level)}</button><button type="button" class="defender-slot-remove" data-defender="request-sell" data-slot="${index}" aria-label="Bán ${name}" title="${canSell?'Bán trang bị':'Cần giữ ít nhất một trang bị'}" ${canSell?'':'disabled'}>×</button><div class="defender-slot-tooltip" role="tooltip">${weaponDetails(weapon)}</div></div>`;
 }
 function offerDetails(item,level){
  if(item.type==='weapon')return weaponDetails({type:item.id,level});
  if(item.type==='heal')return `<strong>${item.name}</strong><span>Hồi tối đa ${30*level} HP, không vượt quá máu tối đa.</span>`;
  const stage=geckoStage(game.pet.owned?Math.min(4,game.pet.level+1):1);
  return `<strong>${item.name} · ${stage.name}</strong><span>${game.pet.owned?`Thêm ${12*level} XP và 10% sát thương Pet.`:'Pet chiếm một ô trang bị.'}</span><span>Sát thương ${(game.pet.damage*stage.damage).toFixed(1)} · Tầm ${stage.range}m · Hồi chiêu ${Math.max(.25,stage.cooldown/game.pet.attackSpeed).toFixed(2)}s · Tối đa ${stage.targets} mục tiêu</span>`;
 }
 function offer(item,index){
  if(!item)return '<div class="defender-shop-item defender-shop-item--sold" aria-label="Vật phẩm đã mua"><span class="defender-shop-sold-mark" aria-hidden="true">✓</span></div>';
  const rarity=SHOP_RARITY[item.rarity]??SHOP_RARITY.common,accent=SHOP_CARD_COLORS[item.rarity]??SHOP_CARD_COLORS.common;
  const kind=item.type==='weapon'?'Vũ khí':item.type==='heal'?'Hồi máu':'Hỗ trợ';
  const artLevel=item.type==='pet'?game.pet.owned?Math.min(4,game.pet.level+1):1:rarity.level;
  return `<div class="defender-shop-item defender-shop-item--${item.rarity} ${item.locked?'is-locked':''} ${selectedSlot>=0&&['weapon','pet'].includes(item.type)?'is-selectable':''}" style="--shop-accent:${accent}" data-shop-type="${item.type}" data-shop-index="${index}" data-defender="inspect-offer" tabindex="0" role="group" aria-label="${item.name}, ${kind}, cấp ${artLevel}; chạm để xem thông tin"><span class="defender-shop-kind" aria-label="${kind}">${itemTypeIcon(item.type)}</span><button type="button" class="defender-shop-lock" data-defender="lock" data-index="${index}" aria-label="${item.locked?'Bỏ giữ lại':'Giữ lại'} ${item.name} khi đổi hàng" aria-pressed="${item.locked}">${item.locked?icon('lock',18):unlockedIcon}</button><div class="defender-shop-art">${itemArt(item.id,artLevel)}</div><strong class="defender-shop-name">${item.name}</strong><button type="button" class="defender-shop-price" data-defender="buy" data-index="${index}" aria-label="Mua ${item.name} giá ${item.cost} tinh thể" ${item.cost>game.coins||item.type==='weapon'&&game.weapons.length>=EQUIPMENT_SLOTS||item.type==='pet'&&!game.pet.owned&&game.weapons.length>=EQUIPMENT_SLOTS?'disabled':''}>${crystalIcon()}<span aria-hidden="true">× ${item.cost}</span></button><div class="defender-shop-tooltip" role="tooltip">${offerDetails(item,rarity.level)}</div></div>`;
 }
 function visualSettings(){return `<details class="defender-visual-settings"><summary>Cài đặt đồ họa</summary><label>Chất lượng <select data-defender-quality aria-label="Chất lượng đồ họa">${[['auto','Tự động'],['low','Thấp'],['medium','Vừa'],['high','Cao']].map(([value,label])=>`<option value="${value}" ${qualityPreference===value?'selected':''}>${label}</option>`).join('')}</select></label><label><input type="checkbox" data-defender-camera ${cameraEffects?'checked':''}> Phản hồi camera</label></details>`;}
 root.addEventListener('change',event=>{if(event.target.matches('[data-defender-quality]')){qualityPreference=event.target.value;setting('buggo.home-defender.graphics',qualityPreference);if(qualityPreference==='auto'){combatVFX.quality=innerWidth<650?'medium':'high';combatVFX.slow=0;}}else if(event.target.matches('[data-defender-camera]')){cameraEffects=event.target.checked;setting('buggo.home-defender.camera',String(cameraEffects));}},{signal:abort.signal});
 function showCard({refreshing=false}={}){clearForestPanel(card,overlay);gameOverPresentation.close();applyForestResult(card,overlay,game.state==='over');overlay.hidden=false;card.classList.toggle('defender-card--result',game.state==='over');overlay.classList.toggle('is-result',game.state==='over');card.classList.toggle('defender-card--shop',game.state==='shop');card.classList.toggle('defender-card--upgrade',game.state==='levelup');overlay.classList.toggle('is-levelup',game.state==='levelup');if(starting){card.innerHTML='<h2>Đang chuẩn bị lượt chơi…</h2><p>Kết nối phiên chơi của bạn.</p>';return;}
  if(game.state==='ready')card.innerHTML=`<div class="defender-hero">🧍</div><h1>BugGO Home Defender</h1><p>Di chuyển, né đòn; vũ khí tự dùng khi côn trùng vào tầm. Mua Pet Tắc kè trong Shop để được hỗ trợ.</p><p>10 Wave · Cửa hàng sau mỗi Wave · 5 Boss có thể xuất hiện ở Wave 10.</p><p>Desktop: WASD hoặc phím mũi tên · Mobile: cần điều khiển bên trái.</p><button class="button button-primary" data-defender="start">${icon('play')} Chơi ngay</button>`;
  if(game.state==='paused')card.innerHTML=`<h2>Tạm dừng</h2><p>Wave và tất cả kẻ thù đã dừng.</p><button class="button button-primary" data-defender="resume">${icon('play')} Chơi tiếp</button><button class="button button-quiet" data-defender="restart">${icon('replay')} Chơi lại</button><button class="button button-quiet" data-defender="home">${icon('home')} Về ngôi nhà</button>`;
  if(game.state==='levelup')card.innerHTML=`<h2>Lên cấp ${game.level}!</h2><p>Chọn một nâng cấp cho người bảo vệ.</p><div class="defender-upgrade-grid" role="group" aria-label="Chọn một trong ba nâng cấp">${game.levelChoices.map(UpgradeCard).join('')}</div>`;
  if(game.state==='shop'){
   slots=reconcileEquipmentSlots(slots,game.weapons);
   if(selectedSlot>=0&&slots[selectedSlot])selectedSlot=-1;
   if(inspectedSlot>=0&&!slots[inspectedSlot])inspectedSlot=-1;
   if(pendingSaleSlot>=0&&!slots[pendingSaleSlot])pendingSaleSlot=-1;
   const saleWeapon=slots[pendingSaleSlot],saleIndex=saleWeapon?game.weapons.indexOf(saleWeapon):-1;
   card.innerHTML=`<h2>Hoàn thành Wave ${game.completed}</h2><p class="defender-shop-summary">${crystalIcon()}<b>${game.coins}</b><span>· ${game.pet.owned?`Pet cấp ${game.pet.level}`:'Chưa có Pet'}</span></p><div class="defender-shop-grid ${refreshing?'is-refreshing':''}">${game.shop.map(offer).join('')}</div><button type="button" class="defender-shop-refresh ${refreshing?'is-refreshing':''}" data-defender="reroll" aria-label="Đổi hàng, tốn 3 tinh thể" ${game.coins<3?'disabled':''}>${icon('replay',19)}<span class="defender-shop-refresh-cost">${crystalIcon()}<span aria-hidden="true">× 3</span></span></button><p class="defender-shop-label">Vũ khí đang trang bị</p><div class="defender-inventory" role="group" aria-label="Sáu ô trang bị">${slots.map(inventorySlot).join('')}</div>${selectedSlot>=0?`<p class="defender-slot-message" role="status">Ô ${selectedSlot+1} đã chọn · Chạm giá trên thẻ vật phẩm để trang bị.</p>`:''}${inspectedSlot>=0?`<div class="defender-slot-details" role="status">${weaponDetails(slots[inspectedSlot])}</div>`:''}${saleIndex>=0?`<div class="defender-sale-confirm" role="group" aria-label="Xác nhận bán"><span>Bán ${saleWeapon.type==='pet'?'Pet Tắc kè':WEAPONS[saleWeapon.type].name} để nhận <strong>${game.resaleValue(saleIndex)} tinh thể</strong>?</span><button data-defender="confirm-sell">Bán</button><button data-defender="cancel-sell">Hủy</button></div>`:''}<div class="defender-actions"><button class="button button-quiet" data-defender="merge">Ghép vũ khí</button><button class="button button-primary" data-defender="next">${icon('play')} Wave tiếp</button></div>`;
  }
  if(game.state==='over'||game.state==='victory')card.innerHTML=`<div class="defender-hero">${game.state==='victory'?'🏆':'🧍'}</div><h2>${game.state==='victory'?'Ngôi nhà an toàn!':'Lượt chơi kết thúc'}</h2><p><strong>${game.score.toLocaleString('vi-VN')} điểm</strong> · Kỷ lục trên máy: ${Number(setting(BEST_KEY)||0).toLocaleString('vi-VN')}</p><p>Qua ${game.completed}/10 Wave · ${game.kills} kẻ địch · Người cấp ${game.level} · ${game.pet.owned?`Pet cấp ${game.pet.level}`:'Chưa có Pet'}</p><p>${Math.floor(game.time)} giây sinh tồn · ${game.totalDamage} sát thương vũ khí · ${game.petDamage} sát thương Pet</p><p data-save role="status">${round?'Đang lưu điểm online…':onlineUnavailable?'Bảng xếp hạng online chưa sẵn sàng · kỷ lục chỉ lưu trên máy':'Chơi trên thiết bị · điểm chưa được ghi lên bảng xếp hạng'}</p><button class="button button-primary" data-defender="restart">${icon('replay')} Chơi lại</button><button class="button button-quiet" data-defender="home">${icon('home')} Về ngôi nhà</button><button class="button button-quiet" data-defender="ranking">${icon('trophy')} Xếp hạng</button>`;
  if(['ready','paused'].includes(game.state))card.insertAdjacentHTML('beforeend',visualSettings());
  if(game.state==='over'){card.innerHTML=gameOverMarkup(game,WAVE_SECONDS.length);gameOverPresentation.open(card,game.score);}
  skinForestPanel(card,overlay,{gameKey:'defender',mode:game.state});card.focus({preventScroll:true});
  if(game.state==='levelup')card.querySelector('.defender-upgrade-card')?.focus({preventScroll:true});
 }
 function animateShopPurchase(source,from,target){
  if(!source||!from||!target||motionPreference.matches)return;
  const to=target.getBoundingClientRect(),flyer=source.cloneNode(true);
  flyer.classList.add('defender-shop-flyer');
  Object.assign(flyer.style,{left:`${from.left}px`,top:`${from.top}px`,width:`${from.width}px`,height:`${from.height}px`});
  document.body.append(flyer);
  const dx=to.left+to.width/2-from.left-from.width/2,dy=to.top+to.height/2-from.top-from.height/2;
  const scale=Math.min(1,to.width/Math.max(from.width,1));
  const motion=flyer.animate([{transform:'translate(0,0) scale(1)',opacity:1},{offset:.35,transform:`translate(${dx*.35}px,${dy*.35-24}px) scale(1.12)`,opacity:1},{transform:`translate(${dx}px,${dy}px) scale(${scale})`,opacity:0}],{duration:560,easing:'cubic-bezier(.22,.7,.25,1)',fill:'forwards'});
  motion.finished.then(()=>flyer.remove(),()=>flyer.remove());
 }
 function animateUpgradeChoice(source,from){
  if(!source||!from||motionPreference.matches)return;
  const ghost=source.cloneNode(true);
  ghost.classList.add('defender-upgrade-ghost');
  ghost.removeAttribute('data-defender');
  ghost.removeAttribute('data-index');
  ghost.disabled=true;
  Object.assign(ghost.style,{left:`${from.left}px`,top:`${from.top}px`,width:`${from.width}px`,height:`${from.height}px`});
  document.body.append(ghost);
  const motion=ghost.animate([{transform:'translateY(0) scale(1)',opacity:1,filter:'brightness(1)'},{offset:.48,transform:'translateY(-10px) scale(1.14)',opacity:1,filter:'brightness(1.22)'},{transform:'translateY(-16px) scale(1.07)',opacity:0,filter:'brightness(1.1)'}],{duration:620,easing:'cubic-bezier(.2,.75,.3,1)',fill:'forwards'});
  motion.finished.then(()=>ghost.remove(),()=>ghost.remove());
 }
 function animateWeaponEvolution(weapon,oldLevel){
  if(!weapon||motionPreference.matches)return;
  const slotIndex=slots.indexOf(weapon),slot=card.querySelector(`.defender-inventory-slot:nth-child(${slotIndex+1})`);
  if(!slot)return;
  const oldArt=document.createElement('span');oldArt.className='defender-evolution-old';oldArt.innerHTML=itemArt(weapon.type,oldLevel);slot.append(oldArt);
  slot.classList.add('is-evolving');
  const motion=slot.animate([{transform:'scale(1)',borderColor:weaponVisual(oldLevel).color},{offset:.48,transform:'scale(1.18)',borderColor:'#fff9cf'},{transform:'scale(1)',borderColor:weaponVisual(weapon.level).color}],{duration:650,easing:'cubic-bezier(.2,.75,.3,1)'});
  const crossfade=oldArt.animate([{opacity:1},{offset:.4,opacity:.72},{opacity:0}],{duration:650,fill:'forwards'});
  motion.finished.then(()=>slot.classList.remove('is-evolving'),()=>slot.classList.remove('is-evolving'));
  crossfade.finished.then(()=>oldArt.remove(),()=>oldArt.remove());
 }
 async function start(){if(starting||game.state!=='ready')return;try{audioContext??=new AudioContext();void audioContext.resume();}catch{}starting=true;showCard();const current=game;owner=getUser?.()?.id??null;
  try{if(owner&&api){const result=await api('rounds','POST',{gameId:DEFENDER_GAME,rules:DEFENDER_RULES});if(disposed||game!==current)return;round=result.id;seed=result.seed;game=new HomeDefender(seed);observedHp=game.player.hp;slots=createEquipmentSlots(game.weapons);}}
  catch{onlineUnavailable=!!owner;owner=null;round=null;}
  if(disposed)return;starting=false;game.start();previousState='playing';phase();overlay.hidden=true;input.focus();last=0;tip.textContent=round?'Thu thập tinh thể để lưu thành tích online':onlineUnavailable?'Điểm online chưa sẵn sàng · bạn vẫn chơi bình thường':'Lượt chơi trên thiết bị · di chuyển để né và thu thập tinh thể';
 }
 function restart(){reset();void start();}
 const scoreSaves=new WeakMap();
 function saveScore(current){if(scoreSaves.has(current))return scoreSaves.get(current);if(!round||owner!==getUser?.()?.id||!api)return Promise.resolve();const roundId=round;
  const pending=(async()=>{try{const saved=await api('scores','POST',{id:roundId,trace:current.trace});if(disposed||game!==current)return;const label=card.querySelector('[data-save]');if(label)label.textContent=`Đã lưu online · hạng ${saved.rank??'—'}`;}
  catch(error){if(disposed||game!==current)return;const label=card.querySelector('[data-save]');if(label)label.textContent=`Chưa lưu được: ${error.message}`;}})();scoreSaves.set(current,pending);return pending;}
 async function ranking(){gameOverPresentation.close();card.classList.remove('defender-card--result');card.innerHTML='<h2>Bảng xếp hạng Home Defender</h2><p data-rank>Đang tải…</p><button class="button button-primary" data-defender="result">Quay lại kết quả</button>';const target=card.querySelector('[data-rank]');
  try{const result=await api(`leaderboard?game=${DEFENDER_GAME}&rules=${DEFENDER_RULES}&period=all`);if(!target.isConnected)return;
   target.innerHTML=result.entries.length?`<ol class="defender-ranking">${result.entries.map(entry=>`<li><b>${entry.rank}</b>${avatar(entry.name,entry.avatar,entry.avatarUrl)}<span>${safe(entry.name)}</span><strong>${entry.score}</strong></li>`).join('')}</ol>`:'Chưa có điểm online cho Home Defender.';
  }catch(error){if(target.isConnected)target.textContent=error.message;}}
 function movement(){if(game.state!=='playing')return;const x=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+stick.x,z=(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0)+stick.z;
  const length=Math.hypot(x,z),move={kind:'move',x:length>1?x/length:x,z:length>1?z/length:z},key=`${move.x.toFixed(2)}|${move.z.toFixed(2)}`;if(key===lastInput)return;lastInput=key;game.command(move);
 }
 function releaseControls(){keys.clear();stick={x:0,z:0};thumb.style.transform='';lastInput='';game.command({kind:'move',x:0,z:0});}
 function pause(){if(game.state!=='playing')return;releaseControls();game.pause();phase();showCard();}
 root.addEventListener('click',async event=>{const button=event.target.closest('[data-defender]'),action=button?.dataset.defender,index=Number(button?.dataset.index),slot=Number(button?.dataset.slot);
  if(button?.disabled||gameOverPresentation.busy)return;
  if(action==='exit'&&game.state==='over'){
   card.setAttribute('aria-busy','true');for(const control of card.querySelectorAll('button'))control.disabled=true;
   saveBest();await saveScore(game);if(disposed||signal.aborted)return;
   if(!await gameOverPresentation.exit(card.querySelector('.game-popup-3d'),abort.signal)||disposed)return;
   onReturnHome();return;
  }
  if(game.state==='over'&&card.classList.contains('defender-card--result')&&['restart','ranking'].includes(action)){if(!await gameOverPresentation.exit(card.querySelector('.game-popup-3d'),abort.signal)||disposed)return;}
  if(action==='start')void start();else if(action==='resume'){game.resume();phase();overlay.hidden=true;last=0;input.focus();}
  else if(action==='restart')restart();else if(action==='home')onReturnHome();else if(action==='pause')pause();
  else if(action==='upgrade'&&!button.disabled){const from=button.getBoundingClientRect();card.querySelectorAll('.defender-upgrade-card').forEach(item=>{item.disabled=true;});if(game.upgrade(index)){phase();if(game.state==='shop')showCard();else{overlay.hidden=true;last=0;lastInput='';movement();input.focus();}animateUpgradeChoice(button,from);}else card.querySelectorAll('.defender-upgrade-card').forEach(item=>{item.disabled=false;});}
  else if(action==='select-slot'&&game.state==='shop'){selectedSlot=selectedSlot===slot?-1:slot;inspectedSlot=-1;pendingSaleSlot=-1;showCard();}
  else if(action==='inspect-slot'&&game.state==='shop'){inspectedSlot=inspectedSlot===slot?-1:slot;selectedSlot=-1;pendingSaleSlot=-1;showCard();}
  else if(action==='request-sell'&&game.state==='shop'&&game.weapons.length>1){pendingSaleSlot=slot;inspectedSlot=-1;selectedSlot=-1;showCard();}
  else if(action==='cancel-sell'){pendingSaleSlot=-1;showCard();}
  else if(action==='confirm-sell'&&pendingSaleSlot>=0){const weapon=slots[pendingSaleSlot],weaponIndex=game.weapons.indexOf(weapon);
   if(weaponIndex>=0&&game.sell(weaponIndex)){slots=reconcileEquipmentSlots(slots,game.weapons);pendingSaleSlot=-1;showCard();}}
  else if(action==='inspect-offer'&&game.state==='shop'){button.classList.toggle('is-inspected');}
  else if(action==='buy'){const item=game.shop[index],source=button.closest('.defender-shop-item')?.querySelector('.defender-shop-art .defender-item-art'),from=source?.getBoundingClientRect(),hadPet=game.pet.owned;if(game.buy(index)){let destination;
   if(item.type==='weapon'||item.type==='pet'&&!hadPet){const weapon=game.weapons.at(-1);slots=placeEquipment(slots,weapon,selectedSlot);destination=slots.indexOf(weapon);selectedSlot=-1;}
   else if(item.type==='pet')destination=slots.indexOf(game.pet.weapon);
   showCard();animateShopPurchase(source,from,['weapon','pet'].includes(item.type)?card.querySelector(`.defender-inventory-slot:nth-child(${destination+1}) .defender-slot-main`):root.querySelector('.defender-input'));
  }}
  else if(action==='merge'){const levels=new Map(game.weapons.map(weapon=>[weapon,weapon.level]));if(game.merge()){const evolved=game.weapons.find(weapon=>weapon.level!==levels.get(weapon)),oldLevel=levels.get(evolved);slots=reconcileEquipmentSlots(slots,game.weapons);showCard();lastHud='';updateHud();animateWeaponEvolution(evolved,oldLevel);}}
  else if(action==='reroll'){if(game.reroll())showCard({refreshing:true});}else if(action==='lock'){if(game.lock(index))showCard();}
  else if(action==='next'){if(game.nextWave()){selectedSlot=-1;inspectedSlot=-1;pendingSaleSlot=-1;phase();overlay.hidden=true;last=0;lastInput='';movement();input.focus();}}
  else if(action==='ranking')void ranking();else if(action==='result')showCard();
 },options);
 root.addEventListener('keydown',event=>{if(game.state==='levelup'&&event.key==='Tab'){
   const choices=[...card.querySelectorAll('.defender-upgrade-card:not(:disabled)')];
   if(choices.length){event.preventDefault();const current=choices.indexOf(document.activeElement),next=(current+(event.shiftKey?-1:1)+choices.length)%choices.length;choices[next].focus({preventScroll:true});}return;
  }
  if(game.state==='shop'&&event.target.matches('.defender-shop-item[data-defender="inspect-offer"]')&&['Enter',' '].includes(event.key)){event.preventDefault();event.target.classList.toggle('is-inspected');}},options);
 const moveKeys=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
 window.addEventListener('keydown',event=>{if(event.code==='Escape'){if(game.state==='playing')pause();else if(game.state==='paused'){game.resume();phase();overlay.hidden=true;last=0;}return;}
  if(game.state!=='playing'||event.metaKey||event.ctrlKey)return;if(moveKeys.has(event.code)){event.preventDefault();if(!keys.has(event.code)){keys.add(event.code);movement();}}
 },options);
 window.addEventListener('keyup',event=>{if(keys.delete(event.code))movement();},options);
 window.addEventListener('blur',pause,options);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();},options);
 function steer(event){const rect=joystick.getBoundingClientRect(),dx=event.clientX-rect.left-rect.width/2,dz=event.clientY-rect.top-rect.height/2,length=Math.max(32,Math.hypot(dx,dz));stick={x:dx/length,z:dz/length};thumb.style.transform=`translate(${stick.x*29}px,${stick.z*29}px)`;movement();}
 joystick.addEventListener('pointerdown',event=>{if(game.state!=='playing')return;event.preventDefault();stickPointer=event.pointerId;joystick.setPointerCapture(event.pointerId);steer(event);},options);
 joystick.addEventListener('pointermove',event=>{if(stickPointer===event.pointerId)steer(event);},options);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])joystick.addEventListener(type,event=>{if(stickPointer!==event.pointerId)return;stickPointer=null;stick={x:0,z:0};thumb.style.transform='';movement();},options);
 function processEvents(){const claimed=new Set();for(const raw of game.events.splice(0)){
  const event={...raw,x:raw.x??game.boss?.x??game.player.x,z:raw.z??game.boss?.z??game.player.z};
  combatVFX.event(event);cameraFeedback.event(event);
  if(event.type==='collect'){const entry=[...crystalVisuals].find(([id])=>!claimed.has(id)&&!game.crystals.some(c=>c.id===id));if(entry)claimed.add(entry[0]);crystalFeedback.collect(entry?entry[1].position:game.player);floatingDamage.spawn({...game.player,value:event.value,presentationReward:true},performance.now());}
  if(event.type==='hit'){const lost=Math.max(0,observedHp-event.hp);floatingDamage.spawn({...game.player,value:lost,source:'player',radius:1},performance.now());observedHp=event.hp;}
  if(event.type==='damage'&&event.lethal){const actor=event.boss?bossVisual:enemyVisuals.get(event.enemyId);if(actor){if(event.boss)bossVisual=null;else enemyVisuals.delete(event.enemyId);actor.userData.healthFill.parent.visible=false;if(dyingActors.length<20)dyingActors.push({actor,ttl:.35});else presentation.releaseEnemy(actor);}}
  if(event.type==='wave'&&event.wave===1){combatVFX.reset();for(const item of dyingActors)presentation.releaseEnemy(item.actor);dyingActors.length=0;}
  if(['hit','victory','bossEnter','tongue','attack','collect','levelup','shop'].includes(event.type))tone(event.type);
  if(event.type==='hit'){tip.textContent=`Cẩn thận! Còn ${event.hp} HP`;}
  else if(event.type==='miniBoss')tip.textContent=`Mini Boss ${event.name} xuất hiện!`;
  else if(event.type==='bossEnter')tip.textContent=`Boss ${event.name} xuất hiện!`;
  else if(event.type==='bossWarning')tip.textContent=`Boss chuẩn bị ${event.kind}!`;
  else if(event.type==='wave')tip.textContent=`Wave ${event.wave} bắt đầu`;
  else if(event.type==='collect')tip.textContent=`+${event.value} tinh thể`;
  else if(event.type==='petJoin')tip.textContent='Tắc kè đã gia nhập đội!';
  else if(event.type==='tongue'){pendingTongues.push(event);tongueTarget=event.to;tongueTimer=.24;tone('tongue');}
  else if(event.type==='petSkill'){
   if(event.phase==='prepare'){tongueTarget=event.to;petMouthTimer=.42;}
   else if(event.phase==='attack'){
    petMouthTimer=.25;
    if(event.skill==='bite'){petLunge=.2;petLungeTarget=event.to;tone('tongue');}
    if(event.skill==='sonic'){petWave(event.from.x,event.from.z,0x60c9ff,event.range,.48);tone('sonic');}
    if(event.skill==='tail'){tailEnergy.visible=true;petWave(event.from.x,event.from.z,0xa65aff,event.range,.5);tone('tail');}
   }else if(event.phase==='return'){tailReturn=.22;tailReturnFrom=tailEnergy.position.clone();}
  }
  else if(event.type==='petTailHit'){beam({x:tailEnergy.position.x,y:tailEnergy.position.y,z:tailEnergy.position.z},{x:event.to.x,y:.8,z:event.to.z},0xb972ff,.14);petWave(event.to.x,event.to.z,0xcc8bff,.44,.22);}
  else if(event.type==='petEvolution'){petWave(game.pet.x,game.pet.z,Number.parseInt(geckoStage(event.level).color.slice(1),16),1.45,.65);tip.textContent=`Tắc kè cấp ${event.level} · ${geckoStage(event.level).name}`;tone('levelup');lastHud='';}
  else if(event.type==='attack'){hero.attack(event);attackHeading=Math.atan2(event.x-game.player.x,event.z-game.player.z);attackPulse=.18;weaponModel(event);if(event.critical)tip.textContent='Chí mạng!';}
  else if(event.type==='damage'){const visual=enemyVisuals.get(event.enemyId);if(visual)visual.userData.flashTTL=.12;floatingDamage.spawn(event,performance.now());injuryEffect(event);impact(event);if(event.critical){criticalImpact(event);tone('critical');}}
 }observedHp=game.player.hp;}
 function syncVisuals(dt){const p=game.player;human.position.set(p.x,Math.sin(animation*7)*.025,p.z);
  for(let i=dyingActors.length-1;i>=0;i--){const item=dyingActors[i];item.ttl=Math.max(0,item.ttl-dt);const t=item.ttl/.35;item.actor.scale.setScalar(t);if(!motionPreference.matches){item.actor.rotation.z=(1-t)*1.5;item.actor.position.y+=dt*.7;}if(!item.ttl){presentation.releaseEnemy(item.actor);dyingActors.splice(i,1);}}
  const facing=attackPulse>0?attackHeading:p.heading,yaw=Math.atan2(Math.sin(facing-human.rotation.y),Math.cos(facing-human.rotation.y));human.rotation.y+=yaw*(motionPreference.matches?1:1-Math.exp(-dt*15));
  playerShadow.position.set(p.x,.052,p.z);
  const targetHealth=clamp(p.hp/p.maxHp,0,1);displayHealth+=(targetHealth-displayHealth)*(dt?1-Math.exp(-dt*18):1);const healthRatio=displayHealth;playerHealth.position.set(p.x,2.69+Math.sin(animation*7)*.025,p.z+.04);
  playerHealthFill.scale.x=1.02*healthRatio;playerHealthFill.position.x=-1.02*(1-healthRatio)/2;
  playerHealthFill.material=material(healthRatio>.55?0x76cf75:healthRatio>.25?0xf2c36a:0xed7975,true);
  attackPulse=Math.max(0,attackPulse-dt);
  hero.update(dt,animation,p,game.state,motionPreference.matches);human.scale.setScalar(1);
  petVisual.visible=game.pet.owned&&game.pet.retreat<=0;petVisual.position.set(game.pet.x,Math.sin(animation*4)*.025,game.pet.z);petVisual.scale.setScalar(1+Math.min(.35,(game.pet.level-1)*.04));
  if(game.pet.state==='prepare'&&game.pet.level===3&&!motionPreference.matches)petVisual.scale.y*=.9;
  petLunge=Math.max(0,petLunge-dt);if(petLunge>0&&petLungeTarget&&!motionPreference.matches){const pull=Math.sin(Math.PI*petLunge/.2)*.26;petVisual.position.x+=(petLungeTarget.x-game.pet.x)*pull;petVisual.position.z+=(petLungeTarget.z-game.pet.z)*pull;}
  tongueTimer=Math.max(0,tongueTimer-dt);petMouthTimer=Math.max(0,petMouthTimer-dt);
  if(tongueTarget&&tongueTimer>0)petVisual.rotation.y=Math.atan2(tongueTarget.x-game.pet.x,tongueTarget.z-game.pet.z);
  else{const idleYaw=-.24,difference=Math.atan2(Math.sin(idleYaw-petVisual.rotation.y),Math.cos(idleYaw-petVisual.rotation.y));petVisual.rotation.y+=difference*(1-Math.exp(-dt*5));}
  if(jawNode)jawNode.position.y=jawBase-((tongueTimer>0||petMouthTimer>0)?.088:0);
  if(evolutionRig&&game.pet.owned){if(game.pet.level!==petTintLevel){petTintFrom.copy(petTintCurrent);petTintTo.copy(petStageColors[game.pet.level-1]);petTintLevel=game.pet.level;}
   const stageAges=[1,2,5,9],growth=evolutionTimeline.update(stageAges[game.pet.level-1],animation,motionPreference.matches),shape=evolutionRig.pose(growth.age,growth.progress<1?Math.sin(Math.PI*growth.progress):0);
   paintGrowth(growth.progress,growth.age,shape.accent,animation,motionPreference.matches);
   petTintCurrent.copy(petTintFrom).lerp(petTintTo,growth.progress);for(const item of petTintMaterials)item.material.color.copy(petTintCurrent).multiplyScalar(item.shade);
  }
  for(const outline of petOutlines)outline.visible=game.pet.owned&&game.pet.level===1;
  if(game.pet.owned){const tint=Number.parseInt(geckoStage(game.pet.level).color.slice(1),16);fallback.children[0].material=material(game.pet.level===1?0x92d86d:tint);fallback.children[1].material=material(game.pet.level===1?0xa8e285:tint);}
  tailReturn=Math.max(0,tailReturn-dt);tailEnergy.visible=game.pet.owned&&game.pet.level===4&&(game.pet.state==='prepare'||game.pet.state==='attack'||tailReturn>0);
  if(tailEnergy.visible){tailEnergy.rotation.y=animation*14;if(tailReturn>0&&tailReturnFrom){const progress=1-tailReturn/.22;tailEnergy.position.set(tailReturnFrom.x+(game.pet.x-tailReturnFrom.x)*progress,.72,tailReturnFrom.z+(game.pet.z-tailReturnFrom.z)*progress);}
   else{const radius=game.pet.state==='prepare'?.4:.75;tailEnergy.position.set(game.pet.x+Math.cos(animation*14)*radius,.72,game.pet.z+Math.sin(animation*14)*radius);}}
  for(const ring of petRings){if(ring.ttl<=0)continue;ring.ttl=Math.max(0,ring.ttl-dt);const progress=1-ring.ttl/ring.life;ring.mesh.scale.setScalar(.22+ring.range*progress);ring.mesh.material.opacity=.72*(1-progress);if(ring.ttl===0)ring.mesh.visible=false;}
  for(const pool of particlePools)for(const item of pool){if(item.ttl<=0)continue;item.ttl=Math.max(0,item.ttl-dt);
   item.mesh.position.x+=item.vx*dt;item.mesh.position.y+=item.vy*dt;item.mesh.position.z+=item.vz*dt;item.vy-=7*dt;
   item.mesh.scale.multiplyScalar(Math.max(0,1-dt*2));if(item.ttl===0)item.mesh.visible=false;}
  if(pendingTongues.length){world.updateMatrixWorld(true);for(const event of pendingTongues){const origin=mouthNode?world.worldToLocal(mouthNode.getWorldPosition(new Vector3())):{x:event.from.x,y:.65,z:event.from.z};beam(origin,{x:event.to.x,y:.65,z:event.to.z},0xee7b9e,.21);}pendingTongues.length=0;}
  for(const enemy of game.enemies){let visual=enemyVisuals.get(enemy.id);if(!visual){visual=enemyVisual(enemy);enemyVisuals.set(enemy.id,visual);}
   syncEnemyVisual(visual,enemy,p,dt);
  }
  removeVisuals(enemyVisuals,new Set(game.enemies.map(enemy=>enemy.id)));
  for(const projectile of game.projectiles){let visual=projectileVisuals.get(projectile.id);if(!visual){const profile=weaponVisual(projectile.visualLevel);visual=new Mesh(geometry.sphere,profile.outline?basicWeaponMaterial:material(profile.webglColor,true));visual.scale.set(.18,.18,.26);world.add(visual);projectileVisuals.set(projectile.id,visual);}
   visual.position.set(projectile.x,.88,projectile.z);visual.rotation.y=Math.atan2(projectile.vx,projectile.vz);}
  removeVisuals(projectileVisuals,new Set(game.projectiles.map(projectile=>projectile.id)));
  for(const crystal of game.crystals){let visual=crystalVisuals.get(crystal.id);if(!visual){visual=crystalVisual(crystal);crystalVisuals.set(crystal.id,visual);}
   visual.position.set(crystal.x,0,crystal.z);visual.userData.cluster.position.y=Math.sin(animation*4+crystal.id)*.05;
   if(!motionPreference.matches)visual.userData.cluster.rotation.y=animation*1.2+crystal.id;
  }
  removeVisuals(crystalVisuals,new Set(game.crystals.map(crystal=>crystal.id)));
  for(const warning of game.warnings){let visual=warningVisuals.get(warning);if(!visual){visual=shape(world,'disc',0xf6a187,warning.x,.02,warning.z,.55,.55,.55);visual.rotation.x=-Math.PI/2;warningVisuals.set(warning,visual);}visual.position.set(warning.x,.02,warning.z);}
  removeVisuals(warningVisuals,new Set(game.warnings));
  if(game.boss){if(!bossVisual||bossVisual.userData.kind!==game.boss.type){if(bossVisual)world.remove(bossVisual);bossVisual=enemyVisual({...game.boss,elite:false});bossVisual.userData.kind=game.boss.type;shape(bossVisual,'cylinder',0xffd66d,0,game.boss.radius*2.05,-.15,.46,.18,.46);}
   bossVisual.visible=true;syncEnemyVisual(bossVisual,game.boss,p,dt);bossVisual.scale.setScalar(game.boss.phase===3?1.25:1);
  }else if(bossVisual)bossVisual.visible=false;
  bossWarning.visible=!!game.boss?.warning&&!['summon','formation','shield'].includes(game.boss.warning.kind);if(game.boss?.warning){bossWarning.position.set(game.boss.warning.x,.035,game.boss.warning.z);bossWarning.scale.setScalar(['storm','sweep','web'].includes(game.boss.warning.kind)?2:1.25);}
  for(let i=effects.length-1;i>=0;i--){const effect=effects[i];effect.ttl-=dt;if(effect.kind==='pulse'){
    const progress=1-effect.ttl/effect.life;effect.mesh.scale.setScalar(effect.range*(.16+.84*progress));effect.mesh.material.opacity=Math.max(0,effect.opacity*(1-progress));
   }else if(effect.kind==='weaponAura'){
    const progress=clamp(1-effect.ttl/effect.life,0,1);effect.mesh.scale.setScalar(.3+progress*.48);effect.mesh.material.opacity=effect.opacity*(1-progress);
   }else if(effect.kind==='weaponSpark'){
    effect.mesh.position.x+=effect.vx*dt;effect.mesh.position.y+=effect.vy*dt;effect.mesh.position.z+=effect.vz*dt;effect.mesh.scale.multiplyScalar(Math.max(0,1-dt*2));
   }else if(effect.kind==='swatterSwing'){
    const progress=clamp(1-effect.ttl/effect.life,0,1),recoil=motionPreference.matches?0:Math.sin(progress*Math.PI)*.22+progress*.42;
    effect.mesh.position.set(effect.target.x+(effect.from.x-effect.target.x)*recoil,0,effect.target.z+(effect.from.z-effect.target.z)*recoil);
    effect.mesh.rotation.z=motionPreference.matches?0:Math.sin(progress*Math.PI)*-.28;
    effect.trailMaterial.opacity=effect.trailOpacity*(1-progress);
   }else if(effect.kind==='swatterFlash'){
    const progress=clamp(1-effect.ttl/effect.life,0,1);
    effect.mesh.scale.setScalar(.33+progress*.34);effect.mesh.material.opacity=effect.opacity*(1-progress);
   }else if(effect.kind==='injuryFlash'){
    effect.mesh.material.opacity=effect.opacity*Math.max(0,effect.ttl/effect.life);
   }else if(effect.kind==='bloodDrop'){
    effect.mesh.position.x+=effect.vx*dt;effect.mesh.position.y+=effect.vy*dt;effect.mesh.position.z+=effect.vz*dt;effect.vy-=8*dt;
   }if(effect.ttl<=0){world.remove(effect.mesh);if(!weaponEffectPool.release(effect))effect.ownMaterial?.dispose();effects.splice(i,1);}}
 }
 function updateHud(now=performance.now()){updateWaveTimerBar(waveTimer,{currentWave:game.wave,totalWaves:WAVE_SECONDS.length,timeRemaining:game.waveRemaining,waveDuration:WAVE_SECONDS[game.wave-1]});
  resourceCounters.crystal.update(game.coins,now);resourceCounters.score.update(game.score,now);
  const hud=[game.wave,game.pet.owned,game.pet.level,game.level,game.bossHp,slots.map(item=>item?item.type+item.level:'-').join(',')].join('|');
  if(hud===lastHud)return;lastHud=hud;
  const bossHud=root.querySelector('.defender-boss');bossHud.hidden=!game.boss;if(game.boss){bossHud.querySelector('strong').textContent=`${game.boss.name} · Giai đoạn ${game.boss.phase}`;bossHud.querySelector('meter').value=game.boss.hp/game.boss.maxHp*100;}
  const petBadge=root.querySelector('[data-defender-pet]');petBadge.hidden=!game.pet.owned;petBadge.textContent=`Tắc kè · ${game.pet.level}`;
  root.querySelector('.defender-loadout').innerHTML=slots.map((weapon,index)=>`<div class="defender-slot" style="border-color:${weapon?weaponVisual(weapon.level).color:'#cbbda6'}" title="${weapon?weapon.type==='pet'?'Pet Tắc kè':WEAPONS[weapon.type].name:'Ô trống'}">${weapon?itemArt(weapon.type,weapon.level):'+'}<i class="defender-slot-cooldown" data-weapon-cooldown="${index}"></i></div>`).join('');
 }
 const stop=view.beginMiniGame(world,(now,camera,canvas,renderer)=>{
  const dt=last?Math.min(.1,(now-last)/1000):0;last=now;
  if(game.state==='playing'){accumulator+=dt;while(accumulator>=DEFENDER_STEP&&game.state==='playing'){game.step();accumulator-=DEFENDER_STEP;}}
  processEvents();if(game.state!==previousState){previousState=game.state;if(game.state==='over'||game.state==='victory')saveBest();phase();if(game.state!=='playing')showCard();else overlay.hidden=true;if(game.state==='over'||game.state==='victory')void saveScore(game);}
  const visualDt=game.state==='playing'?dt:0;if(qualityPreference==='auto')combatVFX.sampleFrame(visualDt);else if(['low','medium','high'].includes(qualityPreference))combatVFX.quality=qualityPreference;combatVFX.update(visualDt);lighting?.update(0,{low:0,medium:1,high:2}[combatVFX.quality],now/1000);
  if(combatVFX.hitStop<=0){animation+=visualDt;syncVisuals(visualDt);}actorBatches.sync([...enemyVisuals.values(),...dyingActors.map(item=>item.actor),...(bossVisual?.visible?[bossVisual]:[])],{shadows:combatVFX.quality==='high',lowGeometry:combatVFX.quality==='low'?presentation.lowGeometry:null});crystalFeedback.update(visualDt,game.player,motionPreference.matches);updateHud(now);
  for(const node of root.querySelectorAll('[data-weapon-cooldown]')){const weapon=slots[Number(node.dataset.weaponCooldown)],spec=weapon&&WEAPONS[weapon.type];node.style.transform=`scaleY(${spec?Math.min(1,weapon.cooldown/(spec.cooldown/(game.player.attackSpeed*Math.max(1,1+(weapon.level-1)*.18)))):0})`;}
  const p=game.player,mobile=canvas.clientWidth<650,aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight),distance=Math.max(17,14/aspect),desired=new Vector3(room.x,room.y+distance*.18, distance*.18*.72),target=new Vector3(room.x,room.y+.35,0);
  cameraPosition.lerp(desired,1-Math.exp(-dt*5));cameraLook.lerp(target,1-Math.exp(-dt*5));camera.position.copy(cameraPosition);camera.lookAt(cameraLook);
  camera.fov=mobile?54:51;cameraFeedback.update(visualDt,now/1000,camera,{enabled:cameraEffects,reduced:motionPreference.matches});camera.near=.035;camera.far=100;camera.updateProjectionMatrix();
  camera.updateMatrixWorld();world.updateWorldMatrix(true,false);
  const damageWidth=root.clientWidth,damageHeight=root.clientHeight;
  floatingDamage.update(now,(x,y,z,out)=>{damagePoint.set(x,y,z);world.localToWorld(damagePoint);damagePoint.project(camera);
   out.x=(damagePoint.x+1)*damageWidth/2;out.y=(1-damagePoint.y)*damageHeight/2;
   out.visible=damagePoint.z>=-1&&damagePoint.z<=1&&out.x>=-30&&out.x<=damageWidth+30&&out.y>=-30&&out.y<=damageHeight+30;});
  gameOverPresentation.update(now,renderer);
 });
 const lighting=view.beginSpiderEnvironment?.({fog:0xe9ded0,density:.004,hemi:0xeaf5ff,ground:0xb5a591,ambient:.85,sun:0xfff0d8,sunIntensity:2.5,exposure:1,toneMapping:ACESFilmicToneMapping,environment:presentation.environment,shadowExtent:4.3,origin:[room.x,room.y,0],dynamicShadows:true});
 root.defenderDiagnostics=()=>({quality:combatVFX.quality,particles:combatVFX.pool.filter(p=>p.ttl>0).length,enemies:enemyVisuals.size,dying:dyingActors.length,actorDraws:actorBatches.batches.size,actorParts:actorBatches.visibleParts,...presentation.stats(),render:lighting?.stats()});
 reset();
 function dispose(){if(disposed)return;disposed=true;signal.removeEventListener('abort',dispose);abort.abort();stop();lighting?.dispose();gameOverPresentation.dispose();actorBatches.dispose();weaponEffectPool.dispose();crystalFeedback.dispose();presentation.dispose();combatVFX.dispose();contactMaterial.dispose();floatingDamage.dispose();resourceCounters.crystal.dispose();resourceCounters.score.dispose();for(const effect of effects)effect.ownMaterial?.dispose();for(const ring of petRings)ring.mesh.material.dispose();Object.values(geometry).forEach(item=>item.dispose());materials.forEach(item=>item.dispose());basicWeaponMaterial.dispose();bloodMaterial.dispose();petOutlineMaterial.dispose();
  if(loadedRig)disposeRig(loadedRig);void audioContext?.close();sound.detach(audioOwner);host.replaceChildren();}
 return Object.assign(dispose,{pause});
}
