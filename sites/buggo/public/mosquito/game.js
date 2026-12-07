import {BoxGeometry,CircleGeometry,CylinderGeometry,Group,Mesh,MeshBasicMaterial,MeshStandardMaterial,SphereGeometry,Vector3} from '../house/vendor.js';
import {MosquitoHeist,HEIST_CONFIG,MOSQUITO_HEIST_RULES} from './heist-engine.js';
import {MOSQUITO_GAME} from './engine.js';
import {avatar,icon,safe,setting} from '../ui.js';
import {getSiteAudio,SOUND_KEY} from '../audio/audio-manager.js';
import {houseRooms} from '../house/rooms.js';
import {SharedGameHUD,createSharedGameHUD} from '../framework/shared-game-hud.js';

const BEST_KEY='buggo.mosquito.heist.best';
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));

export function mountMosquito(host,view,{signal,onReturnHome,onGamePhase,api,getUser}){
 if(!view){host.textContent='Game Muỗi cần WebGL. Hãy bật tăng tốc đồ họa và thử lại.';return ()=>{};}
 const abort=new AbortController(),options={signal:abort.signal};let disposed=false;
 signal.addEventListener('abort',()=>dispose(),{once:true});
 const room=houseRooms.find(item=>item.id==='crazy-fly');
 const world=new Group();world.position.set(room.x,room.y+.12,0);world.scale.setScalar(.12);
 const geometry={sphere:new SphereGeometry(1,16,12),box:new BoxGeometry(1,1,1),disc:new CircleGeometry(1,24),cylinder:new CylinderGeometry(1,1,1,12)};
 const materials=new Map();
 function material(color){if(!materials.has(color))materials.set(color,new MeshStandardMaterial({color,roughness:.8}));return materials.get(color);}
 function shape(parent,kind,color,x,y,z,sx=1,sy=sx,sz=sx){const mesh=new Mesh(geometry[kind],material(color));mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);parent.add(mesh);return mesh;}
 const wingMaterial=new MeshBasicMaterial({color:0xf7fffa,transparent:true,opacity:.72,depthWrite:false,side:2});
 const signalMaterial=new MeshBasicMaterial({color:0xffdc75,transparent:true,opacity:.6,depthWrite:false,side:2});
 materials.set('wing',wingMaterial);materials.set('signal',signalMaterial);
 // The front wall is omitted so the follow camera always sees the bedroom.
 shape(world,'box',0xe7d8cf,0,-.2,0,16,.35,12);
 shape(world,'box',0xbca9bc,0,3.1,-6,16,6.4,.25);
 for(const x of [-8,8])shape(world,'box',0xcfb3ba,x,3.1,0,.22,6.4,12);
 shape(world,'box',0xb78c9e,0,.48,-1.1,10,.75,5.4);
 shape(world,'box',0xf7eaf0,0,.92,-1.1,9.3,.22,4.9);
 shape(world,'box',0xacc3d5,0,1.06,-.25,7,.32,3.1);
 const humanHead=shape(world,'sphere',0xf5c9aa,0,1.32,-3.05,.95,.55,.7);
 const humanArms=[];for(const x of [-3.2,3.15])humanArms.push(shape(world,'sphere',0xf2c39d,x,1.45,-.2,1,.24,.5));
 shape(world,'sphere',0xf2c39d,0,1.42,.15,.92,.23,.45);
 shape(world,'box',0xead1ac,-6.6,.4,-1.2,1.6,.7,1.65);
 shape(world,'box',0xead1ac,6.6,.4,-1.2,1.6,.7,1.65);
 shape(world,'box',0xa8c9c8,0,4.35,-5.85,3.5,2,.08);
 shape(world,'box',0xf2e3ce,0,4.35,-5.76,3.5,.09,.09);
 const markers=HEIST_CONFIG.targets.map((target,index)=>{
  const group=new Group();group.position.set(target.x,target.y+.13,target.z);world.add(group);
  const disc=new Mesh(geometry.disc,signalMaterial);disc.rotation.x=-Math.PI/2;disc.scale.setScalar(.48);group.add(disc);
  shape(group,'sphere',index===2?0xffd56c:0xffaaab,0,.05,0,.14);return group;
 });
 const hand=shape(world,'sphere',0xf0bb98,0,4,0,.7,.22,.85);hand.visible=false;
 const warning=new Mesh(geometry.disc,new MeshBasicMaterial({color:0xee6b67,transparent:true,opacity:.42,depthWrite:false,side:2}));
 materials.set('warning',warning.material);warning.rotation.x=-Math.PI/2;warning.visible=false;world.add(warning);
 const mosquito=new Group();world.add(mosquito);
 const belly=shape(mosquito,'sphere',0x648e95,0,0,.3,.38,.3,.53);
 shape(mosquito,'sphere',0x6daab0,0,.12,-.18,.34,.34,.36);
 const head=shape(mosquito,'sphere',0x83c3c0,0,.15,-.56,.36,.34,.38);
 for(const x of [-.19,.19]){shape(mosquito,'sphere',0xfff9e9,x,.28,-.83,.19,.2,.13);shape(mosquito,'sphere',0x302632,x,.3,-.95,.1,.12,.06);}
 const nose=shape(mosquito,'cylinder',0xca6463,0,.09,-1.03,.045,.48,.045);nose.rotation.x=Math.PI/2;
 const wings=[];for(const x of [-.35,.35]){const wing=new Mesh(geometry.sphere,wingMaterial);wing.position.set(x,.45,.1);wing.scale.set(.27,.05,.49);mosquito.add(wing);wings.push(wing);}
 for(let i=0;i<6;i++){const x=i%2?.27:-.27,z=.05+Math.floor(i/2)*.22;const leg=shape(mosquito,'cylinder',0x4c686b,x,-.2,z,.025,.35,.025);leg.rotation.z=x>0?-.7:.7;}

 host.innerHTML=`<section class="mosquito-game" aria-label="Muỗi hút máu"><div class="mosquito-look" tabindex="0" aria-label="Kéo để đổi góc nhìn"></div><div class="mosquito-hud">${SharedGameHUD({score:0,resources:[{kind:'life',value:HEIST_CONFIG.life}],timer:{timeRemaining:HEIST_CONFIG.seconds,waveDuration:HEIST_CONFIG.seconds,indicatorKind:'level',currentLevel:1},actions:'<button class="mosquito-pause" data-mosquito="pause" aria-label="Tạm dừng">Ⅱ</button>'})}</div><div class="mosquito-status" role="status"><strong data-mosquito-target>Cánh tay</strong><span>Điểm chờ: <b data-mosquito-pending>0</b></span><span>Cảnh giác: <b data-mosquito-alert>0%</b></span><span>Chung: <b data-mosquito-global>0%</b></span><meter min="0" max="100" value="0"></meter></div><p class="mosquito-tip" role="status"></p><div class="mosquito-controls"><button class="mosquito-stick" aria-label="Cần điều khiển di chuyển"><span></span></button><div class="mosquito-actions"><button data-mosquito="up" aria-label="Bay lên">↑</button><button data-mosquito="down" aria-label="Bay xuống">↓</button><button data-mosquito="feed" aria-label="Giữ để hút máu">Giữ hút</button><button data-mosquito="dash" aria-label="Lướt tránh bàn tay">Dash</button></div></div><div class="mosquito-overlay"><div class="mosquito-card" role="dialog" aria-modal="true" tabindex="-1"></div></div></section>`;
 const root=host.firstElementChild,lookSurface=root.querySelector('.mosquito-look'),overlay=root.querySelector('.mosquito-overlay'),card=root.querySelector('.mosquito-card'),tip=root.querySelector('.mosquito-tip'),stick=root.querySelector('.mosquito-stick'),thumb=stick.firstElementChild,feedButton=root.querySelector('[data-mosquito=feed]'),dashButton=root.querySelector('[data-mosquito=dash]');
 const gameHud=createSharedGameHUD(root.querySelector('[data-shared-game-hud]'),{reducedMotion:()=>matchMedia('(prefers-reduced-motion: reduce)').matches});
 root.querySelector('[data-defender-time]').setAttribute('data-mosquito-time','');
 root.querySelector('[data-defender-score]').setAttribute('data-mosquito-score','');
 const sound=getSiteAudio(),audioOwner=new EventTarget(),audioSession=sound.connectGame(audioOwner);
 let game,seed,owner=null,round=null,savePromise=null,last=0,accumulator=0,animationTime=0,yaw=0,pitch=.15,drag=null,stickPointer=null,stickAxis={x:0,z:0},feedPointer=null,altitude=0,lastMove='',lastHud='',audioContext;
 const keys=new Set(),cameraLook=new Vector3(room.x,room.y+.25,0),cameraPosition=new Vector3(room.x,room.y+1,1);
 function tone(type){if(setting(SOUND_KEY)==='true'||document.hidden)return;try{audioContext??=new AudioContext();if(audioContext.state!=='running')return;const osc=audioContext.createOscillator(),gain=audioContext.createGain(),t=audioContext.currentTime;osc.frequency.setValueAtTime(type==='hit'?170:type==='warning'?390:720,t);osc.frequency.exponentialRampToValueAtTime(type==='hit'?90:1000,t+.14);gain.gain.setValueAtTime(.025,t);gain.gain.exponentialRampToValueAtTime(.001,t+.19);osc.connect(gain).connect(audioContext.destination);osc.start();osc.stop(t+.2);}catch{}}
 function phase(value){game.state=value;onGamePhase(value==='over'?'ended':value);audioSession.update(value==='ready'?'menu':value,null,game.level);}
 function reset(){seed=crypto.getRandomValues(new Uint32Array(1))[0];game=new MosquitoHeist(seed);owner=null;round=null;savePromise=null;last=0;accumulator=0;lastHud='';lastMove='';gameHud.reset({score:0,life:HEIST_CONFIG.life});yaw=0;pitch=.15;keys.clear();stickAxis={x:0,z:0};altitude=0;phase('ready');showCard();}
 function showCard(){overlay.hidden=false;const best=Number(setting(BEST_KEY)||0);
  if(game.state==='ready')card.innerHTML=`<p class="mosquito-kicker">BUGGO HOUSE · PHÒNG NGỦ</p><img src="/assets/rooms/crazy-fly.webp" alt="Muỗi BugGO"><h1>Muỗi hút máu</h1><p>Bay trong phòng, chọn vị trí hút rồi thoát khỏi bàn tay để ghi điểm.</p><p class="mosquito-help">WASD hoặc cần điều khiển để bay · Space/C hoặc nút ↑/↓ đổi độ cao · Shift hoặc Dash để lướt · Giữ Hút gần mục tiêu · Kéo để nhìn quanh.</p><button class="button button-primary" data-mosquito="start">${icon('play')} Chơi ngay</button>`;
  if(game.state==='paused')card.innerHTML=`<h2>Tạm dừng</h2><p>Thời gian và nguy hiểm đang dừng.</p><button class="button button-primary" data-mosquito="resume">${icon('play')} Chơi tiếp</button><button class="button button-quiet" data-mosquito="restart">${icon('replay')} Chơi lại</button><button class="button button-quiet" data-mosquito="home">${icon('home')} Về ngôi nhà</button>`;
  if(game.state==='over')card.innerHTML=`<p class="mosquito-kicker">${game.life?'HẾT GIỜ RỒI!':'HẾT MẠNG RỒI!'}</p><img src="/assets/rooms/crazy-fly.webp" alt="Muỗi BugGO"><h2>${game.score.toLocaleString('vi-VN')} điểm</h2><p>Kỷ lục trên máy: ${best}</p><p>Lv.${game.level} · ${game.visits} lần thoát thành công · ${game.perfectEscapes} Perfect Escape</p><p data-save role="status">${owner?'Đang lưu điểm…':'Chơi khách · điểm lưu trên thiết bị'}</p><div class="mosquito-results"><button class="button button-quiet" data-mosquito="home" aria-label="Về ngôi nhà">${icon('home')}</button><button class="button button-primary" data-mosquito="restart">${icon('replay')} Chơi lại</button><button class="button button-quiet" data-mosquito="ranking" aria-label="Bảng xếp hạng">${icon('trophy')}</button></div>`;
  card.focus({preventScroll:true});
 }
 async function start(){try{audioContext??=new AudioContext();void audioContext.resume();}catch{}phase('starting');card.textContent='Đang chuẩn bị chuyến bay…';owner=getUser()?.id??null;
  try{if(owner){const result=await api('rounds','POST',{gameId:MOSQUITO_GAME,rules:MOSQUITO_HEIST_RULES,seed});round=result.id;seed=result.seed;game=new MosquitoHeist(seed);}}catch{owner=null;round=null;}
  if(disposed||signal.aborted)return;phase('playing');overlay.hidden=true;lookSurface.focus();last=0;tip.textContent='Bay đến điểm sáng · giữ hút · thoát khỏi vùng nguy hiểm để nhận điểm';
 }
 function releaseControls(){keys.clear();stickAxis={x:0,z:0};altitude=0;feedPointer=null;lastMove='';thumb.style.transform='';}
 function pause(){if(game.state!=='playing')return;releaseControls();phase('paused');showCard();}
 async function finish(){const current=game;setting(BEST_KEY,Math.max(Number(setting(BEST_KEY)||0),game.score));phase('over');showCard();
  if(round&&owner===getUser()?.id)try{const saved=await api('scores','POST',{id:round,trace:game.trace});if(current===game&&!disposed){const el=card.querySelector('[data-save]');if(el)el.textContent=`Đã lưu online · hạng ${saved.rank??'—'}`;}}
  catch(error){if(current===game&&!disposed){const el=card.querySelector('[data-save]');if(el)el.textContent=error.message;}}
 }
 async function ranking(){card.innerHTML='<h2>Bảng xếp hạng Muỗi</h2><p data-rank>Đang tải…</p><button class="button button-primary" data-mosquito="result">Quay lại kết quả</button>';const target=card.querySelector('[data-rank]');
  try{const result=await api(`leaderboard?game=${MOSQUITO_GAME}&rules=${MOSQUITO_HEIST_RULES}&period=all`);if(target.isConnected)target.innerHTML=result.entries.length?`<ol class="mosquito-ranks">${result.entries.map(entry=>`<li><b>${entry.rank}</b>${avatar(entry.name,entry.avatar,entry.avatarUrl)}<span>${safe(entry.name)}</span><strong>${entry.score}</strong></li>`).join('')}</ol>`:'Chưa có điểm online.';}catch(error){if(target.isConnected)target.textContent=error.message;}
 }
 root.addEventListener('click',event=>{switch(event.target.closest('[data-mosquito]')?.dataset.mosquito){case 'start':void start();break;case 'resume':phase('playing');game.command({kind:'feed',down:false});game.command({kind:'move',x:0,y:0,z:0});lastMove='0,0,0';overlay.hidden=true;last=0;lookSurface.focus();break;case 'restart':reset();void start();break;case 'home':onReturnHome();break;case 'pause':pause();break;case 'dash':game.command({kind:'dash'});break;case 'ranking':void ranking();break;case 'result':showCard();break;}},options);
 function movement(){if(game.state!=='playing')return;const forward=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-stickAxis.z;const strafe=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+stickAxis.x;const y=(keys.has('Space')?1:0)-(keys.has('ControlLeft')||keys.has('ControlRight')||keys.has('KeyC')?1:0)+altitude;const x=clamp(strafe*Math.cos(yaw)+forward*Math.sin(yaw),-1,1),z=clamp(strafe*Math.sin(yaw)-forward*Math.cos(yaw),-1,1);const values=[x,y,z].map(value=>Math.round(value*100)/100),key=values.join(',');if(key!==lastMove){lastMove=key;game.command({kind:'move',x:values[0],y:values[1],z:values[2]});}}
 const moveKeys=new Set(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','ControlLeft','ControlRight','KeyC']);
 window.addEventListener('keydown',event=>{if(event.code==='Escape'){pause();return;}if(game.state!=='playing'||event.metaKey)return;if(moveKeys.has(event.code)){event.preventDefault();if(!keys.has(event.code)){keys.add(event.code);movement();}}else if((event.code==='ShiftLeft'||event.code==='ShiftRight')&&!event.repeat)game.command({kind:'dash'});else if(event.code==='KeyF'&&!event.repeat)game.command({kind:'feed',down:true});},options);
 window.addEventListener('keyup',event=>{if(keys.delete(event.code))movement();if(event.code==='KeyF'&&game.state==='playing')game.command({kind:'feed',down:false});},options);
 window.addEventListener('blur',pause,options);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();},options);
 lookSurface.addEventListener('pointerdown',event=>{if(game.state!=='playing')return;drag={id:event.pointerId,x:event.clientX,y:event.clientY};lookSurface.setPointerCapture(event.pointerId);},options);
 lookSurface.addEventListener('pointermove',event=>{if(!drag||event.pointerId!==drag.id||game.state!=='playing')return;yaw+=clamp((event.clientX-drag.x)*.006,-.18,.18);pitch=clamp(pitch+(event.clientY-drag.y)*.003,-.18,.5);drag.x=event.clientX;drag.y=event.clientY;movement();},options);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])lookSurface.addEventListener(type,event=>{if(drag?.id===event.pointerId)drag=null;},options);
 feedButton.addEventListener('pointerdown',event=>{if(game.state!=='playing')return;event.preventDefault();feedPointer=event.pointerId;feedButton.setPointerCapture(event.pointerId);game.command({kind:'feed',down:true});},options);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])feedButton.addEventListener(type,event=>{if(feedPointer===event.pointerId){feedPointer=null;game.command({kind:'feed',down:false});}},options);
 for(const direction of ['up','down']){const button=root.querySelector(`[data-mosquito=${direction}]`);button.addEventListener('pointerdown',event=>{if(game.state!=='playing')return;event.preventDefault();button.setPointerCapture(event.pointerId);altitude=direction==='up'?1:-1;movement();},options);for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,()=>{altitude=0;movement();},options);}
 function steer(event){const rect=stick.getBoundingClientRect(),dx=event.clientX-rect.left-rect.width/2,dz=event.clientY-rect.top-rect.height/2,scale=Math.max(28,Math.hypot(dx,dz));stickAxis={x:dx/scale,z:dz/scale};thumb.style.transform=`translate(${stickAxis.x*28}px,${stickAxis.z*28}px)`;movement();}
 stick.addEventListener('pointerdown',event=>{if(game.state!=='playing')return;event.preventDefault();stickPointer=event.pointerId;stick.setPointerCapture(event.pointerId);steer(event);},options);
 stick.addEventListener('pointermove',event=>{if(event.pointerId===stickPointer)steer(event);},options);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(type,event=>{if(event.pointerId!==stickPointer)return;stickPointer=null;stickAxis={x:0,z:0};thumb.style.transform='';movement();},options);
 const stop=view.beginMiniGame(world,(now,camera,canvas)=>{
  const dt=last?Math.min(.1,(now-last)/1000):0;last=now;animationTime+=dt;
  if(game.state==='playing'){accumulator+=dt;while(accumulator>=HEIST_CONFIG.step&&game.state==='playing'){game.step();accumulator-=HEIST_CONFIG.step;}
   for(const event of game.events.splice(0)){tone(event.type);if(event.type==='warning')tip.textContent='Bàn tay sắp đập! Thả nút và lướt tránh!';else if(event.type==='score')tip.textContent=`+${event.value} điểm · đã thoát an toàn`;else if(event.type==='perfect')tip.textContent=`Perfect Escape! +${event.value+100} điểm`;else if(event.type==='hit')tip.textContent='Bị đập trúng · điểm chờ bị mất';else if(event.type==='target')tip.textContent='Mục tiêu mới đã xuất hiện';else if(event.type==='full')tip.textContent='Bụng đã đầy! Hãy cất cánh và thoát an toàn';}
   audioSession.update('playing',null,game.level);if(game.state==='over'&&!savePromise)savePromise=finish();
  }
  const p=game.player,mode=p.mode,mobile=canvas.clientWidth<650,baseFollow=mode==='Feeding'||mode==='Landing'?4.2:mode==='Escape'?6.4:mode==='Approach'?5:5.6,follow=mobile?Math.max(8,baseFollow*1.4):Math.max(7,baseFollow*1.3),ahead=mobile?.27:.1;
  const target=new Vector3(room.x+p.x*.12+Math.sin(yaw)*ahead,room.y+(p.y+(mobile?.95:.32))*.12,p.z*.12-Math.cos(yaw)*ahead),desired=new Vector3(target.x-Math.sin(yaw)*follow*.12+(mobile?0:.06),target.y+(1.25+pitch)*.12,target.z+Math.cos(yaw)*follow*.12);
  desired.x=clamp(desired.x,room.x-1.2,room.x+1.2);desired.y=clamp(desired.y,room.y+.16,room.y+.85);desired.z=clamp(desired.z,-.7,1.4);
  cameraLook.lerp(target,1-Math.exp(-dt*7));cameraPosition.lerp(desired,1-Math.exp(-dt*7));camera.position.copy(cameraPosition);camera.fov=mobile?(mode==='Feeding'?58:mode==='Escape'?67:63):(mode==='Feeding'?48:mode==='Escape'?56:52);camera.lookAt(cameraLook);camera.updateProjectionMatrix();
  mosquito.position.set(p.x,p.y+Math.sin(animationTime*10)*.055,p.z);mosquito.rotation.y=p.heading-Math.PI;mosquito.rotation.z=clamp(-p.vx*.055,-.22,.22);mosquito.rotation.x=clamp(p.vy*.045,-.18,.18);mosquito.scale.setScalar(1+Math.min(.22,(game.level-1)*.025));head.material=material(HEIST_CONFIG.colors[game.level-1]);belly.scale.z=.53+Math.min(.18,game.pending/200);
  wings.forEach((wing,index)=>wing.rotation.z=(index?1:-1)*(.3+Math.sin(animationTime*42)*.5));
  humanHead.position.y=1.32+Math.sin(animationTime*1.6)*.025;humanArms.forEach((arm,index)=>arm.position.y=1.45+Math.sin(animationTime*(game.globalAlert>55?4:1.4)+index)*(.02+game.globalAlert*.00045));
  markers.forEach((marker,index)=>{marker.visible=game.target.active&&game.target.slot===index;marker.scale.setScalar(1+Math.sin(animationTime*5)*.09);});
  warning.visible=!!game.hand&&!game.hand.resolved;hand.visible=!!game.hand;if(game.hand){warning.position.set(game.hand.x,game.hand.y+.05,game.hand.z);warning.scale.setScalar(HEIST_CONFIG.handRadius*(.8+Math.sin(animationTime*12)*.08));hand.position.set(game.hand.x,game.hand.resolved?game.hand.y+.45:3.4,game.hand.z);}
  gameHud.update({score:game.score,resources:{life:game.life},timeRemaining:game.remaining,waveDuration:HEIST_CONFIG.seconds,indicatorKind:'level',currentLevel:game.level},performance.now());
  const hud=[game.life,game.level,Math.floor(game.pending),Math.floor(game.alert),Math.floor(game.globalAlert),game.target.slot,game.target.active,Math.ceil(game.dashCooldown)].join('|');
  if(hud!==lastHud){lastHud=hud;root.querySelector('[data-mosquito-pending]').textContent=Math.floor(game.pending);root.querySelector('[data-mosquito-alert]').textContent=Math.floor(game.alert)+'%';root.querySelector('[data-mosquito-global]').textContent=Math.floor(game.globalAlert)+'%';root.querySelector('[data-mosquito-target]').textContent=game.target.active?game.spec.name:'Đang tìm mục tiêu';root.querySelector('meter').value=game.alert;dashButton.disabled=game.state!=='playing'||game.dashCooldown>0;feedButton.disabled=game.state!=='playing'||!game.nearTarget;}
 });
 reset();
 function dispose(){if(disposed)return;disposed=true;abort.abort();stop();gameHud.dispose();for(const item of Object.values(geometry))item.dispose();for(const item of materials.values())item.dispose();void audioContext?.close();sound.detach(audioOwner);host.replaceChildren();}
 return Object.assign(dispose,{pause});
}
