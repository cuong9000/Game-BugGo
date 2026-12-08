import {BoxGeometry,CylinderGeometry,Group,Mesh,MeshBasicMaterial,MeshStandardMaterial,SphereGeometry,Vector3} from '../house/vendor.js';
import {CombatRacing as CheeseRacing,RACE_CONFIG,TRACK_LENGTH,trackPosition,RACERS,ITEMS} from './combat-racing.js';
import {createCombatVisuals} from './combat-visuals.js';
import {icon,setting} from '../ui.js';
import {getSiteAudio,SOUND_KEY} from '../audio/audio-manager.js';
import {houseRooms} from '../house/rooms.js';
import {SharedGameHUD,createSharedGameHUD} from '../framework/shared-game-hud.js';
import {createRacingArt} from './racing-art.js';
import {Shape,ExtrudeGeometry} from '../house/vendor.js';

const BEST_KEY='buggo.mouse.combat-racing.best';
const round=value=>Math.round(value);

export function mountMouse(host,view,{signal,onReturnHome,onGamePhase}){
 if(!view){host.textContent='Game Chuột cần WebGL. Hãy bật tăng tốc đồ họa rồi thử lại.';return ()=>{};}
 const abort=new AbortController(),options={signal:abort.signal};let disposed=false;
 signal.addEventListener('abort',()=>dispose(),{once:true});
 const room=houseRooms.find(item=>item.id==='mouse-smash');
 const world=new Group();world.position.set(room.x,room.y+.18,0);world.scale.setScalar(.12);
 const geo={sphere:new SphereGeometry(1,16,12),box:new BoxGeometry(1,1,1),wheel:new CylinderGeometry(1,1,1,12),cheese:new CylinderGeometry(0,.31,.55,3)};
 const cheeseOutline=new Shape();cheeseOutline.moveTo(-.28,-.2);cheeseOutline.lineTo(.28,-.2);cheeseOutline.lineTo(0,.3);cheeseOutline.closePath();geo.cheese.dispose();geo.cheese=new ExtrudeGeometry(cheeseOutline,{depth:.22,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.025,bevelThickness:.025});geo.cheese.rotateX(-Math.PI/2);
 const materials=new Map();
 const mat=color=>{if(!materials.has(color))materials.set(color,new MeshStandardMaterial({color,roughness:.75}));return materials.get(color);};
 function shape(parent,type,color,x,y,z,sx=1,sy=sx,sz=sx){const mesh=new Mesh(geo[type],mat(color));mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);parent.add(mesh);return mesh;}
 const art=createRacingArt(world,{shape,geo}),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 shape(world,'wheel',0xf2d19b,0,-.05,0,19,.02,19);
 const segments=64,segmentLength=TRACK_LENGTH/segments;
 for(let index=0;index<segments;index++){
  const progress=index*segmentLength,place=trackPosition(progress),track=new Group();
  track.position.set(place.x,.04,place.z);track.rotation.y=place.heading;world.add(track);
  shape(track,'box',0xbf8f6c,0,0,0,5,.12,segmentLength*1.08);
  for(const side of [-1,1])shape(track,'box',index%2?0xffd18c:0xf4a280,side*2.46,.073,0,.22,.05,segmentLength*1.1);
  if(index%4===0)shape(track,'box',0xffe8bb,0,.071,0,.055,.012,.55);
 }
 for(let index=0;index<RACE_CONFIG.checkpoints;index++){
  const place=trackPosition(index*TRACK_LENGTH/RACE_CONFIG.checkpoints),gate=new Group();
  gate.position.set(place.x,0,place.z);gate.rotation.y=place.heading;world.add(gate);
  const color=index===0?0xf7d959:0xa8d5c1;
  for(const side of [-1,1])shape(gate,'box',color,side*2.65,.75,0,.16,1.5,.16);
  shape(gate,'box',color,0,1.52,0,5.45,.18,.18);
  if(index===0)shape(gate,'box',0xfff8e4,0,.115,0,4.9,.035,.35);
 }
 // Kitchen forms stay beyond the racing line so cars, cheese and checkpoints remain readable.
 for(const [x,z,color] of [[-22,-9,0xf0b273],[-22,11,0xe8c197],[21,-16,0xf1bd84],[22,14,0xe9ab78]]){
  shape(world,'box',color,x,2.3,z,3.8,4.6,5);
  shape(world,'box',0xffe3b4,x,4.66,z,4.1,.32,5.3);
 }
 for(const [x,z] of [[-18,-19],[18,18]]){
  shape(world,'wheel',0x8cbf69,x,.7,z,.65,1.45,.65);
  shape(world,'sphere',0x87b95e,x,2.2,z,1.5,1.25,1.5);
 }
 function makeKart(color){
  const group=new Group(),wheels=[];world.add(group);
  shape(group,'box',color,0,.38,0,1.1,.3,1.75);
  shape(group,'box',0xf8d78b,0,.62,-.4,.8,.3,.55);
  for(const x of [-.62,.62])for(const z of [-.58,.59]){const wheel=shape(group,'wheel',0x51413e,x,.31,z,.24,.18,.24);wheel.rotation.z=Math.PI/2;wheels.push(wheel);}
  const mouse=shape(group,'sphere',0xb0a9b1,0,.96,.12,.43,.47,.46);
  const head=shape(group,'sphere',0xc3b9bd,0,1.24,.46,.43,.4,.4);
  for(const x of [-.3,.3]){
   shape(group,'sphere',0xbdb3bc,x,1.55,.28,.21,.24,.16);
   shape(group,'sphere',0xf2b4b9,x,1.56,.41,.13,.14,.05);
   shape(group,'sphere',0xfff9ee,x*.5,1.34,.79,.12,.14,.08);
   shape(group,'sphere',0x2e2b30,x*.5,1.36,.86,.065,.085,.04);
  }
  shape(group,'sphere',0xe694a6,0,1.18,.93,.13,.11,.1);
  const cargo=[];for(let index=0;index<3;index++){
   const lump=shape(group,'cheese',0xffcb41,(index-1)*.24,.84,-.43,.8,.65,.8);lump.visible=false;cargo.push(lump);
  }
  const kart={group,mouse,head,wheels,cargo};art.enrichMouse(kart);return kart;
 }
 const player=makeKart(0xe89460),opponents=RACE_CONFIG.ai.map(spec=>makeKart(spec.color));
 const combatVisuals=createCombatVisuals(world,{shape,geo,art});
 [player,...opponents].forEach((kart,i)=>{const spec=RACERS[i];kart.mouse.material=mat(spec.color);kart.head.material=mat(spec.color);shape(kart.group,'wheel',0x695348,0,1.02,.7,.19,.04,.19).rotation.x=.7;shape(kart.group,'box',spec.color,0,.6,-.76,.75,.4,.3);shape(kart.group,'wheel',0x625a56,.3,.48,-.95,.09,.32,.09).rotation.x=Math.PI/2;
  const rear=shape(kart.group,i===1||i===5?'box':i===0?'cheese':i===2?'wheel':'sphere',RACE_CONFIG.ai[i-1]?.color??0xffcd57,0,.65,-.48,.65,i===2?.8:.4,.55);if(i===3)for(let j=0;j<4;j++)shape(kart.group,'sphere',0x70513a,Math.sin(j*2)*.3,.85,-.48+Math.cos(j*2)*.2,.06);
  kart.attachments={};for(const [name,x,y,z] of [['RearLeftWheelFX',-.62,.2,-.58],['RearRightWheelFX',.62,.2,-.58],['FrontLeftWheelFX',-.62,.2,.59],['FrontRightWheelFX',.62,.2,.59],['ExhaustFX',.3,.48,-1],['WeaponSpawnFX',0,.8,.9],['ShieldFX',0,.8,0],['GroundFX',0,.08,0],['CenterImpactFX',0,.5,0]]){const point=new Group();point.name=name;point.position.set(x,y,z);kart.group.add(point);kart.attachments[name]=point;}
 });
 const cheese=Array.from({length:RACE_CONFIG.laps*14},(_,index)=>{
  const itemGroup=new Group();world.add(itemGroup);
  const body=shape(itemGroup,'cheese',index%7===6?0xffe25a:0xffcf4e,0,.4,0,1,1,1);
  shape(itemGroup,'sphere',0xf4a541,.12,.57,.03,.07,.06,.05);
  art.cheeseDetails(body);art.shadow(itemGroup,.28);
  return {group:itemGroup,body};
 });
 host.innerHTML=`<section class="mouse-game" aria-label="Chuột trộm phô mai — Cheese Racing"><div class="mouse-input" tabindex="0" aria-label="Dùng bàn phím hoặc nút trên màn hình để lái xe"></div><div class="mouse-hud">${SharedGameHUD({score:0,resources:[{kind:'rank',value:'4/4'},{kind:'lap',value:`1/${RACE_CONFIG.laps}`},{kind:'elapsed',value:'0:00'},{kind:'speed',value:0},{kind:'cargo',value:`0/${RACE_CONFIG.cargoCapacity}`}],actions:'<button class="mouse-pause" data-mouse="pause" aria-label="Tạm dừng">Ⅱ</button>'})}</div><div class="mouse-nitro"><span>Nitro</span><meter min="0" max="1" value="0"></meter></div><p class="mouse-tip" role="status"></p><div class="mouse-controls"><div class="mouse-steer"><button data-hold="left" aria-label="Rẽ trái">◀</button><button data-hold="right" aria-label="Rẽ phải">▶</button></div><div class="mouse-actions"><button data-hold="brake" aria-label="Phanh hoặc lùi">Phanh</button><button data-hold="drift" aria-label="Drift">Drift</button><button data-mouse="nitro" aria-label="Kích hoạt Nitro">Nitro</button><button class="mouse-accelerate" data-hold="accelerate" aria-label="Tăng tốc">Ga</button></div></div><div class="mouse-overlay"><div class="mouse-card" role="dialog" aria-modal="true" tabindex="-1"></div></div></section>`;
 const root=host.firstElementChild,input=root.querySelector('.mouse-input'),overlay=root.querySelector('.mouse-overlay'),card=root.querySelector('.mouse-card'),tip=root.querySelector('.mouse-tip'),nitroMeter=root.querySelector('.mouse-nitro meter');
 let debug=null;if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('raceDebug')){debug=document.createElement('output');debug.style.cssText='position:absolute;left:12px;top:140px;background:#fff5dc;color:#46372d;padding:8px;font:12px monospace;pointer-events:auto';root.append(debug);debug.addEventListener('click',()=>art.setQuality({low:'medium',medium:'high',high:'low'}[art.stats.quality]),options);}
 const itemButton=document.createElement('button');itemButton.dataset.mouse='item';itemButton.className='mouse-combat-item';itemButton.textContent='Vật phẩm · E';root.querySelector('.mouse-actions').prepend(itemButton);
 for(const [action,label] of [['cheeseTurbo','Cheese Turbo · Q'],['trick','Trick · F']]){const button=document.createElement('button');button.dataset.mouse=action;button.textContent=label;root.querySelector('.mouse-actions').prepend(button);}
 root.addEventListener('click',event=>{const kind=event.target.closest('[data-mouse]')?.dataset.mouse;if(['item','cheeseTurbo','trick'].includes(kind))game.command({kind});},options);
 root.querySelector('[data-defender-resource="score"]').replaceWith(root.querySelector('[data-defender-resource="lap"]'));
 root.querySelector('.buggo-game-hud-primary').append(root.querySelector('[data-defender-resource="cargo"]'));
 const gameHud=createSharedGameHUD(root.querySelector('[data-shared-game-hud]'),{reducedMotion:()=>matchMedia('(prefers-reduced-motion: reduce)').matches});
 root.querySelector('[data-defender-resource="speed"] .defender-resource-number').setAttribute('data-mouse-speed','');
 root.querySelector('[data-defender-resource="elapsed"] .defender-resource-number').setAttribute('data-mouse-time','');
 const sound=getSiteAudio(),audioOwner=new EventTarget(),audioSession=sound.connectGame(audioOwner);
 const keys=new Set(),touch=new Map(),cameraPosition=new Vector3(),cameraLook=new Vector3();
 let game,seed,last=0,accumulator=0,animationTime=0,lastHud='',lastInput='',finished=false,audioContext;
 function tone(type){if(setting(SOUND_KEY)==='true'||document.hidden)return;try{audioContext??=new AudioContext();if(audioContext.state!=='running')return;
  const osc=audioContext.createOscillator(),gain=audioContext.createGain(),t=audioContext.currentTime;
  osc.frequency.setValueAtTime(type==='finish'?880:type==='cheese'?680:420,t);osc.frequency.exponentialRampToValueAtTime(type==='finish'?1200:type==='cheese'?960:640,t+.13);
  gain.gain.setValueAtTime(.025,t);gain.gain.exponentialRampToValueAtTime(.001,t+.18);osc.connect(gain).connect(audioContext.destination);osc.start();osc.stop(t+.18);
 }catch{}}
 function phase(value){if(value==='ready'){art.reset();combatVisuals.reset();}game.state=value;onGamePhase(value==='over'?'ended':value);audioSession.update(value==='ready'?'menu':value,null,game.level);}
 function reset(){seed=crypto.getRandomValues(new Uint32Array(1))[0];game=new CheeseRacing(seed);last=0;accumulator=0;animationTime=0;lastHud='';lastInput='';finished=false;gameHud.reset({score:0,speed:0});keys.clear();touch.clear();phase('ready');showCard();}
 function showCard(){overlay.hidden=false;tip.hidden=true;const best=Number(setting(BEST_KEY)||0);
  if(game.state==='ready')card.innerHTML=`<p class="mouse-kicker">BUGGO HOUSE · PHÒNG BẾP</p><h1>Cheese Combat Racing</h1><p>6 tay đua · ${RACE_CONFIG.laps} vòng · vật phẩm chiến đấu và phô mai!</p><p class="mouse-help">Xe tự chạy khi hết đếm ngược. A/D hoặc nút trái/phải để rẽ.<br>Space Drift · Shift Nitro · E dùng vật phẩm · Q Cheese Turbo khi đủ 10 năng lượng · F Trick khi nhảy.</p><button class="button button-primary" data-mouse="start">${icon('play')} Đua ngay</button>`;
  if(game.state==='paused')card.innerHTML=`<h2>Tạm dừng</h2><p>Vị trí xe, đối thủ và thời gian được giữ nguyên.</p><button class="button button-primary" data-mouse="resume">${icon('play')} Đua tiếp</button><button class="button button-quiet" data-mouse="restart">${icon('replay')} Đua lại</button><button class="button button-quiet" data-mouse="home">${icon('home')} Về ngôi nhà</button>`;
  if(game.state==='over')card.innerHTML=`<p class="mouse-kicker">VỀ ĐÍCH!</p><div class="mouse-hero">🏁🐭🧀</div><h2>Hạng ${game.finishRank}/4</h2><p class="mouse-score">${game.score.toLocaleString('vi-VN')} điểm · ${'★'.repeat(game.stars)}${'☆'.repeat(3-game.stars)}</p><p>${game.deliveredCheese} điểm phô mai đã giao · ${game.picked} miếng · ${game.time.toFixed(1)} giây</p><p>${game.perfectDelivery?'Perfect Delivery!':'Kỷ lục trên thiết bị: '+best}</p><p class="mouse-help">Điểm được lưu trên thiết bị. Bảng xếp hạng online sẽ bật sau khi cấu hình dữ liệu được duyệt.</p><div class="mouse-results"><button class="button button-quiet" data-mouse="home" aria-label="Về ngôi nhà">${icon('home')}</button><button class="button button-primary" data-mouse="restart">${icon('replay')} Đua lại</button></div>`;
  if(game.state==='over')card.querySelector('h2').textContent=`Hạng ${game.finishRank}/6`;
  card.focus({preventScroll:true});
 }
 async function start(){try{audioContext??=new AudioContext();void audioContext.resume();}catch{}game.start();phase('playing');overlay.hidden=true;tip.hidden=false;input.focus();last=0;tip.textContent='3 · 2 · 1 · GO!';}
 function releaseControls(){keys.clear();touch.clear();lastInput='';}
 function pause(){if(game.state!=='playing')return;releaseControls();phase('paused');showCard();}
 function finish(){if(finished)return;finished=true;setting(BEST_KEY,Math.max(Number(setting(BEST_KEY)||0),game.score));phase('over');showCard();tone('finish');}
 function control(){if(game.state!=='playing')return;const active=name=>Object.entries(keyMap).some(([code,action])=>action===name&&keys.has(code))||[...touch.values()].includes(name);
  const throttle=(active('accelerate')?1:0)-(active('brake')?1:0),steer=(active('right')?1:0)-(active('left')?1:0),drift=active('drift');
  const key=[throttle,steer,drift].join('|');if(key!==lastInput){lastInput=key;game.command({kind:'drive',throttle,steer,drift});}
 }
 root.addEventListener('click',event=>{switch(event.target.closest('[data-mouse]')?.dataset.mouse){case'start':void start();break;
  case'resume':phase('playing');game.command({kind:'drive',throttle:0,steer:0,drift:false});lastInput='0|0|false';overlay.hidden=true;tip.hidden=false;last=0;input.focus();break;
  case'restart':reset();void start();break;case'home':onReturnHome();break;case'pause':pause();break;
  case'nitro':game.command({kind:'nitro'});break;}},options);
 const keyMap={KeyW:'accelerate',ArrowUp:'accelerate',KeyS:'brake',ArrowDown:'brake',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'drift'};
 window.addEventListener('keydown',event=>{if(event.code==='Escape'){pause();return;}if(game.state!=='playing'||event.metaKey||event.ctrlKey)return;
  if(keyMap[event.code]){event.preventDefault();if(!keys.has(event.code)){keys.add(event.code);control();}}
  else if((event.code==='ShiftLeft'||event.code==='ShiftRight')&&!event.repeat)game.command({kind:'nitro'});
  else if(!event.repeat&&['KeyE','KeyQ','KeyF'].includes(event.code))game.command({kind:{KeyE:'item',KeyQ:'cheeseTurbo',KeyF:'trick'}[event.code]});
  else if(event.code==='KeyR'&&!event.repeat)game.command({kind:'reset'});
 },options);
 window.addEventListener('keyup',event=>{if(keyMap[event.code]&&keys.delete(event.code))control();},options);
 window.addEventListener('blur',pause,options);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();},options);
 for(const button of root.querySelectorAll('[data-hold]')){
  button.addEventListener('pointerdown',event=>{if(game.state!=='playing')return;event.preventDefault();button.setPointerCapture(event.pointerId);touch.set(event.pointerId,button.dataset.hold);control();},options);
  for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,event=>{if(touch.delete(event.pointerId))control();},options);
 }
 const stop=view.beginMiniGame(world,(now,camera,canvas)=>{
  const dt=last?Math.min(.1,(now-last)/1000):0;last=now;if(game.state==='playing')animationTime+=dt;
  if(game.state==='playing'){accumulator+=dt;while(accumulator>=RACE_CONFIG.step&&game.state==='playing'){game.step();accumulator-=RACE_CONFIG.step;}
   for(const event of game.events.splice(0)){combatVisuals.event(event,game.position,reduced.matches);if(event.type==='cheese'){const point=trackPosition(event.progress,event.lane);art.burst(point.x,point.z,0xffd35d,reduced.matches?3:16);tone('cheese');tip.textContent=`+${event.value} điểm phô mai đang chờ giao`;}
    else if(event.type==='drift'){tone('drift');tip.textContent=`Drift cấp ${event.tier} · Nitro đã nạp`;}
    else if(event.type==='lap')tip.textContent=event.lap>RACE_CONFIG.laps?'Về đích!':`Vòng ${event.lap}/${RACE_CONFIG.laps}`;
    else if(event.type==='recover')tip.textContent='Xe đã trở lại đường đua';
    else if(event.type==='full')tip.textContent='Khoang phô mai đã đầy';
   }
   if(game.state==='over')finish();
   audioSession.update('playing',null,game.level);
  }
  const p=game.position;player.group.position.set(p.x,.08,p.z);const desiredYaw=p.heading+Math.atan2(game.lateralSpeed,Math.max(3,Math.abs(game.speed)))*.25,yawDifference=Math.atan2(Math.sin(desiredYaw-player.group.rotation.y),Math.cos(desiredYaw-player.group.rotation.y));player.group.rotation.y+=yawDifference*(reduced.matches?1:1-Math.exp(-dt*18));player.group.rotation.z=-game.lateralSpeed*.025;
  art.animateMouse(player,animationTime,game.speed,reduced.matches);opponents.forEach((kart,i)=>art.animateMouse(kart,animationTime+i,game.ai[i].speed,reduced.matches));
  art.update(game.state==='playing'?dt:0,p,game.state==='playing'?game.speed:0,game.nitroTime>0,game.input.drift,reduced.matches);
  const shake=combatVisuals.update(game,game.state==='playing'?dt:0,animationTime,reduced.matches);player.group.position.y+=Math.sin(game.jump/.95*Math.PI)*1.4;player.group.rotation.x=game.jump>0&&game.trick&&!reduced.matches?(1-game.jump/.95)*Math.PI*2:0;
  if(game.stun>0&&!reduced.matches)player.group.rotation.y+=Math.sin(animationTime*25)*.2;
  itemButton.textContent=game.item?ITEMS[game.item].name+' · E':'Vật phẩm · E';itemButton.disabled=!game.item;root.querySelector('[data-mouse=cheeseTurbo]').disabled=game.energy<10;root.querySelector('[data-mouse=cheeseTurbo]').textContent=`Cheese ${game.energy}/10 · Q`;root.querySelector('[data-mouse=trick]').disabled=game.jump<=0;
  player.wheels.forEach((wheel,i)=>{if(game.state==='playing')wheel.rotation.x+=Math.abs(game.speed)*dt*1.5;if(i%2===1)wheel.rotation.y=game.input.steer*.25;});
  player.mouse.material=mat(RACE_CONFIG.colors[game.level-1]);player.cargo.forEach((piece,index)=>piece.visible=game.cargoWeight>(index*RACE_CONFIG.cargoCapacity/3));
  opponents.forEach((kart,index)=>{const racer=game.ai[index],pos=trackPosition(racer.progress,racer.lane);kart.group.position.set(pos.x,.08,pos.z);kart.group.rotation.y=pos.heading;kart.wheels.forEach(wheel=>wheel.rotation.x+=racer.speed*dt*1.5);});
  cheese.forEach((visual,index)=>{const item=game.cheese[index],pos=trackPosition(item.progress,item.lane);visual.group.visible=!item.collected;visual.group.position.set(pos.x,0,pos.z);visual.group.rotation.y=animationTime*1.8+index;visual.group.position.y=.12+Math.sin(animationTime*3+index)*.08;});
  const tangent=new Vector3(-Math.sin(game.progress/RACE_CONFIG.radius),0,Math.cos(game.progress/RACE_CONFIG.radius)),scale=.12,mobile=canvas.clientWidth<650,follow=mobile?8.5:6.5;
  const center=new Vector3(room.x+p.x*scale,room.y+.18+.72*scale,p.z*scale);
  const desired=center.clone().addScaledVector(tangent,-follow*scale);desired.y+=mobile?3.5*scale:3*scale;
  const target=center.clone().addScaledVector(tangent,(mobile?1.2:2.5)*scale);target.y+=.4*scale;
  cameraPosition.lerp(desired,1-Math.exp(-dt*6));cameraLook.lerp(target,1-Math.exp(-dt*6));camera.position.copy(cameraPosition);
  const targetFov=(mobile?68:56)+(!reduced.matches&&(game.nitroTime>0||game.driftBoost>0)?5:0);camera.fov+=(targetFov-camera.fov)*(1-Math.exp(-dt*8));camera.lookAt(cameraLook);camera.updateProjectionMatrix();
  if(debug)debug.textContent=`VFX ${art.stats.quality} · ${art.stats.active}/${art.stats.budget} particles · ${game.projectiles.length} projectiles · ${game.traps.length} traps · ${dt>0?Math.round(1/dt):0} update FPS (click quality)`;
  if(shake){camera.position.x+=Math.sin(now*.08)*shake*.035;camera.position.y+=Math.cos(now*.1)*shake*.025;}
  const hud=[game.rank,game.lap,Math.floor(game.time),round(game.speed*10),game.cargoWeight,round(game.nitro*100),Math.ceil(game.countdown)].join('|');
  gameHud.update({score:game.score,resources:{rank:`${game.rank}/6`,lap:`${game.lap}/${RACE_CONFIG.laps}`,elapsed:`${Math.floor(game.time/60)}:${String(Math.floor(game.time%60)).padStart(2,'0')}`,speed:round(Math.abs(game.speed)*10),cargo:`${game.cargoWeight}/${RACE_CONFIG.cargoCapacity}`}},performance.now());
  if(hud!==lastHud){lastHud=hud;nitroMeter.value=game.nitro;
   if(game.state==='playing'&&game.countdown>0)tip.textContent=String(Math.ceil(game.countdown));else if(game.state==='playing'&&game.tick===Math.ceil(RACE_CONFIG.countdown/RACE_CONFIG.step))tip.textContent='GO!';
  }
 });
 reset();
 function dispose(){if(disposed)return;disposed=true;abort.abort();stop();gameHud.dispose();combatVisuals.dispose();art.dispose();for(const item of Object.values(geo))item.dispose();for(const item of materials.values())item.dispose();void audioContext?.close();sound.detach(audioOwner);host.replaceChildren();}
 return Object.assign(dispose,{pause});
}
