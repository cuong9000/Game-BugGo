import {skinForestPanel,clearForestPanel} from '../framework/forest-panels.js';
import {createForestResult} from '../framework/forest-game-over.js';
import {BoxGeometry,CylinderGeometry,Group,Mesh,MeshBasicMaterial,MeshStandardMaterial,SphereGeometry} from '../house/vendor.js';
import {CombatRacing as CheeseRacing,RACE_CONFIG,TRACK_LENGTH,trackPosition,RACERS,ITEMS} from './combat-racing.js';
import {MOUSE_GAME} from './engine.js';
import {CHEESE_RACING_RULES} from './combat-racing.js';
import {ITEM_HELP} from './race-accessibility.js';
import {createRaceOcclusion} from './race-occlusion.js';
import {createCombatVisuals} from './combat-visuals.js';
import {icon,setting,safe} from '../ui.js';
import {getSiteAudio,SOUND_KEY} from '../audio/audio-manager.js';
import {houseRooms} from '../house/rooms.js';
import {SharedGameHUD,createSharedGameHUD} from '../framework/shared-game-hud.js';
import {createRacingArt} from './racing-art.js';
import {Shape,ExtrudeGeometry} from '../house/vendor.js';
import {createKartFactory} from './premium-karts.js';
import {createKitchenTrack} from './kitchen-track.js';
import {createRacingCamera,frameMousePortrait} from './racing-camera.js';
import {ACESFilmicToneMapping} from '../house/vendor.js';
import {createRaceHUD} from './race-hud.js';

const BEST_KEY='buggo.mouse.combat-racing.best';
const round=value=>Math.round(value);

