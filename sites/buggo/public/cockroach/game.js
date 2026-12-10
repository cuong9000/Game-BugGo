import {skinForestPanel,clearForestPanel} from '../framework/forest-panels.js';
import {createForestResult} from '../framework/forest-game-over.js';
import {BoxGeometry,CircleGeometry,CylinderGeometry,Group,Mesh,MeshBasicMaterial,MeshStandardMaterial,SphereGeometry,Vector3} from '../house/vendor.js';
import {RoachRunner,RUNNER_CONFIG,ROACH_RUNNER_RULES} from './runner-engine.js';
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
 const segments=Array.from({length:8},(_,index)=>{const group=new Group();world.add(group);
  const colors=[0xf3d3a5,0xeac595,0xe9c49a,0xd9bb97,0xf1cf9d];
  shape(group,'box',colors[index%colors.length],0,-.16,0,8,.28,RUNNER_CONFIG.segmentLength);
  for(const x of [-1.18,1.18])shape(group,'box',0xcfa06d,x,-.005,0,.035,.01,RUNNER_CONFIG.segmentLength);
  shape(group,'box',0xd7ae7a,0,-.005,-RUNNER_CONFIG.segmentLength/2,8,.01,.035);
  if(index%2===1){shape(group,'box',0xb67f4c,-5,2,-2,.5,4,.5);shape(group,'box',0xb67f4c,5,2,-2,.5,4,.5);}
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
  const box=shape(group,'box',0xb47d53,0,.55,0,1.8,1.1,1.4);
  const beam=shape(group,'box',0xb58f6d,0,1.55,0,2.1,.36,.75);
  const slipper=shape(group,'box',0x835040,0,2,0,1.8,.42,2.3);
  const gap=shape(group,'box',0x4e3940,0,.02,0,2.1,.03,1.55);
  const broom=shape(group,'cylinder',0xbc845a,0,.4,0,.13,2.1,.13);broom.rotation.z=Math.PI/2;
  const water=shape(group,'disc',0x70a9c7,0,.02,0,1.05,.6,1);water.rotation.x=-Math.PI/2;
  const shadow=new Mesh(geo.disc,warning);shadow.rotation.x=-Math.PI/2;shadow.position.y=.035;group.add(shadow);
  return {group,parts:{box,beam,slipper,gap,broom,water},shadow};
 });
 const foodPool=Array.from({length:28},()=>{const group=new Group();world.add(group);const orb=shape(group,'sphere',0xffdd75,0,.65,0,.33);return {group,orb};});
 const particles=Array.from({length:20},()=>{const mesh=shape(world,'sphere',0xffd65b,0,0,0,.1);mesh.visible=false;return {mesh,life:0,maxLife:0,size:.1,vx:0,vz:0};});
 host.innerHTML=`<section class="roach-game" aria-label="Gián sinh tồn Endless Runner"><div class="roach-input" tabindex="0" aria-label="Vuốt hoặc dùng phím để đổi làn, nhảy và trượt"></div><div class="roach-hud">${SharedGameHUD({score:0,resources:[{kind:'life',value:RUNNER_CONFIG.life},{kind:'distance',value:0},{kind:'food',value:0}],level:1,actions:'<span class="buggo-hud-level" data-combo hidden></span>'})}</div><p class="roach-tip" role="status"></p><span class="roach-swipe">Vuốt ← → đổi làn · ↑ nhảy · ↓ trượt</span><button class="roach-dash" data-roach="dash" aria-label="Tăng tốc">⚡<small>Dash</small></button><div class="roach-overlay"><div class="roach-card" role="dialog" aria-modal="true" tabindex="-1"></div></div></section>`;
 const root=host.firstElementChild,input=root.querySelector('.roach-input'),overlay=root.querySelector('.roach-overlay'),card=root.querySelector('.roach-card'),tip=root.querySelector('.roach-tip'),dashButton=root.querySelector('.roach-dash');
 const gameHud=createSharedGameHUD(root.querySelector('[data-shared-game-hud]'),{reducedMotion:()=>matchMedia('(prefers-reduced-motion: reduce)').matches});
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 root.querySelector('[data-defender-resource="distance"] .defender-resource-number').setAttribute('data-distance','');
 const sound=getSiteAudio(),audioOwner=new EventTarget(),audioSession=sound.connectGame(audioOwner);
 const resultUI=createForestResult({root,card,overlay,gameKey:'roach',signal:abort.signal,reduced:()=>reducedMotion.matches,onRestart:()=>{reset();void start();},onExit:onReturnHome,onRanking:()=>{resultUI.hide();void ranking();},onExtra:()=>{resultUI.hide();void ranking();},beforeAction:action=>action==='exit'?savePromise:undefined});
 let audioContext,g,seed,owner=null,round=null,savePromise=null,last=0,accumulator=0,lastHud='',rafTime=0,pointerStart=null,impactTime=0;
 const look=new Vector3(room.x,room.y+.4,-.5);
 function tone(type){if(setting(SOUND_KEY)==='true'||document.hidden)return;try{audioContext??=new AudioContext();if(audioContext.state!=='running')return;
  const oscillator=audioContext.createOscillator(),gain=audioContext.createGain(),now=audioContext.currentTime;
  oscillator.type='triangle';oscillator.frequency.setValueAtTime(type==='hit'?130:type==='perfect'?700:470,now);oscillator.frequency.exponentialRampToValueAtTime(type==='hit'?70:900,now+.12);
  gain.gain.setValueAtTime(.03,now);gain.gain.exponentialRampToValueAtTime(.001,now+.18);oscillator.connect(gain).connect(audioContext.destination);oscillator.start();oscillator.stop(now+.19);
 }catch{}}
 function phase(value){g.state=value;onGamePhase(value==='over'?'ended':value);audioSession.update(value==='ready'?'menu':value,null,g.level);}
 function reset(){seed=crypto.getRandomValues(new Uint32Array(1))[0];g=new RoachRunner(seed);owner=null;round=null;savePromise=null;last=0;accumulator=0;lastHud='';impactTime=0;for(const particle of particles){particle.life=0;particle.mesh.visible=false;}gameHud.reset({score:0,life:RUNNER_CONFIG.life,distance:0,food:0});phase('ready');showCard();}
 function showCard(){clearForestPanel(card,overlay);resultUI.hide();overlay.hidden=false;const best=Number(setting('buggo.roach.runner.best')||0);
  if(g.state==='ready')card.innerHTML=`<p class="roach-kicker">BUGGO HOUSE · GIÁN SINH TỒN V2</p><img src="/assets/rooms/ninja-cat.webp" alt="Gián BugGO"><h1>Gián sinh tồn</h1><p>Chạy không ngừng qua nhà bếp! Thu thập thức ăn, né dép và sống sót để lập kỷ lục.</p><p class="roach-help">A/D hoặc ←/→ đổi làn · W/↑/Space nhảy · S/↓ trượt · Shift Dash.<br>Trên điện thoại, vuốt theo hướng tương ứng.</p><button class="button button-primary" data-roach="start">${icon('play')} Chơi ngay</button>`;
  if(g.state==='paused')card.innerHTML=`<h2>Tạm dừng</h2><p>${Math.floor(g.distance)}m · ${g.score} điểm</p><button class="button button-primary" data-roach="resume">${icon('play')} Chơi tiếp</button><button class="button button-quiet" data-roach="restart">${icon('replay')} Chơi lại</button>`;
  if(g.state==='over')resultUI.show({score:g.score,metricText:Math.floor(g.distance)+' MÉT',extra:{text:'XẾP HẠNG',icon:'trophy'}});
  skinForestPanel(card,overlay,{gameKey:'roach',mode:g.state});card.focus({preventScroll:true});
 }
 async function start(){try{audioContext??=new AudioContext();void audioContext.resume();}catch{}phase('starting');card.innerHTML='<p>Đang chuẩn bị đường chạy…</p>';owner=getUser()?.id??null;
  try{if(owner){const result=await api('rounds','POST',{gameId:ROACH_GAME,rules:ROACH_RUNNER_RULES,seed});round=result.id;seed=result.seed;g=new RoachRunner(seed);}}catch{owner=null;round=null;}
  if(disposed||signal.aborted)return;phase('playing');overlay.hidden=true;input.focus();last=0;tip.textContent='Chạy tự động · Quan sát vật cản phía trước!';
 }
 function pause(){if(g.state!=='playing')return;phase('paused');showCard();}
 async function finish(){const current=g;setting('buggo.roach.runner.best',Math.max(Number(setting('buggo.roach.runner.best')||0),g.score));phase('over');showCard();
  if(round&&owner===getUser()?.id)try{const saved=await submitScore(current);if(g===current&&!disposed){const el=card.querySelector('[data-save]');if(el)el.textContent=`Đã lưu online · hạng ${saved.rank??'—'}`;}}
  catch(error){if(g===current&&!disposed){const el=card.querySelector('[data-save]');if(el)el.textContent=error.message;}}
 }
 async function ranking(){card.innerHTML='<h2>Bảng xếp hạng Gián V2</h2><p data-rank>Đang tải…</p><button class="button button-primary" data-roach="result">Quay lại kết quả</button>';
  const target=card.querySelector('[data-rank]');try{const result=await api(`leaderboard?game=${ROACH_GAME}&rules=${ROACH_RUNNER_RULES}&period=all`);
   if(target.isConnected)target.innerHTML=result.entries.length?`<ol class="roach-ranks">${result.entries.map(entry=>`<li><b>${entry.rank}</b>${avatar(entry.name,entry.avatar,entry.avatarUrl)}<span>${safe(entry.name)}</span><strong>${entry.score}</strong></li>`).join('')}</ol>`:'Chưa có điểm V2 online.';
  }catch(error){if(target.isConnected)target.textContent=error.message;}}
 root.addEventListener('click',event=>{switch(event.target.closest('[data-roach]')?.dataset.roach){
  case'start':void start();break;case'resume':phase('playing');overlay.hidden=true;last=0;input.focus();break;
  case'restart':reset();void start();break;case'home':onReturnHome();break;case'dash':g.command({kind:'dash'});break;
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
  const dt=last?Math.min(.2,(now-last)/1000):0;last=now;rafTime+=dt;impactTime=Math.max(0,impactTime-dt);
  if(g.state==='playing'){
   accumulator+=dt;while(accumulator>=RUNNER_CONFIG.step&&g.state==='playing'){g.step();accumulator-=RUNNER_CONFIG.step;}
   for(const event of g.events.splice(0)){tone(event.type);if(event.type==='food'||event.type==='perfect')burst();
    if(event.type==='hit'){impactTime=.32;if(!reducedMotion.matches)burst(true);}
    if(event.type==='food')tip.textContent=`+${event.value} điểm · ${g.collected} thức ăn`;
    if(event.type==='perfect')tip.textContent=`PERFECT DODGE · +${event.value}`;
    if(event.type==='hit')tip.textContent=`Va chạm! Còn ${g.life} mạng`;
    if(event.type==='level')tip.textContent=`Tiến hóa lên Lv.${g.level}!`;
   }
   audioSession.update('playing',null,g.level);
   if(g.state==='over'&&!savePromise)savePromise=finish();
  }
  const t=new Vector3(room.x+g.x*.12*.25,room.y+.32,(4-5)*.12);look.lerp(t,1-Math.exp(-dt*4));
  camera.fov=47+(g.dashTime>0?3:0);camera.position.set(look.x,room.y+1.55,1.58);camera.lookAt(look);camera.updateProjectionMatrix();
  const fraction=g.distance%RUNNER_CONFIG.segmentLength;
  segments.forEach((group,index)=>{group.position.z=4+fraction-index*RUNNER_CONFIG.segmentLength-RUNNER_CONFIG.segmentLength/2;});
  const impactProgress=impactTime>0?1-impactTime/.32:0,impactPulse=!reducedMotion.matches&&g.state!=='paused'?Math.sin(impactProgress*Math.PI):0,baseScale=1.25+(g.level-1)*.025;
  player.position.set(g.x,g.y+impactPulse*.16,4);player.scale.set(baseScale*(1-impactPulse*.14),baseScale*(1+impactPulse*.12),baseScale*(1-impactPulse*.14));
  body.scale.y=(g.slideTime>0?.48:1)*(1-impactPulse*.12);body.position.z=-impactPulse*.12;
  body.rotation.z=(RUNNER_CONFIG.lanes[g.targetLane]-g.x)*.08+impactPulse*.16;
  const flashing=impactTime>0&&g.state!=='paused';head.material=mat(flashing?0xff7048:RUNNER_CONFIG.colors[g.level-1]);abdomen.material=mat(flashing?0x9f3f32:g.level>=6?RUNNER_CONFIG.colors[g.level-1]:0x955536);
  legs.forEach((leg,index)=>leg.rotation.x=g.state==='playing'?Math.sin(rafTime*g.speed*2+index)*.42:0);
  hazardPool.forEach(({group,parts,shadow},index)=>{const item=g.obstacles[index];group.visible=!!item;if(!item)return;
   group.position.set(RUNNER_CONFIG.lanes[item.lane],0,4-(item.distance-g.distance));
   for(const [name,mesh] of Object.entries(parts))mesh.visible=name===item.kind;
   shadow.visible=item.kind==='slipper'&&item.distance-g.distance<g.speed*1.4;
   parts.slipper.position.y=item.kind==='slipper'?item.distance-g.distance<1?1.2:2.6:2;
  });
  foodPool.forEach(({group,orb},index)=>{const food=g.food[index];group.visible=!!food&&!food.collected;if(!group.visible)return;
   group.position.set(RUNNER_CONFIG.lanes[food.lane],0,4-(food.distance-g.distance));
   orb.material=mat(RUNNER_CONFIG.food[food.type][2]);orb.position.y=.66+Math.sin(rafTime*5+index)*.1;
   orb.scale.setScalar(food.type>=7?.5:.28+food.type*.025);});
  for(const particle of particles)if(particle.life>0){particle.life-=dt;particle.mesh.position.x+=particle.vx*dt;
   particle.mesh.position.z+=particle.vz*dt;particle.mesh.position.y+=dt;particle.mesh.scale.setScalar(Math.max(0,particle.life/particle.maxLife)*particle.size);if(particle.life<=0)particle.mesh.visible=false;}
  gameHud.update({score:g.score,resources:{life:g.life,distance:Math.floor(g.distance),food:g.collected},currentLevel:g.level},performance.now());
  const hud=[g.life,g.level,g.combo,Math.ceil(g.dashCooldown)].join('|');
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
  const request=(async()=>{setting('buggo.roach.runner.best',Math.max(Number(setting('buggo.roach.runner.best')||0),current.score));if(endTick===undefined&&savePromise)await savePromise;await submitScore(current,endTick);})();
  exitSaves.set(current,{key,promise:request});void request.catch(()=>{if(exitSaves.get(current)?.promise===request)exitSaves.delete(current);});return request;
 }
 return Object.assign(dispose,{pause:exitPause,resume,getExitState,saveAndExit});
}
