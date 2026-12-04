import {BoxGeometry,CircleGeometry,CylinderGeometry,Group,Mesh,MeshBasicMaterial,MeshStandardMaterial,Raycaster,SphereGeometry,Vector2,Vector3} from '../house/vendor.js';
import {MosquitoGame,MOSQUITO_CONFIG,MOSQUITO_GAME,MOSQUITO_RULES} from './engine.js';
import {avatar,icon,safe,setting} from '../ui.js';
import {getSiteAudio,SOUND_KEY} from '../audio/audio-manager.js';
import {houseRooms} from '../house/rooms.js';

export function mountMosquito(host,view,{signal,onReturnHome,onGamePhase,api,getUser}){
 if(!view){host.innerHTML='<p>Game Muỗi cần WebGL. Hãy bật tăng tốc đồ họa rồi thử lại.</p>';return ()=>{};}
 const abort=new AbortController(),opts={signal:abort.signal};let disposed=false;
 signal.addEventListener('abort',()=>dispose(),{once:true});
 const room=houseRooms.find(item=>item.id==='crazy-fly');
 const world=new Group();world.position.set(room.x,room.y+.2,0);world.scale.setScalar(.12);
 const geo={sphere:new SphereGeometry(1,16,12),box:new BoxGeometry(1,1,1),disc:new CircleGeometry(1,28),cylinder:new CylinderGeometry(1,1,1,12)};
 const materials=new Map(),mat=color=>{if(!materials.has(color))materials.set(color,new MeshStandardMaterial({color,roughness:.72}));return materials.get(color);};
 const transparent=(key,color,opacity)=>{const material=new MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:2});materials.set(key,material);return material;};
 const wingMat=transparent('wing',0xf5fffc,.7),alertMat=transparent('alert',0xf05d66,.3),targetMat=transparent('target',0xffde74,.46);
 function shape(parent,type,color,x,y,z,sx=1,sy=sx,sz=sx){const mesh=new Mesh(geo[type],mat(color));mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);parent.add(mesh);return mesh;}
 const floor=shape(world,'box',0xe8cbd1,0,-.22,0,17,.35,13);
 for(let x=-6;x<=6;x+=3)shape(world,'box',0xd5afbd,x,-.02,0,.025,.01,13);
 for(let z=-5;z<=5;z+=3)shape(world,'box',0xd5afbd,0,-.02,z,17,.01,.025);
 shape(world,'box',0xb88fa6,0,.35,-1.6,9.5,.7,5.6);shape(world,'box',0xf5e7ee,0,.78,-1.6,8.8,.3,4.9);
 shape(world,'box',0xa9c5d8,0,.95,-.4,6.3,.27,2.8);shape(world,'sphere',0xf6d3af,0,1.12,-3.15,1.08,.78,.92);
 for(const x of [-3.7,3.5])shape(world,'sphere',0xf3c9a5,x,.94,-.2,.8,.23,.48);
 shape(world,'box',0xd0a4bc,-6.8,.8,-2.6,.45,1.6,2);shape(world,'box',0xc7a2b5,6.7,.8,-2.6,.45,1.6,2);
 const markers=MOSQUITO_CONFIG.targets.map((spec,index)=>{
  const group=new Group();group.position.set(spec.x,1.22,spec.z);world.add(group);
  const disc=new Mesh(geo.disc,index===5?targetMat:wingMat);disc.rotation.x=-Math.PI/2;disc.scale.setScalar(.73);group.add(disc);
  const core=shape(group,'sphere',index===5?0xffd347:0xffa7b3,0,.08,0,.18);return {group,disc,core};
 });
 const warning=new Mesh(geo.disc,alertMat);warning.rotation.x=-Math.PI/2;warning.position.y=1.32;warning.visible=false;warning.scale.setScalar(MOSQUITO_CONFIG.handRadius);world.add(warning);
 const hand=shape(world,'sphere',0xf6c39e,0,3,0,.95,.31,.78);hand.visible=false;
 const mosquito=new Group();world.add(mosquito);
 const belly=shape(mosquito,'sphere',0x638e95,0,.1,-.3,.37,.31,.57);
 shape(mosquito,'sphere',0x77aeb3,0,.16,.2,.37,.36,.37);
 const head=shape(mosquito,'sphere',0x85b9ba,0,.25,.58,.38,.37,.4);
 for(const x of [-.2,.2]){shape(mosquito,'sphere',0xfff8eb,x,.4,.88,.19,.21,.14);shape(mosquito,'sphere',0x2e2832,x,.42,.98,.1,.13,.07);}
 const beak=shape(mosquito,'cylinder',0xc65d55,0,.1,1.08,.045,.55,.045);beak.rotation.x=Math.PI/2;
 const wings=[];for(const x of [-.37,.37]){const wing=new Mesh(geo.sphere,wingMat);wing.position.set(x,.52,-.06);wing.scale.set(.3,.05,.53);mosquito.add(wing);wings.push(wing);}
 const legs=[];for(let i=0;i<6;i++){const x=i%2?.28:-.28,z=-.3+Math.floor(i/2)*.3;const leg=shape(mosquito,'cylinder',0x4d676b,x,-.13,z,.035,.42,.035);leg.rotation.z=x>0?-.6:.6;legs.push(leg);}
 const sparkles=Array.from({length:16},()=>{const mesh=shape(world,'sphere',0xffd65b,0,0,0,.08);mesh.visible=false;return {mesh,life:0,vx:0,vz:0};});
 host.innerHTML=`<section class="mosquito-game" aria-label="Muỗi hút máu"><div class="mosquito-input" tabindex="0" aria-label="Di chuyển muỗi bằng chuột, WASD hoặc chạm sàn"></div><div class="mosquito-hud"><div><b>🦟 <span data-mosquito-score>0</span></b><small data-mosquito-life>♥♥♥</small></div><div><b data-mosquito-time>120s</b><small>MUỖI HÚT MÁU</small></div><div><b data-mosquito-level>Lv.1</b><small data-mosquito-pending>0 điểm chờ</small></div></div><div class="mosquito-alert" role="status"><span data-mosquito-target>Bắp chân</span> · Cảnh giác <span data-mosquito-alert>0%</span><meter min="0" max="100" value="0"></meter></div><p class="mosquito-tip" role="status"></p><div class="mosquito-controls"><button class="mosquito-stick" aria-label="Cần điều khiển"><span></span></button><div class="mosquito-actions"><button data-mosquito="feed" aria-label="Giữ để hút">Giữ hút</button><button data-mosquito="dash" aria-label="Lướt thoát">⚡<small>Dash</small></button></div></div><div class="mosquito-overlay"><div class="mosquito-card" role="dialog" aria-modal="true" tabindex="-1"></div></div></section>`;
 const root=host.firstElementChild,input=root.querySelector('.mosquito-input'),overlay=root.querySelector('.mosquito-overlay'),card=root.querySelector('.mosquito-card'),tip=root.querySelector('.mosquito-tip'),stick=root.querySelector('.mosquito-stick'),thumb=stick.firstElementChild,dashButton=root.querySelector('[data-mosquito=dash]'),feedButton=root.querySelector('[data-mosquito=feed]');
 const sound=getSiteAudio(),audioOwner=new EventTarget(),audioSession=sound.connectGame(audioOwner);
 let audioContext,g,seed,owner=null,round=null,last=0,accumulator=0,lastHud='',cameraRef,rafTime=0,stickId=null,feedPointer=null,savePromise=null;
 const ray=new Raycaster(),pointer=new Vector2(),point=new Vector3(),look=new Vector3(room.x,room.y+.3,0),keys=new Set();
 const map={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]};
 function tone(type){if(setting(SOUND_KEY)==='true'||document.hidden)return;try{audioContext??=new AudioContext();if(audioContext.state!=='running')return;
  const oscillator=audioContext.createOscillator(),gain=audioContext.createGain(),now=audioContext.currentTime;
  oscillator.type='triangle';oscillator.frequency.setValueAtTime(type==='hit'?140:type==='warning'?390:720,now);oscillator.frequency.exponentialRampToValueAtTime(type==='hit'?80:1050,now+.13);
  gain.gain.setValueAtTime(.03,now);gain.gain.exponentialRampToValueAtTime(.001,now+.2);oscillator.connect(gain).connect(audioContext.destination);oscillator.start();oscillator.stop(now+.2);
 }catch{}}
 function phase(value){g.state=value;onGamePhase(value==='over'?'ended':value);audioSession.update(value==='ready'?'menu':value,null,g.level);}
 function reset(){seed=crypto.getRandomValues(new Uint32Array(1))[0];g=new MosquitoGame(seed);owner=null;round=null;savePromise=null;last=0;accumulator=0;lastHud='';keys.clear();phase('ready');showCard();}
 function showCard(){overlay.hidden=false;const best=Number(setting('buggo.mosquito.best')||0);
  if(g.state==='ready')card.innerHTML=`<p class="mosquito-kicker">BUGGO HOUSE · PHÒNG NGỦ</p><img src="/assets/rooms/crazy-fly.webp" alt="Nhân vật côn trùng BugGO"><h1>Muỗi hút máu</h1><p>Đến gần điểm sáng, giữ để hút rồi bay đi trước khi bàn tay đập xuống!</p><p class="mosquito-help">Chuột hoặc WASD để bay. Giữ chuột trái hoặc nút Hút khi ở gần mục tiêu. Thả ra và lướt đi để nhận điểm.</p><button class="button button-primary" data-mosquito="start">${icon('play')} Chơi ngay</button>`;
  if(g.state==='paused')card.innerHTML=`<h2>Tạm dừng</h2><p>Điểm đang chờ vẫn được giữ nguyên.</p><button class="button button-primary" data-mosquito="resume">${icon('play')} Chơi tiếp</button><button class="button button-quiet" data-mosquito="restart">${icon('replay')} Chơi lại</button><button class="button button-quiet" data-mosquito="home">${icon('home')} Về ngôi nhà</button>`;
  if(g.state==='over')card.innerHTML=`<p class="mosquito-kicker">${g.life?'HẾT GIỜ RỒI!':'HẾT MẠNG RỒI!'}</p><img src="/assets/rooms/crazy-fly.webp" alt="Nhân vật côn trùng BugGO"><h2>${g.score.toLocaleString('vi-VN')} điểm</h2><p>Kỷ lục trên máy: ${best}</p><p>Lv.${g.level} · ${g.visits} lần hút thành công · ${g.perfectEscapes} Perfect Escape</p><p data-save role="status">${owner?'Đang lưu điểm…':'Chơi khách · điểm lưu trên thiết bị'}</p><div class="mosquito-results"><button class="button button-quiet" data-mosquito="home" aria-label="Về ngôi nhà">${icon('home')}</button><button class="button button-primary" data-mosquito="restart">${icon('replay')} Chơi lại</button><button class="button button-quiet" data-mosquito="ranking" aria-label="Bảng xếp hạng Muỗi">${icon('trophy')}</button></div>`;
  card.focus({preventScroll:true});
 }
 async function start(){try{audioContext??=new AudioContext();void audioContext.resume();}catch{}phase('starting');card.innerHTML='<p>Đang chuẩn bị phòng ngủ…</p>';owner=getUser()?.id??null;
  try{if(owner){const result=await api('rounds','POST',{gameId:MOSQUITO_GAME,rules:MOSQUITO_RULES,seed});round=result.id;seed=result.seed;g=new MosquitoGame(seed);}}catch{owner=null;round=null;}
  if(disposed||signal.aborted)return;phase('playing');overlay.hidden=true;input.focus();last=0;tip.textContent='Đến gần điểm sáng · Giữ hút · Bay đi để nhận điểm';
 }
 function pause(){if(g.state!=='playing')return;g.command({kind:'feed',down:false});g.command({kind:'move',x:0,z:0});keys.clear();phase('paused');showCard();}
 async function finish(){const current=g;setting('buggo.mosquito.best',Math.max(Number(setting('buggo.mosquito.best')||0),g.score));phase('over');showCard();
  if(round&&owner===getUser()?.id)try{const saved=await api('scores','POST',{id:round,trace:g.trace});if(g===current&&!disposed){const el=card.querySelector('[data-save]');if(el)el.textContent=`Đã lưu online · hạng ${saved.rank??'—'}`;}}
  catch(error){if(g===current&&!disposed){const el=card.querySelector('[data-save]');if(el)el.textContent=error.message;}}
 }
 async function ranking(){card.innerHTML='<h2>Bảng xếp hạng Muỗi</h2><p data-rank>Đang tải…</p><button class="button button-primary" data-mosquito="result">Quay lại kết quả</button>';
  const target=card.querySelector('[data-rank]');try{const result=await api(`leaderboard?game=${MOSQUITO_GAME}&rules=${MOSQUITO_RULES}&period=all`);
   if(target.isConnected)target.innerHTML=result.entries.length?`<ol class="mosquito-ranks">${result.entries.map(entry=>`<li><b>${entry.rank}</b>${avatar(entry.name,entry.avatar,entry.avatarUrl)}<span>${safe(entry.name)}</span><strong>${entry.score}</strong></li>`).join('')}</ol>`:'Chưa có điểm online.';
  }catch(error){if(target.isConnected)target.textContent=error.message;}}
 root.addEventListener('click',event=>{switch(event.target.closest('[data-mosquito]')?.dataset.mosquito){
  case'start':void start();break;case'resume':phase('playing');overlay.hidden=true;last=0;input.focus();break;
  case'restart':reset();void start();break;case'home':onReturnHome();break;case'dash':g.command({kind:'dash'});break;
  case'ranking':void ranking();break;case'result':showCard();break;
 }},opts);
 function movement(){let x=0,z=0;for(const key of keys){x+=map[key][0];z+=map[key][1];}g.command({kind:'move',x:Math.sign(x),z:Math.sign(z)});}
 window.addEventListener('keydown',event=>{if(event.code==='Escape'){pause();return;}if(g.state!=='playing'||event.repeat||event.ctrlKey||event.metaKey)return;
  if(map[event.code]){event.preventDefault();keys.add(event.code);movement();}if(event.code==='Space'){event.preventDefault();g.command({kind:'dash'});}},opts);
 window.addEventListener('keyup',event=>{if(keys.delete(event.code))movement();},opts);
 window.addEventListener('blur',pause,opts);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();},opts);
 function worldPoint(event){if(!cameraRef)return null;const rect=input.getBoundingClientRect();pointer.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);
  ray.setFromCamera(pointer,cameraRef);const hit=ray.intersectObject(floor)[0];if(!hit)return null;point.copy(hit.point);world.worldToLocal(point);return point;}
 input.addEventListener('pointermove',event=>{if(g.state!=='playing'||event.pointerType!=='mouse'||g.player.mode==='Feeding')return;
  const p=worldPoint(event);if(p)g.command({kind:'target',x:p.x,z:p.z});},opts);
 input.addEventListener('pointerdown',event=>{if(g.state!=='playing')return;event.preventDefault();const p=worldPoint(event);
  if(g.nearTarget){feedPointer=event.pointerId;input.setPointerCapture(event.pointerId);g.command({kind:'feed',down:true});}
  else if(p)g.command({kind:'target',x:p.x,z:p.z});},opts);
 input.addEventListener('pointerup',event=>{if(event.pointerId===feedPointer){feedPointer=null;g.command({kind:'feed',down:false});}},opts);
 feedButton.addEventListener('pointerdown',event=>{event.preventDefault();if(g.state!=='playing')return;feedPointer=event.pointerId;feedButton.setPointerCapture(event.pointerId);g.command({kind:'feed',down:true});},opts);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])feedButton.addEventListener(type,()=>{if(feedPointer!==null){feedPointer=null;g.command({kind:'feed',down:false});}},opts);
 function steer(event){const rect=stick.getBoundingClientRect(),x=event.clientX-rect.left-rect.width/2,z=event.clientY-rect.top-rect.height/2,length=Math.max(30,Math.hypot(x,z));
  thumb.style.transform=`translate(${x/length*28}px,${z/length*28}px)`;g.command({kind:'move',x:x/length,z:z/length});}
 stick.addEventListener('pointerdown',event=>{event.preventDefault();stickId=event.pointerId;stick.setPointerCapture(event.pointerId);steer(event);},opts);
 stick.addEventListener('pointermove',event=>{if(event.pointerId===stickId)steer(event);},opts);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(type,()=>{stickId=null;thumb.style.transform='';g.command({kind:'move',x:0,z:0});},opts);
 function burst(x,z){for(const particle of sparkles.filter(item=>!item.life).slice(0,8)){particle.life=.5;particle.mesh.visible=true;particle.mesh.position.set(x,1.4,z);
  particle.vx=(Math.random()-.5)*2;particle.vz=(Math.random()-.5)*2;}}
 const stop=view.beginMiniGame(world,(now,camera,canvas)=>{
  cameraRef=camera;const dt=last?Math.min(.2,(now-last)/1000):0;last=now;rafTime+=dt;
  if(g.state==='playing'){
   accumulator+=dt;while(accumulator>=MOSQUITO_CONFIG.step&&g.state==='playing'){g.step();accumulator-=MOSQUITO_CONFIG.step;}
   for(const event of g.events.splice(0)){tone(event.type);if(event.type==='score'||event.type==='perfect')burst(event.x,event.z);
    if(event.type==='warning')tip.textContent='Bàn tay sắp đập! Thả và bay đi!';
    if(event.type==='score')tip.textContent=`+${event.value} điểm · Đã thoát an toàn`;
    if(event.type==='perfect')tip.textContent=`PERFECT ESCAPE · +${event.value+100} điểm`;
    if(event.type==='hit')tip.textContent='Bị đập trúng · Mất điểm đang chờ!';
   }
   audioSession.update('playing',null,g.level);
   if(g.state==='over'&&!savePromise)savePromise=finish();
  }
  const p=g.player,wide=canvas.clientWidth/canvas.clientHeight,zoom=wide<1?22:17;
  const target=new Vector3(room.x+p.x*.045,room.y+.3,p.z*.04);look.lerp(target,1-Math.exp(-dt*4));
  camera.fov=48;camera.position.set(look.x,room.y+.3+zoom*.12,look.z+zoom*.12*.46);camera.lookAt(look);camera.updateProjectionMatrix();
  mosquito.position.set(p.x,1.75+Math.sin(rafTime*9)*.08,p.z);mosquito.rotation.y=p.angle;mosquito.scale.setScalar(1+(g.level-1)*.025);
  head.material=mat(MOSQUITO_CONFIG.colors[g.level-1]);belly.scale.set(.37+Math.min(.24,g.pending/250),.31+Math.min(.18,g.pending/350),.57+Math.min(.2,g.pending/300));
  wings.forEach((wing,i)=>wing.rotation.z=(i?1:-1)*(.35+Math.sin(rafTime*35)*.5));
  legs.forEach((leg,i)=>leg.rotation.x=Math.sin(rafTime*12+i)*.22);
  markers.forEach(({group,disc},index)=>{group.visible=g.target.active&&g.target.slot===index;
   if(group.visible){disc.scale.setScalar(.7+Math.sin(rafTime*5)*.05);disc.material=g.target.alert>=85?alertMat:index===5?targetMat:wingMat;}});
  warning.visible=!!g.hand&&!g.hand.resolved;if(warning.visible){warning.position.set(g.hand.x,1.32,g.hand.z);warning.scale.setScalar(MOSQUITO_CONFIG.handRadius*(.8+Math.sin(rafTime*14)*.12));}
  hand.visible=!!g.hand;if(hand.visible){hand.position.set(g.hand.x,g.hand.resolved?1.55:3,g.hand.z);}
  if(g.state==='playing')for(const particle of sparkles)if(particle.life>0){particle.life-=dt;particle.mesh.position.x+=particle.vx*dt;particle.mesh.position.z+=particle.vz*dt;
   particle.mesh.position.y+=dt;particle.mesh.scale.setScalar(Math.max(0,particle.life)*.2);if(particle.life<=0)particle.mesh.visible=false;}
  const hud=[g.score,g.life,Math.ceil(g.remaining),g.level,Math.floor(g.pending),Math.floor(g.target.alert),g.target.slot,Math.ceil(g.dashCooldown)].join('|');
  if(hud!==lastHud){lastHud=hud;root.querySelector('[data-mosquito-score]').textContent=g.score;root.querySelector('[data-mosquito-life]').textContent='♥'.repeat(g.life)+'♡'.repeat(MOSQUITO_CONFIG.life-g.life);
   root.querySelector('[data-mosquito-time]').textContent=Math.ceil(g.remaining)+'s';root.querySelector('[data-mosquito-level]').textContent='Lv.'+g.level;
   root.querySelector('[data-mosquito-pending]').textContent=Math.floor(g.pending)+' điểm chờ';root.querySelector('[data-mosquito-target]').textContent=g.target.active?g.spec.name:'Đang tìm mục tiêu';
   root.querySelector('[data-mosquito-alert]').textContent=Math.floor(g.target.alert)+'%';root.querySelector('meter').value=g.target.alert;
   dashButton.disabled=g.state!=='playing'||g.dashCooldown>0;dashButton.querySelector('small').textContent=g.dashCooldown>0?Math.ceil(g.dashCooldown)+'s':'Dash';}
 });
 reset();
 function dispose(){if(disposed)return;disposed=true;abort.abort();stop();for(const geometry of Object.values(geo))geometry.dispose();for(const material of materials.values())material.dispose();
  void audioContext?.close();sound.detach(audioOwner);host.replaceChildren();}
 return Object.assign(dispose,{pause});
}