export function mountMouse(host,view,{signal,onReturnHome,onGamePhase,onPanel,api,getUser}){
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
 const art=createRacingArt(world,{shape,geo,environment:false}),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 art.setQuality(matchMedia('(pointer: coarse)').matches?'low':'medium');
 const kitchen=createKitchenTrack(world,{shape,geo,mat}),kartFactory=createKartFactory(),raceCamera=createRacingCamera();
 const occlusion=createRaceOcclusion(kitchen.root);
 const player=kartFactory.make(0),opponents=RACE_CONFIG.ai.map((_,i)=>kartFactory.make(i+1));for(const kart of [player,...opponents]){world.add(kart.group);art.kartShadow(kart.group);}
 const combatVisuals=createCombatVisuals(world,{shape,geo,art,kart:player});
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
 const reverseButton=document.createElement('button');reverseButton.dataset.hold='reverse';reverseButton.textContent='Lùi';reverseButton.setAttribute('aria-label','Giữ để lùi xe (S hoặc mũi tên xuống)');root.querySelector('.mouse-steer').append(reverseButton);
 const itemButton=document.createElement('button');itemButton.dataset.mouse='item';itemButton.className='mouse-combat-item';itemButton.textContent='Vật phẩm · E';root.querySelector('.mouse-actions').prepend(itemButton);
 for(const [action,label] of [['cheeseTurbo','Cheese Turbo · Q'],['trick','Trick · F']]){const button=document.createElement('button');button.dataset.mouse=action;button.textContent=label;root.querySelector('.mouse-actions').prepend(button);}
 root.addEventListener('click',event=>{const kind=event.target.closest('[data-mouse]')?.dataset.mouse;if(['item','cheeseTurbo','trick'].includes(kind))game.command({kind});},options);
 root.querySelector('[data-defender-resource="score"]').replaceWith(root.querySelector('[data-defender-resource="lap"]'));
 root.querySelector('.buggo-game-hud-primary').append(root.querySelector('[data-defender-resource="cargo"]'));
 const gameHud=createSharedGameHUD(root.querySelector('[data-shared-game-hud]'),{reducedMotion:()=>matchMedia('(prefers-reduced-motion: reduce)').matches});
 const raceHud=createRaceHUD(root,itemButton);
 root.querySelector('[data-defender-resource="speed"] .defender-resource-number').setAttribute('data-mouse-speed','');
 root.querySelector('[data-defender-resource="elapsed"] .defender-resource-number').setAttribute('data-mouse-time','');
 const sound=getSiteAudio(),audioOwner=new EventTarget(),audioSession=sound.connectGame(audioOwner);
 const resultUI=createForestResult({root,card,overlay,gameKey:'mouse',signal:abort.signal,reduced:()=>reduced.matches,onRestart:()=>{reset();void start();},onExit:onReturnHome,onRanking:()=>onPanel?.('leaderboard',MOUSE_GAME),onExtra:null,beforeAction:action=>action==='exit'?resultSave:undefined});
 const keys=new Set(),touch=new Map();
 let lastRaceFrame=false,game,seed,onlineRound=null,owner=null,onlineUnavailable=false,onlineError='',startRequest=0,starting=false,last=0,accumulator=0,animationTime=0,lastHud='',lastInput='',finished=false,audioContext,resultSave=null,tipUntil=0,lessons=new Set(),previousRank=6,occluded=0,budgetFrames=0,slowFrames=0;
 function notify(text,seconds=3){tip.textContent=text;tipUntil=game.time+seconds;}
 function tone(type){if(setting(SOUND_KEY)==='true'||document.hidden)return;try{audioContext??=new AudioContext();if(audioContext.state!=='running')return;
  const osc=audioContext.createOscillator(),gain=audioContext.createGain(),t=audioContext.currentTime;
  osc.frequency.setValueAtTime(type==='finish'?880:type==='cheese'?680:420,t);osc.frequency.exponentialRampToValueAtTime(type==='finish'?1200:type==='cheese'?960:640,t+.13);
  gain.gain.setValueAtTime(.025,t);gain.gain.exponentialRampToValueAtTime(.001,t+.18);osc.connect(gain).connect(audioContext.destination);osc.start();osc.stop(t+.18);
 }catch{}}
 function phase(value){root.classList.toggle('mouse-ready',value==='ready');if(value==='ready'){art.reset();combatVisuals.reset();raceCamera.reset();}game.state=value;onGamePhase(value==='over'?'ended':value);audioSession.update(value==='ready'?'menu':value,null,game.level);}
 function reset(){startRequest++;starting=false;onlineRound=null;owner=null;onlineUnavailable=false;onlineError='';seed=crypto.getRandomValues(new Uint32Array(1))[0];game=new CheeseRacing(seed);last=0;accumulator=0;animationTime=0;lastHud='';lastInput='';finished=false;resultSave=null;tipUntil=0;lessons.clear();previousRank=6;gameHud.reset({score:0,speed:0});keys.clear();touch.clear();phase('ready');showCard();}
 function showCard(){clearForestPanel(card,overlay);resultUI.hide();overlay.hidden=false;tip.hidden=true;const best=Number(setting(BEST_KEY)||0);
  if(game.state==='ready')card.innerHTML=`
   <h1>Chuột trộm <em>phô mai</em></h1>
   <p class="race-laps">6 tay đua <span>★</span> 5 vòng đua</p>
   <p class="race-how">Xe tự chạy và ôm cua. Dùng <b>← →</b> hoặc <b>A/D</b> để đổi làn, nhặt phô mai và né chướng ngại.</p>
   <p class="race-powers">Nhặt 10 miếng để bật <b>Turbo (Q)</b>.<br>Nhấn <b>E</b> hoặc chạm ô vật phẩm để dùng.</p>
   <button class="button button-primary" data-mouse="start">${icon('play')} Đua ngay</button>`;
  if(game.state==='paused')card.innerHTML=`<h2>Tạm dừng</h2><p>Vị trí xe, đối thủ và thời gian được giữ nguyên.</p><button class="button button-primary" data-mouse="resume">${icon('play')} Đua tiếp</button><button class="button button-quiet" data-mouse="restart">${icon('replay')} Đua lại</button><button class="button button-quiet" data-mouse="home">${icon('home')} Về ngôi nhà</button>`;
  if(game.state==='over'){resultUI.show({score:game.score,metricText:'HẠNG '+game.finishRank+'/6',extra:null});const detail=document.createElement('p');detail.className='mouse-result-detail';const position=game.config.positionBonus[game.finishRank-1],perfect=game.perfectDelivery?100:0;detail.textContent=`5/5 vòng · Hạng theo thứ tự về đích. Điểm: ${position} hạng + ${game.deliveredCheese} phô mai + ${game.book.points-position-game.deliveredCheese-perfect} drift + ${perfect} giao nguyên vẹn.`;card.querySelector('.forest-result-summary').append(detail);}

  if(game.state!=='ready')skinForestPanel(card,overlay,{gameKey:'mouse',mode:game.state});
  (game.state==='ready'?card.querySelector('[data-mouse=start]'):card).focus({preventScroll:true});
 }
 async function start(){if(starting||game.state!=='ready')return;try{audioContext??=new AudioContext();void audioContext.resume();}catch{}const current=game,request=++startRequest;owner=getUser?.()?.id??null;onlineRound=null;onlineUnavailable=false;onlineError='';
  if(owner&&api){starting=true;card.innerHTML='<p>Đang chuẩn bị lượt đua…</p>';try{const result=await api('rounds','POST',{gameId:MOUSE_GAME,rules:CHEESE_RACING_RULES});if(disposed||request!==startRequest||game!==current)return;onlineRound=result.id;seed=result.seed;game=new CheeseRacing(seed);}catch(error){if(disposed||request!==startRequest||game!==current)return;onlineUnavailable=true;onlineError=error.message;}finally{if(request===startRequest)starting=false;}}
  if(disposed||request!==startRequest)return;game.start();raceCamera.reset();phase('playing');overlay.hidden=true;tip.hidden=false;input.focus();last=0;notify('← → chọn làn · Nhặt phô mai trên đường về hang',4);}
 function releaseControls(){keys.clear();touch.clear();lastInput='';}
 function pause(){if(game.state!=='playing')return;releaseControls();phase('paused');showCard();}
 async function finish(){if(finished)return;finished=true;const current=game;setting(BEST_KEY,Math.max(Number(setting(BEST_KEY)||0),game.score));phase('over');showCard();tone('finish');
  if(!onlineRound||owner!==getUser?.()?.id||!api)return;try{const saved=await submitScore(current);if(!disposed&&game===current){const label=card.querySelector('[data-save]');if(label)label.textContent=`Đã lưu online · hạng ${saved.rank??'—'}`;}}
  catch(error){if(!disposed&&game===current){const label=card.querySelector('[data-save]');if(label)label.textContent=`Chưa lưu online: ${error.message}`;}}
 }
 function control(){if(game.state!=='playing')return;const active=name=>Object.entries(keyMap).some(([code,action])=>action===name&&keys.has(code))||[...touch.values()].includes(name);
  const throttle=active('brake')||active('reverse')?-1:active('accelerate')?1:0,steer=(active('right')?1:0)-(active('left')?1:0),drift=active('drift');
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
  if(last&&game.state==='playing'){budgetFrames++;if((now-last)>22)slowFrames++;if(budgetFrames>=120){if(slowFrames>12)art.setQuality('low');budgetFrames=0;slowFrames=0;}}
  const dt=last?Math.min(.1,(now-last)/1000):0;last=now;if(game.state==='playing')animationTime+=dt;
  if(game.state==='playing'){accumulator+=dt;while(accumulator>=RACE_CONFIG.step&&game.state==='playing'){game.step();accumulator-=RACE_CONFIG.step;}
   for(const event of game.events.splice(0)){combatVisuals.event(event,game.position,reduced.matches);if(event.type==='cheese'){const point=trackPosition(event.progress,event.lane);art.burst(point.x,point.z,0xffd35d,reduced.matches?3:10);tone('cheese');if(game.time>tipUntil)notify(`+${event.value} điểm chờ giao · +1 năng lượng`,1);}
    else if(event.type==='drift'){tone('drift');notify(`Drift cấp ${event.tier} · Shift / Nitro để tăng tốc`);}
    else if(event.type==='lap')notify(`Vòng ${Math.min(5,event.lap)}/5 · Đưa chiến lợi phẩm về hang!`);
    else if(event.type==='recover')notify('Đã đưa xe trở lại đường đua');
    else if(event.type==='full'&&game.time>tipUntil)notify('Khoang đầy · Bảo vệ phô mai về hang',1);
    else if(event.type==='itemPickup')notify(`${ITEMS[event.kind].name} · E / chạm ô vật phẩm: ${ITEM_HELP[event.kind]}`,3);
    else if(event.type==='itemUse')notify(`${ITEMS[event.kind].name} đã dùng`,1.5);
    else if(event.type==='bump')notify('Chạm rào/xe · Đã giảm tốc, thả lái để ổn định',1.5);
    else if(event.type==='combatHit'&&event.target==='player')notify('Trúng đòn · Giảm tốc và rơi tối đa 3 phô mai',2);
    else if(event.type==='hazardWarning')notify('Chướng ngại phía trước! Chọn làn trống để né.',1.5);
    else if(event.type==='catWarning')notify('MÈO TỚI! Đổi sang phía khác trong 1,5 giây',3);
    else if(event.type==='catDodge')notify('Né mèo thành công!',1.5);
    else if(event.type==='jump')notify('Đang bay! F / Trick trước khi tiếp đất',1.2);
    else if(['nitro','combatBoost','rocketStart'].includes(event.type)){tone('drift');notify(event.type==='combatBoost'?'Cheese Turbo! −10 năng lượng · Khiên 3 giây':'Tăng tốc!',1.5);}
   }
   if(game.state==='over'&&!finished)resultSave=finish();
   audioSession.update('playing',null,game.level);
  }
  const preview=game.state==='ready';
  const p=game.position;player.group.position.set(p.x,p.y+.15,p.z);const desiredYaw=p.heading,yawDifference=Math.atan2(Math.sin(desiredYaw-player.group.rotation.y),Math.cos(desiredYaw-player.group.rotation.y));player.group.rotation.y=preview?desiredYaw:player.group.rotation.y+yawDifference*(reduced.matches?1:1-Math.exp(-dt*18));player.group.rotation.z=-game.lateralSpeed*.025;
  kartFactory.animate(player,{preview,time:preview?now/1000:animationTime,speed:game.speed,steer:game.input.steer,boost:game.nitroTime>0,hit:game.stun>0,won:game.state==='over'&&game.finishRank<=3,reduced:reduced.matches},dt);opponents.forEach((kart,i)=>kartFactory.animate(kart,{time:animationTime+i,speed:game.ai[i].speed,boost:game.ai[i].nitroTime>0,hit:game.ai[i].stun>0,reduced:reduced.matches},dt));
  art.update(game.state==='playing'?dt:0,p,game.state==='playing'?game.speed:0,game.nitroTime>0,game.input.drift,reduced.matches);
  const shake=combatVisuals.update(game,game.state==='playing'?dt:0,animationTime,reduced.matches);player.group.position.y+=Math.sin(game.jump/.95*Math.PI)*1.4;player.group.rotation.x=game.jump>0&&game.trick&&!reduced.matches?(1-game.jump/.95)*Math.PI*2:0;
  if(game.stun>0&&!reduced.matches)player.group.rotation.y+=Math.sin(animationTime*25)*.2;
  raceHud.update(game);root.querySelector('[data-mouse=cheeseTurbo]').disabled=game.energy<10;root.querySelector('[data-mouse=trick]').disabled=game.jump<=.2;
  root.querySelector('[data-mouse=nitro]').disabled=game.nitro<RACE_CONFIG.nitroUse||game.nitroTime>0;
  if(game.state==='playing'&&game.countdown===0){const lesson=(id,text)=>{if(lessons.has(id))return;lessons.add(id);notify(text,3);};if(game.time>4&&game.progress>TRACK_LENGTH*.16)lesson('drift','Giữ Space / Drift + trái hoặc phải, rồi thả để nạp Nitro');if(game.energy>=10)lesson('turbo','Đủ 10 năng lượng! Q / Cheese Turbo để tăng tốc và có khiên');if(game.rank<previousRank&&game.time>tipUntil)notify(`Vượt xe! Hạng ${game.rank}/6`,1.2);previousRank=game.rank;}tip.hidden=game.state!=='playing'||game.time>tipUntil;
  player.wheels.forEach((wheel,i)=>{if(game.state==='playing')wheel.rotation.x+=Math.abs(game.speed)*dt*1.5;if(i%2===1)wheel.rotation.y=game.input.steer*.25;});
  player.cargo.forEach((piece,index)=>piece.visible=game.cargoWeight>(index*RACE_CONFIG.cargoCapacity/3));
  opponents.forEach((kart,index)=>{kart.group.visible=!preview;const racer=game.ai[index],pos=trackPosition(racer.progress,racer.lane);kart.group.position.set(pos.x,pos.y+.15,pos.z);kart.group.rotation.y=pos.heading;if(game.state==='playing')kart.wheels.forEach(wheel=>wheel.rotation.x+=racer.speed*dt*1.5);});
  cheese.forEach((visual,index)=>{const item=game.cheese[index];visual.group.visible=!preview&&!item.collected&&item.progress>game.progress-2&&item.progress<game.progress+TRACK_LENGTH*.6;if(!visual.group.visible)return;const pos=trackPosition(item.progress,item.lane);visual.group.position.set(pos.x,pos.y+.2+Math.sin(animationTime*3+index)*.08,pos.z);visual.group.rotation.y=animationTime*1.8+index;});
  if(preview)frameMousePortrait(camera,game,room,canvas.clientWidth,canvas.clientHeight,now/1000,reduced.matches);
  else {
   if(!lastRaceFrame)camera.fov=canvas.clientWidth<canvas.clientHeight?65:67;
   raceCamera.update(camera,game,room,canvas.clientWidth,canvas.clientHeight,dt,reduced.matches,kitchen.cameraBlockers);
  }
  lastRaceFrame=!preview;
  occluded=preview?0:occlusion.update(camera,p,trackPosition(game.progress+5,game.lane*.3),room,game.state==='playing'?dt:0);
  lighting?.update(0,art.stats.quality==='low'?0:art.stats.quality==='high'?2:1,now/1000);
  if(debug)debug.textContent=`VFX ${art.stats.quality} · ${art.stats.active}/${art.stats.budget} particles · ${game.projectiles.length} projectiles · ${game.traps.length} traps · ${dt>0?Math.round(1/dt):0} update FPS (click quality)`;
  if(shake){camera.position.x+=Math.sin(now*.08)*shake*.035;camera.position.y+=Math.cos(now*.1)*shake*.025;}
  const hud=[game.rank,game.lap,Math.floor(game.time),round(game.speed*10),game.cargoWeight,round(game.nitro*100),Math.ceil(game.countdown)].join('|');
  gameHud.update({score:game.score,resources:{rank:`${game.rank}/6`,lap:`${game.lap}/${RACE_CONFIG.laps}`,elapsed:`${Math.floor(game.time/60)}:${String(Math.floor(game.time%60)).padStart(2,'0')}`,speed:round(Math.abs(game.speed)*10),cargo:game.picked}},performance.now());
  if(hud!==lastHud){lastHud=hud;nitroMeter.value=game.nitro;
  }
 });
 const lighting=view.beginSpiderEnvironment?.({fog:0xe2ece8,density:.008,hemi:0xf0f5ff,ground:0xb7b8aa,ambient:1.2,sun:0xfff1d8,sunIntensity:3,exposure:1.08,toneMapping:ACESFilmicToneMapping,environment:kitchen.environment,shadowExtent:4.5,origin:[room.x,room.y,0],shadows:false});
 if(['localhost','127.0.0.1'].includes(location.hostname))root.raceDiagnostics=()=>({...lighting?.stats(),...art.stats,occluded});
 reset();
 function dispose(){if(disposed)return;disposed=true;abort.abort();stop();raceHud.dispose();gameHud.dispose();combatVisuals.dispose();occlusion.dispose();kitchen.dispose();kartFactory.dispose();art.dispose();for(const item of Object.values(geo))item.dispose();for(const item of materials.values())item.dispose();void audioContext?.close();sound.detach(audioOwner);host.replaceChildren();}
 const exitSaves=new WeakMap(),scoreRequests=new WeakMap();let exitPaused=false;
 function submitScore(current,endTick){
  const key=endTick===undefined?'complete':JSON.stringify([endTick,current.trace]),cached=scoreRequests.get(current);if(cached?.key===key)return cached.promise;
  if(!getUser?.()?.id)return Promise.resolve();
  if(!onlineRound||owner!==getUser?.()?.id||!api)return Promise.reject(new Error('Chưa thể lưu online cho lượt chơi này.'));
  const roundOwner=owner,payload={id:onlineRound,trace:structuredClone(current.trace),...(endTick===undefined?{}:{endTick})};
  const request=Promise.resolve().then(()=>{if(roundOwner!==getUser?.()?.id)throw new Error('Tài khoản đã thay đổi.');return api('scores','POST',payload);});
  scoreRequests.set(current,{key,promise:request});void request.catch(()=>{if(scoreRequests.get(current)?.promise===request)scoreRequests.delete(current);});return request;
 }
 function getExitState(){return {active:['playing','paused','over'].includes(game.state),guest:!getUser?.()?.id};}
 function exitPause(){exitPaused=game.state==='playing';if(exitPaused)pause();return exitPaused;}
 function resume(){if(!exitPaused)return;exitPaused=false;if(game.state!=='paused')return;phase('playing');overlay.hidden=true;last=0;input.focus();tip.hidden=false;}
 function saveAndExit(){
  const current=game;if(!getExitState().active)return Promise.resolve();
  const endTick=current.state==='over'?undefined:current.tick,key=endTick===undefined?'complete':JSON.stringify([endTick,current.trace]),cached=exitSaves.get(current);if(cached?.key===key)return cached.promise;
  const request=(async()=>{setting(BEST_KEY,Math.max(Number(setting(BEST_KEY)||0),current.score));if(endTick===undefined&&resultSave)await resultSave;await submitScore(current,endTick);})();
  exitSaves.set(current,{key,promise:request});void request.catch(()=>{if(exitSaves.get(current)?.promise===request)exitSaves.delete(current);});return request;
 }
 return Object.assign(dispose,{pause:exitPause,resume,getExitState,saveAndExit});
}
