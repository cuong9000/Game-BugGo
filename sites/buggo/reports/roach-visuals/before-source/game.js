import {skinForestPanel,clearForestPanel} from '../framework/forest-panels.js';
import {createForestResult} from '../framework/forest-game-over.js';
import {BoxGeometry,CircleGeometry,CylinderGeometry,Group,Mesh,MeshBasicMaterial,MeshStandardMaterial,SphereGeometry,Vector3} from '../house/vendor.js';
import {RoachRunner,RUNNER_CONFIG,ROACH_RUNNER_RULES} from './runner-engine.js';
import {RUNNER_AREAS,HAZARD_LABELS,areaAt,nextMilestone} from './runner-config.js';
import {createRunnerArt} from './runner-art.js';
import {ROACH_GAME} from './engine.js';
import {avatar,icon,safe,setting} from '../ui.js';
import {getSiteAudio,SOUND_KEY} from '../audio/audio-manager.js';
import {houseRooms} from '../house/rooms.js';
import {SharedGameHUD,createSharedGameHUD} from '../framework/shared-game-hud.js';

export function mountRoach(host,view,{signal,onReturnHome,onGamePhase,api,getUser}){
 if(!view){host.innerHTML='<p>Game Gián cần WebGL. Hãy bật tăng tốc đồ họa rồi thử lại.</p>';return ()=>{};}
 const abort=new AbortController(),opts={signal:abort.signal};let disposed=false;
 signal.addEventListener('abort',()=>dispose(),{once:true});
 const room=houseRooms.find(item=>item.id==='ninja-cat'),world=new Group();world.position.set(room.x,room.y+.18,0);world.scale.setScalar(.12);
 const geo={sphere:new SphereGeometry(1,16,12),box:new BoxGeometry(1,1,1),disc:new CircleGeometry(1,28),cylinder:new CylinderGeometry(1,1,1,12)};
 const materials=new Map(),mat=color=>{if(!materials.has(color))materials.set(color,new MeshStandardMaterial({color,roughness:.7}));return materials.get(color);};
 const warning=new MeshBasicMaterial({color:0xe75943,transparent:true,opacity:.4,depthWrite:false,side:2});materials.set('warning',warning);
 function shape(parent,type,color,x,y,z,sx=1,sy=sx,sz=sx){const mesh=new Mesh(geo[type],mat(color));mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);parent.add(mesh);return mesh;}
 const art=createRunnerArt({geo,mat,shape});
 const segments=Array.from({length:8},(_,index)=>{const group=new Group();world.add(group);
  const floor=shape(group,'box',0xe3bc8d,0,-.16,0,26,.28,RUNNER_CONFIG.segmentLength);
  const border=shape(group,'box',0xffebbc,0,-.018,0,8,.025,RUNNER_CONFIG.segmentLength);
  group.userData={floor,border,decor:art.scenery(group,index),area:-1};
  for(const x of [-1.18,1.18])shape(group,'box',0xcfa06d,x,-.005,0,.035,.01,RUNNER_CONFIG.segmentLength);
  shape(group,'box',0xd7ae7a,0,-.005,-RUNNER_CONFIG.segmentLength/2,8,.01,.035);
  return group;
 });
 const player=new Group();world.add(player);const body=new Group();player.add(body);
 const abdomen=shape(body,'sphere',0x955536,0,.58,-.48,.55,.46,.7);
 shape(body,'sphere',0xd47736,0,.6,.05,.42,.4,.45);const head=shape(body,'sphere',0xe98942,0,.86,.62,.54,.52,.52);
 const legs=[];for(let i=0;i<6;i++){const x=i%2?.5:-.5,z=-.42+Math.floor(i/2)*.42;
  const leg=shape(body,'cylinder',0x7e402a,x,.3,z,.07,.72,.07);leg.rotation.z=i%2?-.8:.8;legs.push(leg);}
 for(const x of [-.28,.28]){shape(body,'sphere',0xfff9e6,x,1.08,.99,.23,.25,.14);shape(body,'sphere',0x36251e,x,1.1,1.1,.12,.15,.07);
  const feeler=shape(body,'cylinder',0x8c442a,x,1.43,.62,.045,.48,.045);feeler.rotation.z=x>0?-.45:.45;}
 shape(body,'sphere',0x823421,0,.69,1.13,.2,.08,.045);body.rotation.y=Math.PI;
 const hazardPool=Array.from({length:20},()=>{const group=new Group();world.add(group);
  const parts=Object.fromEntries(['box','beam','gap','slipper','broom','water','hand'].map(kind=>[kind,art.hazard(group,kind)]));
  const shadow=new Mesh(geo.disc,warning);shadow.rotation.x=-Math.PI/2;shadow.position.y=.035;group.add(shadow);
  return {group,parts,shadow};
 });
 const foodPool=Array.from({length:32},()=>{const group=new Group();world.add(group);const types=RUNNER_CONFIG.food.map((_,i)=>art.food(group,i));return {group,types};});
 const contact=new Mesh(geo.disc,new MeshBasicMaterial({color:0x483221,transparent:true,opacity:.16,depthWrite:false}));contact.rotation.x=-Math.PI/2;contact.scale.set(.8,1.1,1);world.add(contact);materials.set('contact',contact.material);
 const dashAura=new Mesh(geo.ring,new MeshBasicMaterial({color:0x8bdfeb,transparent:true,opacity:.65,depthWrite:false}));dashAura.rotation.x=-Math.PI/2;dashAura.scale.set(1.7,2.3,1);world.add(dashAura);materials.set('dash-aura',dashAura.material);
 const particles=Array.from({length:20},()=>{const mesh=shape(world,'sphere',0xffd65b,0,0,0,.1);mesh.visible=false;return {mesh,life:0,maxLife:0,size:.1,vx:0,vz:0};});
 host.innerHTML=`<section class="roach-game" aria-label="Gián sinh tồn Endless Runner"><div class="roach-input" tabindex="0" aria-label="Vuốt hoặc dùng phím để đổi làn, nhảy và trượt"></div><div class="roach-hud">${SharedGameHUD({score:0,resources:[{kind:'life',value:RUNNER_CONFIG.life},{kind:'distance',value:0},{kind:'food',value:0}],level:1,actions:'<span class="buggo-hud-level" data-combo hidden></span>'})}</div><p class="roach-tip" role="status"></p><span class="roach-swipe">Vuốt ← → đổi làn · ↑ nhảy · ↓ trượt</span><button class="roach-dash" data-roach="dash" aria-label="Tăng tốc">⚡<small>Dash</small></button><div class="roach-overlay"><div class="roach-card" role="dialog" aria-modal="true" tabindex="-1"></div></div></section>`;
 const root=host.firstElementChild,input=root.querySelector('.roach-input'),overlay=root.querySelector('.roach-overlay'),card=root.querySelector('.roach-card'),tip=root.querySelector('.roach-tip'),dashButton=root.querySelector('.roach-dash');
 dashButton.setAttribute('aria-label','Dash xuyên thùng và chổi');dashButton.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="28" height="28"><path d="M14 2 5 14h6l-1 8 9-12h-6Z" fill="#e5a52b" stroke="#9d641f" stroke-linejoin="round"/></svg><small>Dash</small>';
 const gameHud=createSharedGameHUD(root.querySelector('[data-shared-game-hud]'),{reducedMotion:()=>matchMedia('(prefers-reduced-motion: reduce)').matches});
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 root.querySelector('[data-defender-resource="distance"] .defender-resource-number').setAttribute('data-distance','');
 const sound=getSiteAudio(),audioOwner=new EventTarget(),audioSession=sound.connectGame(audioOwner);
 const resultUI=createForestResult({root,card,overlay,gameKey:'roach',signal:abort.signal,reduced:()=>reducedMotion.matches,onRestart:()=>{reset();void start();},onExit:onReturnHome,onRanking:()=>{resultUI.hide();void ranking();},onExtra:()=>{resultUI.hide();void ranking();},beforeAction:action=>action==='exit'?savePromise:undefined});
 let audioContext,g,seed,owner=null,round=null,savePromise=null,last=0,accumulator=0,lastHud='',rafTime=0,pointerStart=null,impactTime=0,tipUntil=0,lastChrome='',dustAt=0;
 const journey=document.createElement('div');journey.className='roach-journey';root.append(journey);
 function notify(text,duration=3){tip.textContent=text;tipUntil=rafTime+duration;}
 const look=new Vector3(room.x,room.y+.4,-.5);
 function tone(type){if(setting(SOUND_KEY)==='true'||document.hidden)return;try{audioContext??=new AudioContext();if(audioContext.state!=='running')return;
  const oscillator=audioContext.createOscillator(),gain=audioContext.createGain(),now=audioContext.currentTime;
  oscillator.type='triangle';oscillator.frequency.setValueAtTime(type==='hit'?130:type==='perfect'?700:470,now);oscillator.frequency.exponentialRampToValueAtTime(type==='hit'?70:900,now+.12);
  gain.gain.setValueAtTime(.03,now);gain.gain.exponentialRampToValueAtTime(.001,now+.18);oscillator.connect(gain).connect(audioContext.destination);oscillator.start();oscillator.stop(now+.19);
 }catch{}}
 function phase(value){g.state=value;onGamePhase(value==='over'?'ended':value);audioSession.update(value==='ready'?'menu':value,null,g.level);}
 function reset(){seed=crypto.getRandomValues(new Uint32Array(1))[0];g=new RoachRunner(seed);owner=null;round=null;savePromise=null;last=0;accumulator=0;lastHud='';impactTime=0;tipUntil=0;lastChrome='';tip.textContent='';for(const particle of particles){particle.life=0;particle.mesh.visible=false;}gameHud.reset({score:0,life:RUNNER_CONFIG.life,distance:0,food:0});phase('ready');showCard();}
 function showCard(){clearForestPanel(card,overlay);resultUI.hide();overlay.hidden=false;const best=Number(setting('buggo.roach.runner.best')||0);
  if(g.state==='ready')card.innerHTML=`<h1>Gián sinh tồn</h1><p>Thoát hiểm trong nhà bếp. Nhặt thức ăn, vượt mốc ${nextMilestone(Number(setting('buggo.roach.runner.distance')||0))} m!</p><p class="roach-help">← → / A D: đổi làn · ↑ / Space: nhảy · ↓: trượt.<br>Điện thoại: vuốt theo hướng tương ứng.<br>Shift / Dash: xuyên thùng và chổi trong 0,6 giây. Không xuyên dép, nước hoặc khe thấp. Hồi chiêu 4 giây.</p><button class="button button-primary" data-roach="start">${icon('play')} Chơi ngay</button>`;
  if(g.state==='paused')card.innerHTML=`<h2>Tạm dừng</h2><p>${Math.floor(g.distance)}m · ${g.score} điểm</p><button class="button button-primary" data-roach="resume">${icon('play')} Chơi tiếp</button><button class="button button-quiet" data-roach="restart">${icon('replay')} Chơi lại</button>`;
  if(g.state==='over'){resultUI.show({score:g.score,metricText:Math.floor(g.distance)+' MÉT'});const details=document.createElement('div');details.className='roach-result-details';details.innerHTML=`<p>Kỷ lục: <b>${Math.max(best,g.score).toLocaleString('vi-VN')}</b> điểm · <b>${Math.max(Math.floor(g.distance),Number(setting('buggo.roach.runner.distance')||0))}</b> m</p><p>Mốc tiếp theo: <b>${nextMilestone(g.distance)} m</b></p><p>Va chạm cuối: <b>${HAZARD_LABELS[g.lastCollision]??'—'}</b></p>`;card.querySelector('.forest-result-summary').append(details);}
  skinForestPanel(card,overlay,{gameKey:'roach',mode:g.state});card.focus({preventScroll:true});
  if(g.state==='paused'){const exit=document.createElement('button');exit.className='button game-button-3d game-button-3d--secondary';exit.dataset.roach='exit';exit.innerHTML=icon('home')+' Thoát game';card.querySelector('.game-popup-actions').append(exit);}
 }
 async function start(){try{audioContext??=new AudioContext();void audioContext.resume();}catch{}phase('starting');card.innerHTML='<p>Đang chuẩn bị đường chạy…</p>';owner=getUser()?.id??null;
  try{if(owner){const result=await api('rounds','POST',{gameId:ROACH_GAME,rules:ROACH_RUNNER_RULES,seed});round=result.id;seed=result.seed;g=new RoachRunner(seed);}}catch{owner=null;round=null;}
  if(disposed||signal.aborted)return;phase('playing');overlay.hidden=true;input.focus();last=0;notify('Chạy tự động · ← → hoặc vuốt để đổi làn',4);
 }
 function pause(){if(g.state!=='playing')return;phase('paused');showCard();}
 function remember(current){setting('buggo.roach.runner.best',Math.max(Number(setting('buggo.roach.runner.best')||0),current.score));setting('buggo.roach.runner.distance',Math.max(Number(setting('buggo.roach.runner.distance')||0),Math.floor(current.distance)));}
 async function finish(){const current=g;remember(current);phase('over');showCard();
  if(round&&owner===getUser()?.id)try{const saved=await submitScore(current);if(g===current&&!disposed){const el=card.querySelector('[data-save]');if(el)el.textContent=`Đã lưu online · hạng ${saved.rank??'—'}`;}}
  catch(error){if(g===current&&!disposed){const el=card.querySelector('[data-save]');if(el)el.textContent=error.message;}}
 }
 async function ranking(){card.innerHTML='<h2>Bảng xếp hạng Gián sinh tồn</h2><p data-rank>Đang tải…</p><button class="button button-primary" data-roach="result">Quay lại kết quả</button>';
  const target=card.querySelector('[data-rank]');try{const result=await api(`leaderboard?game=${ROACH_GAME}&rules=${ROACH_RUNNER_RULES}&period=all`);
   if(target.isConnected)target.innerHTML=result.entries.length?`<ol class="roach-ranks">${result.entries.map(entry=>`<li><b>${entry.rank}</b>${avatar(entry.name,entry.avatar,entry.avatarUrl)}<span>${safe(entry.name)}</span><strong>${entry.score}</strong></li>`).join('')}</ol>`:'Chưa có điểm online.';
  }catch(error){if(target.isConnected)target.textContent=error.message;}}
 root.addEventListener('click',event=>{switch(event.target.closest('[data-roach]')?.dataset.roach){
  case'start':void start();break;case'resume':phase('playing');overlay.hidden=true;last=0;input.focus();break;
  case'restart':reset();void start();break;case'home':case'exit':onReturnHome();break;case'dash':g.command({kind:'dash'});break;
  case'ranking':void ranking();break;case'result':showCard();break;
 }},opts);
 window.addEventListener('keydown',event=>{if(event.code==='Escape'){pause();return;}if(g.state!=='playing'||event.repeat||event.ctrlKey||event.metaKey)return;
  const kind={KeyA:['lane',-1],ArrowLeft:['lane',-1],KeyD:['lane',1],ArrowRight:['lane',1],KeyW:['jump'],ArrowUp:['jump'],Space:['jump'],KeyS:['slide'],ArrowDown:['slide'],ShiftLeft:['dash'],ShiftRight:['dash']}[event.code];
  if(!kind)return;event.preventDefault();g.command(kind[0]==='lane'?{kind:'lane',direction:kind[1]}:{kind:kind[0]});},opts);
 window.addEventListener('blur',pause,opts);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();},opts);
 input.addEventListener('pointerdown',event=>{if(g.state!=='playing')return;pointerStart={id:event.pointerId,x:event.clientX,y:event.clientY};input.setPointerCapture(event.pointerId);},opts);
 input.addEventListener('pointerup',event=>{if(!pointerStart||pointerStart.id!==event.pointerId)return;
  const dx=event.clientX-pointerStart.x,dy=event.clientY-pointerStart.y;pointerStart=null;
  if(Math.hypot(dx,dy)<32)return;
  if(Math.abs(dx)>Math.abs(dy))g.command({kind:'lane',direction:dx>0?1:-1});
  else g.command({kind:dy<0?'jump':'slide'});},opts);
 input.addEventListener('pointercancel',()=>{pointerStart=null;},opts);
 function burst(impact=false){const duration=impact?.38:.5;for(const particle of particles.filter(item=>!item.life).slice(0,impact?12:8)){
  particle.life=duration;particle.maxLife=duration;particle.size=impact?.2:.1;particle.mesh.material=mat(impact?0xff7048:0xffd65b);particle.mesh.visible=true;particle.mesh.position.set(g.x,.8,4);
  particle.vx=(Math.random()-.5)*(impact?4:2);particle.vz=(Math.random()-.5)*(impact?4:2);}}
 const stop=view.beginMiniGame(world,(now,camera,canvas)=>{
  const dt=last?Math.min(.2,(now-last)/1000):0;last=now;if(g.state==='playing'||g.state==='ready')rafTime+=dt;if(g.state==='playing')impactTime=Math.max(0,impactTime-dt);
  if(g.state==='playing'){
   accumulator+=dt;while(accumulator>=RUNNER_CONFIG.step&&g.state==='playing'){g.step();accumulator-=RUNNER_CONFIG.step;}
   for(const event of g.events.splice(0)){tone(event.type);if(event.type==='food'||event.type==='perfect')burst();
    if(event.type==='hit'){impactTime=.32;if(!reducedMotion.matches)burst(true);}
    if(event.type==='dash')notify('DASH · Xuyên thùng và chổi!',.8);
    if(event.type==='practice')notify('Đang làm quen · Giữ mạng cuối! ↓ / vuốt xuống để qua khe thấp',3);
    if(event.type==='perfect'&&rafTime>=tipUntil)notify(`NÉ ĐẸP! +${event.value}`,1.2);
    if(event.type==='hit')notify(`${HAZARD_LABELS[event.kind]}! Còn ${g.life} mạng · Miễn thương 1,8 giây`);
    if(event.type==='cue')notify(({lane:'Dép phía trước! ← → / vuốt ngang để đổi làn',jump:'Vũng nước! ↑ / Space / vuốt lên để nhảy',slide:'Khe thấp! ↓ / vuốt xuống để trượt',chase:`Cẩn thận! Dép đập làn ${event.lane+1} · Đổi làn để thoát`})[event.kind],3.2);
    if(event.type==='milestone'){notify(`Vượt mốc ${event.value} m! Mục tiêu tiếp: ${nextMilestone(g.distance)} m`,3);burst();}
    if(event.type==='area'&&rafTime>=tipUntil)notify(RUNNER_AREAS[event.value].name,2);
   }
   audioSession.update('playing',null,g.level);
  }
  if(g.state==='over'&&!savePromise)savePromise=finish();
  const mobile=canvas.clientWidth<canvas.clientHeight,t=new Vector3(room.x+g.x*.12*.12,room.y+.25,-.95);look.lerp(t,1-Math.exp(-dt*4));
  const shake=!reducedMotion.matches&&g.state==='playing'?Math.sin(impactTime*65)*impactTime*.018:0;
  camera.fov=(mobile?61:55)+(g.dashTime>0&&!reducedMotion.matches?2:0);camera.position.set(look.x+shake,room.y+(mobile?1.55:1.03),mobile?2.38:1.95);camera.lookAt(look);camera.updateProjectionMatrix();
  const fraction=g.distance%RUNNER_CONFIG.segmentLength;
  segments.forEach((group,index)=>{group.position.z=4+fraction-index*RUNNER_CONFIG.segmentLength-RUNNER_CONFIG.segmentLength/2;const area=areaAt(g.distance+index*RUNNER_CONFIG.segmentLength-fraction);if(group.userData.area!==area){group.userData.area=area;group.userData.floor.material=mat(RUNNER_AREAS[area].floor);group.userData.border.material=mat(RUNNER_AREAS[area].accent);group.userData.decor.forEach((node,i)=>node.visible=i===area);}});
  const impactProgress=impactTime>0?1-impactTime/.32:0,impactPulse=!reducedMotion.matches&&g.state!=='paused'?Math.sin(impactProgress*Math.PI):0,baseScale=1.25+(g.level-1)*.025;
  player.position.set(g.x,g.y+impactPulse*.16,4);player.scale.set(baseScale*(1-impactPulse*.14),baseScale*(1+impactPulse*.12),baseScale*(1-impactPulse*.14));
  contact.position.set(g.x,.015,4);contact.scale.set(.8+g.y*.12,1.1+g.y*.12,1);
  dashAura.visible=g.dashTime>0;dashAura.position.set(g.x,.05,4);root.classList.toggle('roach-hit',impactTime>0);
  if(g.state==='playing'&&!reducedMotion.matches&&rafTime-dustAt>.12){dustAt=rafTime;const dust=particles.find(p=>p.life<=0);if(dust){dust.life=.32;dust.maxLife=.32;dust.size=g.dashTime>0?.1:.06;dust.vx=Math.random()-.5;dust.vz=1.5;dust.mesh.material=mat(g.dashTime>0?0x8bdfeb:0xe3c6a0);dust.mesh.position.set(g.x+(Math.random()-.5)*.8,.08,4.35);dust.mesh.visible=true;}}
  body.scale.y=(g.slideTime>0?.48:1)*(1-impactPulse*.12);body.position.z=-impactPulse*.12;
  body.rotation.z=(RUNNER_CONFIG.lanes[g.targetLane]-g.x)*.08+impactPulse*.16;
  const flashing=g.invulnerable>0&&Math.floor(g.invulnerable*8)%2===0;head.material=mat(flashing?0xffd4a0:RUNNER_CONFIG.colors[g.level-1]);abdomen.material=mat(flashing?0xffc698:g.level>=6?RUNNER_CONFIG.colors[g.level-1]:0x955536);
  legs.forEach((leg,index)=>leg.rotation.x=g.state==='playing'?Math.sin(rafTime*g.speed*2+index)*.42:0);
  hazardPool.forEach(({group,parts,shadow},index)=>{const item=g.obstacles[index];group.visible=!!item;if(!item)return;
   group.position.set(RUNNER_CONFIG.lanes[item.lane],0,4-(item.distance-g.distance));
   for(const [name,mesh] of Object.entries(parts))mesh.visible=name===item.kind;
   shadow.visible=true;shadow.scale.set(.85,item.kind==='beam'?.65:1.05,1);
   parts.hand.position.y=item.kind==='hand'?Math.max(0,Math.min(3,(item.distance-g.distance)/g.speed*.8)):0;
  });
  foodPool.forEach(({group,types},index)=>{const food=g.food[index];group.visible=!!food&&!food.collected;if(!group.visible)return;
   group.position.set(RUNNER_CONFIG.lanes[food.lane],.65+(reducedMotion.matches?0:Math.sin(rafTime*3+index)*.09),4-(food.distance-g.distance));
   group.rotation.y=reducedMotion.matches?0:rafTime*.65;types.forEach((type,i)=>type.visible=i===food.type);});
  for(const particle of particles)if(particle.life>0){particle.life-=dt;particle.mesh.position.x+=particle.vx*dt;
   particle.mesh.position.z+=particle.vz*dt;particle.mesh.position.y+=dt;particle.mesh.scale.setScalar(Math.max(0,particle.life/particle.maxLife)*particle.size);if(particle.life<=0)particle.mesh.visible=false;}
  gameHud.update({score:g.score,resources:{life:g.life,distance:Math.floor(g.distance),food:g.collected},currentLevel:g.level},performance.now());
  const chrome=[Math.floor(g.distance),g.area,g.state].join('|');if(chrome!==lastChrome){lastChrome=chrome;root.dataset.phase=g.state;journey.textContent=`${RUNNER_AREAS[g.area].name} · ${Math.floor(g.distance)} m / ${nextMilestone(g.distance)} m · Kỷ lục ${Number(setting('buggo.roach.runner.best')||0).toLocaleString('vi-VN')}`;}
  tip.hidden=rafTime>tipUntil||g.state!=='playing';
  const hud=[g.life,g.level,g.combo,Math.ceil(g.dashCooldown),g.state].join('|');
  if(hud!==lastHud){lastHud=hud;const combo=root.querySelector('[data-combo]');combo.hidden=g.combo<=1;combo.textContent=`×${g.combo}`;
   dashButton.disabled=g.state!=='playing'||g.dashCooldown>0;dashButton.querySelector('small').textContent=g.dashCooldown>0?Math.ceil(g.dashCooldown)+'s':'Dash';}
 });
 reset();
 function dispose(){if(disposed)return;disposed=true;abort.abort();stop();gameHud.dispose();for(const geometry of Object.values(geo))geometry.dispose();for(const material of materials.values())material.dispose();
  void audioContext?.close();sound.detach(audioOwner);host.replaceChildren();}
 const exitSaves=new WeakMap(),scoreRequests=new WeakMap();let exitPaused=false;
 function submitScore(current,endTick){
  const key=endTick===undefined?'complete':JSON.stringify([endTick,current.trace]),cached=scoreRequests.get(current);if(cached?.key===key)return cached.promise;
  if(!getUser?.()?.id)return Promise.resolve();
  if(!round||owner!==getUser?.()?.id||!api)return Promise.reject(new Error('Chưa thể lưu online cho lượt chơi này.'));
  const roundOwner=owner,payload={id:round,trace:structuredClone(current.trace),...(endTick===undefined?{}:{endTick})};
  const request=Promise.resolve().then(()=>{if(roundOwner!==getUser?.()?.id)throw new Error('Tài khoản đã thay đổi.');return api('scores','POST',payload);});
  scoreRequests.set(current,{key,promise:request});void request.catch(()=>{if(scoreRequests.get(current)?.promise===request)scoreRequests.delete(current);});return request;
 }
 function getExitState(){return {active:['playing','paused','over'].includes(g.state),guest:!getUser?.()?.id};}
 function exitPause(){exitPaused=g.state==='playing';if(exitPaused)pause();return exitPaused;}
 function resume(){if(!exitPaused)return;exitPaused=false;if(g.state!=='paused')return;phase('playing');overlay.hidden=true;last=0;input.focus();}
 function saveAndExit(){
  const current=g;if(!getExitState().active)return Promise.resolve();
  const endTick=current.state==='over'?undefined:current.tick,key=endTick===undefined?'complete':JSON.stringify([endTick,current.trace]),cached=exitSaves.get(current);if(cached?.key===key)return cached.promise;
  const request=(async()=>{remember(current);if(endTick===undefined&&savePromise)await savePromise;await submitScore(current,endTick);})();
  exitSaves.set(current,{key,promise:request});void request.catch(()=>{if(exitSaves.get(current)?.promise===request)exitSaves.delete(current);});return request;
 }
 return Object.assign(dispose,{pause:exitPause,resume,getExitState,saveAndExit});
}
