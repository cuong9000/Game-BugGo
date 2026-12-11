import {skinForestPanel,clearForestPanel} from '../framework/forest-panels.js';
import {createForestResult} from '../framework/forest-game-over.js';
import {BoxGeometry,CircleGeometry,CylinderGeometry,Group,Mesh,MeshBasicMaterial,MeshStandardMaterial,SphereGeometry,Vector3,Color,HemisphereLight} from '../house/vendor.js';
import {RoachRunner,RUNNER_CONFIG,ROACH_RUNNER_RULES} from './runner-engine.js';
import {nextMilestone} from './runner-config.js';
import {createRunnerArt} from './runner-art.js';
import {createTrackPool,VISUAL_ZONES,VISUAL_HAZARD_LABELS as HAZARD_LABELS,visualZoneAt,VisualQuality} from './runner-world.js';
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
 const geo={sphere:new SphereGeometry(1,12,8),box:new BoxGeometry(1,1,1),disc:new CircleGeometry(1,24),cylinder:new CylinderGeometry(1,1,1,10)};
 const materials=new Map(),mat=color=>{if(!materials.has(color))materials.set(color,new MeshStandardMaterial({color,roughness:.7}));return materials.get(color);};
 const warning=new MeshBasicMaterial({color:0xe75943,transparent:true,opacity:.4,depthWrite:false,side:2});materials.set('warning',warning);
 function shape(parent,type,color,x,y,z,sx=1,sy=sx,sz=sx){const mesh=new Mesh(geo[type],mat(color));mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);parent.add(mesh);return mesh;}
 const art=createRunnerArt({geo,mat,shape});
 const palette=VISUAL_ZONES.map(v=>({floor:new Color(v.floor),road:new Color(v.road),light:new Color(v.light)}));
 const track=createTrackPool({world,makeSegment(index){const group=new Group();
  const floor=shape(group,'box',0xd4a87d,0,-.16,0,26,.28,RUNNER_CONFIG.segmentLength);
  const border=shape(group,'box',0xe7c69c,0,-.018,0,8,.025,RUNNER_CONFIG.segmentLength);
  floor.material=floor.material.clone();border.material=border.material.clone();materials.set('floor'+index,floor.material);materials.set('road'+index,border.material);
  group.userData={floor,border,decor:art.scenery(group,index),area:-1};
  const markings=new Group();for(const x of [-1.18,1.18])shape(markings,'box',0xcfa06d,x,-.005,0,.035,.01,RUNNER_CONFIG.segmentLength);
  for(const z of [-4,0,4])shape(markings,'box',0xbd956d,0,-.005,z,8,.008,.022);group.add(art.batch(markings,'markings'));
  return group;
 },configureSegment(group,logical,area){const data=group.userData,center=Math.max(0,(logical+.5)*12),blend=Math.min(1,(center%250)/24),previous=area===0&&center<250?0:(area+3)%4;
  data.area=area;data.floor.material.color.copy(palette[previous].floor).lerp(palette[area].floor,blend);data.border.material.color.copy(palette[previous].road).lerp(palette[area].road,blend);data.decor.forEach((node,i)=>node.visible=i===area);
 }});const segments=track.segments;track.update(0);
 const {player,body,abdomen,head,legs,feelers}=art.character(world);
 const quality=new VisualQuality({low:setting('buggo.roach.graphics')==='low'||matchMedia('(pointer: coarse)').matches||(navigator.deviceMemory??8)<=4||navigator.hardwareConcurrency<=4});
 const environment=view.beginSpiderEnvironment?.({fog:0xe4dec8,density:.026,hemi:0xfff3da,ground:0xb8a390,ambient:1.35,sun:0xffe7bf,sunIntensity:1.9,shadows:false,shadowExtent:10,origin:[room.x,room.y+.18,0]});
 const roomLight=new HemisphereLight(0xffe3bc,0xb6a58d,.28);world.add(roomLight);
 for(const color of [...RUNNER_CONFIG.colors,0xffd4a0,0xffc698,0xff7048,0xffd65b,0xe3c6a0,0x8bdfeb])mat(color);
 const hazardPool=Array.from({length:20},()=>{const group=new Group();world.add(group);
  const parts=Object.fromEntries(['box','beam','gap','slipper','broom','water','hand'].map(kind=>[kind,art.hazard(group,kind)]));
  const shadow=new Mesh(geo.disc,warning);shadow.rotation.x=-Math.PI/2;shadow.position.y=.035;group.add(shadow);
  return {group,parts,shadow};
 });
 const foodPool=Array.from({length:32},()=>{const group=new Group();world.add(group);const types=RUNNER_CONFIG.food.map((_,i)=>art.food(group,i));return {group,types};});
 const contact=new Mesh(geo.disc,new MeshBasicMaterial({color:0x483221,transparent:true,opacity:.16,depthWrite:false}));contact.rotation.x=-Math.PI/2;contact.scale.set(.8,1.1,1);world.add(contact);materials.set('contact',contact.material);
 const dashAura=new Mesh(geo.ring,new MeshBasicMaterial({color:0x8bdfeb,transparent:true,opacity:.65,depthWrite:false}));dashAura.rotation.x=-Math.PI/2;dashAura.scale.set(1.7,2.3,1);world.add(dashAura);materials.set('dash-aura',dashAura.material);
 const particles=Array.from({length:32},()=>{const mesh=shape(world,'box',0xffd65b,0,0,0,.1);mesh.visible=false;return {mesh,life:0,maxLife:0,size:.1,vx:0,vy:1,vz:0};});
 // Prime every shared instance buffer/material once below the opaque floor.
 // No gameplay state, camera or visible object is moved for this pass.
 const warmAssets=art.warmup(world);let assetsPrimed=false;
 host.innerHTML=`<section class="roach-game" aria-label="Gián sinh tồn Endless Runner"><div class="roach-input" tabindex="0" aria-label="Vuốt hoặc dùng phím để đổi làn, nhảy và trượt"></div><div class="roach-hud">${SharedGameHUD({score:0,resources:[{kind:'life',value:RUNNER_CONFIG.life},{kind:'distance',value:0},{kind:'food',value:0}],level:1,actions:'<span class="buggo-hud-level" data-combo hidden></span>'})}</div><p class="roach-tip" role="status"></p><span class="roach-swipe">Vuốt ← → đổi làn · ↑ nhảy · ↓ trượt</span><button class="roach-dash" data-roach="dash" aria-label="Tăng tốc">⚡<small>Dash</small></button><div class="roach-overlay"><div class="roach-card" role="dialog" aria-modal="true" tabindex="-1"></div></div></section>`;
 const root=host.firstElementChild,input=root.querySelector('.roach-input'),overlay=root.querySelector('.roach-overlay'),card=root.querySelector('.roach-card'),tip=root.querySelector('.roach-tip'),dashButton=root.querySelector('.roach-dash');
 root.dataset.visualQuality=String(quality.tier);
 dashButton.setAttribute('aria-label','Dash xuyên hộp và bình xịt');dashButton.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="28" height="28"><path d="M14 2 5 14h6l-1 8 9-12h-6Z" fill="#e5a52b" stroke="#9d641f" stroke-linejoin="round"/></svg><small>Dash</small>';
 const gameHud=createSharedGameHUD(root.querySelector('[data-shared-game-hud]'),{reducedMotion:()=>matchMedia('(prefers-reduced-motion: reduce)').matches});
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 root.querySelector('[data-defender-resource="distance"] .defender-resource-number').setAttribute('data-distance','');
 const sound=getSiteAudio(),audioOwner=new EventTarget(),audioSession=sound.connectGame(audioOwner);
 const resultUI=createForestResult({root,card,overlay,gameKey:'roach',signal:abort.signal,reduced:()=>reducedMotion.matches,onRestart:()=>{reset();void start();},onExit:onReturnHome,onRanking:()=>{resultUI.hide();void ranking();},onExtra:()=>{resultUI.hide();void ranking();},beforeAction:action=>action==='exit'?savePromise:undefined});
 let audioContext,g,seed,owner=null,round=null,savePromise=null,last=0,accumulator=0,lastHud='',rafTime=0,pointerStart=null,impactTime=0,tipUntil=0,lastChrome='',dustAt=0,endTime=0,lastProjection='',hudAt=0,lastHintId=0;
 const cameraTarget=new Vector3(),lightTarget=new Color();let bestScore=Number(setting('buggo.roach.runner.best')||0);
 const journey=document.createElement('div');journey.className='roach-journey';root.append(journey);
 function notify(text,duration=3){tip.textContent=text;tipUntil=rafTime+duration;}
 const look=new Vector3(room.x,room.y+.4,-.5);
 function tone(type){if(setting(SOUND_KEY)==='true'||document.hidden)return;try{audioContext??=new AudioContext();if(audioContext.state!=='running')return;
  const oscillator=audioContext.createOscillator(),gain=audioContext.createGain(),now=audioContext.currentTime;
  oscillator.type='triangle';oscillator.frequency.setValueAtTime(type==='hit'?130:type==='perfect'?700:470,now);oscillator.frequency.exponentialRampToValueAtTime(type==='hit'?70:900,now+.12);
  gain.gain.setValueAtTime(.03,now);gain.gain.exponentialRampToValueAtTime(.001,now+.18);oscillator.connect(gain).connect(audioContext.destination);oscillator.start();oscillator.stop(now+.19);
 }catch{}}
 function phase(value){g.state=value;onGamePhase(value==='over'?'ended':value);audioSession.update(value==='ready'?'menu':value,null,g.level);}
 function reset(){seed=crypto.getRandomValues(new Uint32Array(1))[0];g=new RoachRunner(seed);owner=null;round=null;savePromise=null;last=0;accumulator=0;lastHud='';impactTime=0;endTime=0;lastHintId=0;tipUntil=0;lastChrome='';tip.textContent='';for(const particle of particles){particle.life=0;particle.mesh.visible=false;}gameHud.reset({score:0,life:RUNNER_CONFIG.life,distance:0,food:0});phase('ready');showCard();}
 function showCard(){clearForestPanel(card,overlay);resultUI.hide();overlay.hidden=false;const best=Number(setting('buggo.roach.runner.best')||0);
  if(g.state==='ready')card.innerHTML=`<h1>Gián sinh tồn</h1><p>Thoát hiểm trong ngôi nhà BugGO. Nhặt thức ăn, vượt mốc ${nextMilestone(Number(setting('buggo.roach.runner.distance')||0))} m!</p><p class="roach-help">← → / A D: đổi làn · ↑ / Space: nhảy · ↓: trượt.<br>Điện thoại: vuốt theo hướng tương ứng.<br>Shift / Dash: xuyên hộp và bình xịt trong 0,6 giây. Không xuyên dép, nước hoặc vợt ngang. Hồi chiêu 4 giây.</p><button class="button button-primary" data-roach="start">${icon('play')} Chơi ngay</button>`;
  if(g.state==='paused')card.innerHTML=`<h2>Tạm dừng</h2><p>${Math.floor(g.distance)}m · ${g.score} điểm</p><button class="button button-primary" data-roach="resume">${icon('play')} Chơi tiếp</button><button class="button button-quiet" data-roach="restart">${icon('replay')} Chơi lại</button>`;
  if(g.state==='over'){resultUI.show({score:g.score,metricText:Math.floor(g.distance)+' MÉT'});const details=document.createElement('div');details.className='roach-result-details';details.innerHTML=`<p>Kỷ lục: <b>${Math.max(best,g.score).toLocaleString('vi-VN')}</b> điểm · <b>${Math.max(Math.floor(g.distance),Number(setting('buggo.roach.runner.distance')||0))}</b> m</p><p>Mốc tiếp theo: <b>${nextMilestone(g.distance)} m</b></p><p>Va chạm cuối: <b>${HAZARD_LABELS[g.lastCollision]??'—'}</b></p>`;card.querySelector('.forest-result-summary').append(details);}
  skinForestPanel(card,overlay,{gameKey:'roach',mode:g.state});card.focus({preventScroll:true});
 }
 async function start(){try{audioContext??=new AudioContext();void audioContext.resume();}catch{}phase('starting');card.innerHTML='<p>Đang chuẩn bị đường chạy…</p>';owner=getUser()?.id??null;
  try{if(owner){const result=await api('rounds','POST',{gameId:ROACH_GAME,rules:ROACH_RUNNER_RULES,seed});round=result.id;seed=result.seed;g=new RoachRunner(seed);}}catch{owner=null;round=null;}
  if(disposed||signal.aborted)return;phase('playing');overlay.hidden=true;input.focus();last=0;notify('Chạy tự động · ← → hoặc vuốt để đổi làn',4);
 }
 function pause(){if(g.state!=='playing')return;phase('paused');showCard();}
 function remember(current){bestScore=Math.max(Number(setting('buggo.roach.runner.best')||0),current.score);setting('buggo.roach.runner.best',bestScore);setting('buggo.roach.runner.distance',Math.max(Number(setting('buggo.roach.runner.distance')||0),Math.floor(current.distance)));}
 async function finish(){const current=g;remember(current);phase('over');endTime=.7;if(!reducedMotion.matches)burst(true);showCard();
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
 function burst(impact=false){const duration=impact?.38:.5;let emitted=0;for(let i=0;i<quality.particles&&emitted<(impact?12:8);i++){const particle=particles[i];if(particle.life>0)continue;emitted++;
  particle.life=duration;particle.maxLife=duration;particle.size=impact?.2:.1;particle.mesh.material=mat(impact?0xff7048:0xffd65b);particle.mesh.visible=true;particle.mesh.position.set(g.x,.8,4);
  particle.streak=false;particle.vx=(Math.random()-.5)*(impact?4:2);particle.vy=impact?1.5:1;particle.vz=(Math.random()-.5)*(impact?4:2);}}
 const stop=view.beginMiniGame(world,(now,camera,canvas)=>{
  const dt=last?Math.min(.2,(now-last)/1000):0;last=now;if(g.state==='playing'||g.state==='ready')rafTime+=dt;if(g.state==='playing')impactTime=Math.max(0,impactTime-dt);
  warmAssets.visible=!assetsPrimed;assetsPrimed=true;
  if(quality.update(dt,g.state==='playing'))root.dataset.visualQuality=String(quality.tier);environment?.update(0,quality.tier,now/1000);
  if(g.state==='playing'){
   accumulator+=dt;while(accumulator>=RUNNER_CONFIG.step&&g.state==='playing'){g.step();accumulator-=RUNNER_CONFIG.step;}
   for(const event of g.events.splice(0)){tone(event.type);if(event.type==='food'||event.type==='perfect')burst();
    if(event.type==='hit'){impactTime=.32;if(!reducedMotion.matches)burst(true);}
    if(event.type==='dash')notify('DASH · Xuyên hộp và bình xịt!',.8);
    if(event.type==='practice')notify('Đang làm quen · Giữ mạng cuối! ↓ / vuốt xuống để qua khe thấp',3);
    if(event.type==='perfect'&&rafTime>=tipUntil)notify(`NÉ ĐẸP! +${event.value}`,1.2);
    if(event.type==='hit')notify(`${HAZARD_LABELS[event.kind]}! Còn ${g.life} mạng · Miễn thương 1,8 giây`);
    if(event.type==='cue')notify(({lane:'Dép phía trước! ← → / vuốt ngang để đổi làn',jump:'Vũng nước! ↑ / Space / vuốt lên để nhảy',slide:'Vợt ngang! ↓ / vuốt xuống để trượt',chase:`Cẩn thận! Dép đập làn ${event.lane+1} · Đổi làn để thoát`})[event.kind],3.2);
    if(event.type==='milestone'){notify(`Vượt mốc ${event.value} m! Mục tiêu tiếp: ${nextMilestone(g.distance)} m`,3);burst();}
    if(event.type==='area'&&rafTime>=tipUntil)notify(RUNNER_AREAS[event.value].name,2);
   }
   audioSession.update('playing',null,g.level);
  }
  if(g.state==='over'&&!savePromise)savePromise=finish();
  const mobile=canvas.clientWidth<canvas.clientHeight;cameraTarget.set(room.x+g.x*.12*.18,room.y+.25,-.88);look.lerp(cameraTarget,1-Math.exp(-dt*5));
  const shake=!reducedMotion.matches&&g.state==='playing'?Math.sin(impactTime*65)*impactTime*.018:0;
  const fov=(mobile?59:55)+(g.dashTime>0&&!reducedMotion.matches?2:0);camera.fov+=(fov-camera.fov)*(1-Math.exp(-dt*10));camera.position.set(look.x+shake,room.y+(mobile?1.42:1.03),mobile?2.3:1.95);camera.lookAt(look);const projection=camera.fov+'|'+camera.aspect;if(projection!==lastProjection){lastProjection=projection;camera.updateProjectionMatrix();}
  track.update(g.distance);
  lightTarget.copy(palette[visualZoneAt(g.distance)].light);roomLight.color.lerp(lightTarget,1-Math.exp(-dt*.65));
  const impactProgress=impactTime>0?1-impactTime/.32:0,impactPulse=!reducedMotion.matches&&g.state!=='paused'?Math.sin(impactProgress*Math.PI):0,baseScale=1.25+(g.level-1)*.025;
  player.position.set(g.x,g.y+impactPulse*.16,4);player.scale.set(baseScale*(1-impactPulse*.14),baseScale*(1+impactPulse*.12),baseScale*(1-impactPulse*.14));
  contact.position.set(g.x,.015,4);contact.scale.set(.8+g.y*.12,1.1+g.y*.12,1);
  dashAura.visible=g.dashTime>0;dashAura.position.set(g.x,.05,4);root.classList.toggle('roach-hit',impactTime>0);
  if(g.state==='playing'&&!reducedMotion.matches&&rafTime-dustAt>.12){dustAt=rafTime;let dust;for(let i=0;i<quality.particles;i++)if(particles[i].life<=0){dust=particles[i];break;}if(dust){dust.life=.32;dust.maxLife=.32;dust.size=g.dashTime>0?.1:.06;dust.streak=g.dashTime>0;dust.vy=.4;dust.vx=Math.random()-.5;dust.vz=dust.streak?4:1.5;dust.mesh.material=mat(g.dashTime>0?0x8bdfeb:0xe3c6a0);dust.mesh.position.set(g.x+(Math.random()-.5)*.8,.08,4.35);dust.mesh.visible=true;}}
  body.scale.y=(g.slideTime>0?.48:1)*(1-impactPulse*.12);body.position.z=-impactPulse*.12;
  body.rotation.z=(RUNNER_CONFIG.lanes[g.targetLane]-g.x)*.08+impactPulse*.16;
  if(g.state==='over')endTime=Math.max(0,endTime-dt);const defeat=reducedMotion.matches?1:1-endTime/.7;body.rotation.x=g.state==='over'?-.2*defeat:(g.slideTime>0?.12:g.jumpTime>0?-.08:0);body.position.y=g.state==='playing'&&!reducedMotion.matches?Math.sin(rafTime*12)*.025:0;
  feelers.forEach((pivot,i)=>{pivot.rotation.z=reducedMotion.matches?0:Math.sin(rafTime*5+i)*.12;pivot.rotation.x=g.state==='over'?-.35*defeat:Math.sin(rafTime*4+i)*.04;});
  const flashing=g.invulnerable>0&&Math.floor(g.invulnerable*8)%2===0;head.material=mat(flashing?0xffd4a0:RUNNER_CONFIG.colors[g.level-1]);abdomen.material=mat(flashing?0xffc698:g.level>=6?RUNNER_CONFIG.colors[g.level-1]:0x955536);
  legs.forEach((leg,index)=>leg.rotation.x=g.state==='playing'?Math.sin(rafTime*g.speed*2+index)*.42:0);
  hazardPool.forEach(({group,parts,shadow},index)=>{const item=g.obstacles[index];group.visible=!!item;if(!item)return;
   group.position.set(RUNNER_CONFIG.lanes[item.lane],0,4-(item.distance-g.distance));
   for(const [name,mesh] of Object.entries(parts))mesh.visible=name===item.kind;
   shadow.visible=true;shadow.scale.set(.85,item.kind==='beam'?.65:1.05,1);shadow.material=item.chase||item.distance-g.distance<g.speed*2.8?warning:contact.material;
   parts.hand.position.y=item.kind==='hand'?Math.max(0,Math.min(3,(item.distance-g.distance)/g.speed*.8)):0;
   parts.box.position.y=item.kind==='box'?Math.max(0,Math.min(1.6,((item.distance-g.distance)/g.speed-1.5)*.6)):0;
  });
  foodPool.forEach(({group,types},index)=>{const food=g.food[index];group.visible=!!food&&!food.collected;if(!group.visible)return;
   group.position.set(RUNNER_CONFIG.lanes[food.lane],.65+(reducedMotion.matches?0:Math.sin(rafTime*3+index)*.09),4-(food.distance-g.distance));
   group.rotation.y=reducedMotion.matches?0:rafTime*.65;types.forEach((type,i)=>type.visible=i===food.type);});
  if(g.state==='playing'||endTime>0)for(const particle of particles)if(particle.life>0){particle.life-=dt;particle.mesh.position.x+=particle.vx*dt;
   particle.mesh.position.z+=particle.vz*dt;particle.mesh.position.y+=dt*particle.vy;particle.mesh.rotation.z+=dt*2;const size=Math.max(0,particle.life/particle.maxLife)*particle.size;particle.mesh.scale.set(size,size,particle.streak?size*8:size);if(particle.life<=0)particle.mesh.visible=false;}
  if(now-hudAt>50){hudAt=now;gameHud.update({score:g.score,resources:{life:g.life,distance:Math.floor(g.distance),food:g.collected},currentLevel:g.level},now);}
  const chrome=[Math.floor(g.distance),g.area,g.state].join('|');if(chrome!==lastChrome){lastChrome=chrome;root.dataset.phase=g.state;journey.textContent=`${VISUAL_ZONES[visualZoneAt(g.distance)].name} · ${Math.floor(g.distance)} m / ${nextMilestone(g.distance)} m · Kỷ lục ${bestScore.toLocaleString('vi-VN')}`;}
  if(g.state==='playing'&&rafTime>tipUntil){const next=g.obstacles.find(o=>!o.resolved&&!o.cue&&!o.chase&&o.distance>g.distance&&o.distance-g.distance<g.speed*2.8);if(next&&next.id!==lastHintId){lastHintId=next.id;notify(`${HAZARD_LABELS[next.kind]} · ${next.kind==='beam'?'↓ trượt':'↑ nhảy'} hoặc đổi làn`,1.8);}}
  tip.hidden=rafTime>tipUntil||g.state!=='playing';
  const hud=[g.life,g.level,g.combo,Math.ceil(g.dashCooldown),g.state].join('|');
  if(hud!==lastHud){lastHud=hud;const combo=root.querySelector('[data-combo]');combo.hidden=g.combo<=1;combo.textContent=`×${g.combo}`;
   dashButton.disabled=g.state!=='playing'||g.dashCooldown>0;dashButton.querySelector('small').textContent=g.dashCooldown>0?Math.ceil(g.dashCooldown)+'s':'Dash';}
 });
 reset();
 function dispose(){if(disposed)return;disposed=true;abort.abort();stop();gameHud.dispose();art.dispose();for(const geometry of Object.values(geo))geometry.dispose();for(const material of materials.values())material.dispose();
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
