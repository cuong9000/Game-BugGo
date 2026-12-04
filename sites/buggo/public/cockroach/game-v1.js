import {BoxGeometry,CircleGeometry,CylinderGeometry,Group,Mesh,MeshBasicMaterial,MeshStandardMaterial,Raycaster,SphereGeometry,Vector2,Vector3} from '../house/vendor.js';
import {RoachGame,ROACH_CONFIG,ROACH_GAME,ROACH_RULES,validRoachPoint} from './engine.js';
import {avatar,icon,safe,setting} from '../ui.js';
import {getSiteAudio,SOUND_KEY} from '../audio/audio-manager.js';
import {houseRooms} from '../house/rooms.js';

export function mountRoach(host,view,{signal,onReturnHome,onGamePhase,api,getUser}){
 if(!view){host.innerHTML='<p>Game Gián cần WebGL. Hãy bật tăng tốc đồ họa rồi thử lại.</p>';return ()=>{};}
 const abort=new AbortController(),opts={signal:abort.signal};let disposed=false;
 signal.addEventListener('abort',()=>dispose(),{once:true});
 const room=houseRooms.find(room=>room.id==='ninja-cat');
 const world=new Group();world.position.set(room.x,room.y+.18,0);world.scale.setScalar(.12);
 const geo={sphere:new SphereGeometry(1,16,12),box:new BoxGeometry(1,1,1),disc:new CircleGeometry(1,28),cylinder:new CylinderGeometry(1,1,1,12)};
 const materials=new Map(),mat=color=>{if(!materials.has(color))materials.set(color,new MeshStandardMaterial({color,roughness:.76}));return materials.get(color);};
 const hazardMat=new MeshBasicMaterial({color:0xf66b50,transparent:true,opacity:.36,depthWrite:false});materials.set('warning',hazardMat);
 function shape(parent,type,color,x,y,z,sx=1,sy=sx,sz=sx){const mesh=new Mesh(geo[type],mat(color));mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);parent.add(mesh);return mesh;}
 const floor=shape(world,'box',0xeacb9d,0,-.2,0,24,.35,24);
 for(let x=-10;x<=10;x+=4)shape(world,'box',0xcda875,x,-.008,0,.035,.01,23);
 for(let z=-10;z<=10;z+=4)shape(world,'box',0xcda875,0,-.008,z,23,.01,.035);
 for(const obstacle of ROACH_CONFIG.obstacles){shape(world,'box',0xb98454,obstacle.x,1.15,obstacle.z,obstacle.r*1.8,2.3,obstacle.r*1.8);
  shape(world,'box',0xf3d7a4,obstacle.x,2.32,obstacle.z,obstacle.r*1.9,.18,obstacle.r*1.9);}
 for(const zone of ROACH_CONFIG.hiding){const shelter=shape(world,'box',0xa96d4c,zone.x,.75,zone.z,zone.r*2.3,1.5,zone.r*2.3);shelter.material=mat(0xaa7351);
  shape(world,'box',0x704733,zone.x,.18,zone.z+zone.r,.8,.34,.15);}
 const player=new Group();world.add(player);
 const abdomen=shape(player,'sphere',0x955536,0,.49,-.49,.46,.43,.57);
 shape(player,'sphere',0xd47736,0,.5,0,.34,.33,.42);
 const head=shape(player,'sphere',0xe98942,0,.72,.52,.49,.47,.48);
 const legs=[];
 for(let i=0;i<6;i++){const x=i%2?.48:-.48,z=-.44+Math.floor(i/2)*.37;const leg=shape(player,'cylinder',0x7e402a,x,.25,z,.06,.65,.06);leg.rotation.z=i%2?-.8:.8;legs.push(leg);}
 for(const x of [-.24,.24]){shape(player,'sphere',0xfff9e6,x,.92,.83,.23,.25,.14);shape(player,'sphere',0x36251e,x,.96,.94,.12,.15,.06);
  const feeler=shape(player,'cylinder',0x8c442a,x,1.19,.49,.04,.45,.04);feeler.rotation.z=x>0?-.45:.45;shape(player,'sphere',0xa9512d,x*1.5,1.4,.49,.09,.09,.09);}
 shape(player,'sphere',0x823421,0,.58,.98,.18,.07,.04);
 const foodPool=Array.from({length:ROACH_CONFIG.foodCap},()=>{const group=new Group();shape(group,'sphere',0xffffff,0,0,0);world.add(group);return group;});
 const hazardPool=Array.from({length:8},()=>{const group=new Group();const ring=new Mesh(geo.disc,hazardMat);ring.rotation.x=-Math.PI/2;ring.position.y=.025;group.add(ring);
  const slipper=shape(group,'box',0x755042,0,2.8,0,1.45,.33,2.3);slipper.rotation.y=.3;world.add(group);return {group,ring,slipper};});
 const particles=Array.from({length:24},()=>{const mesh=shape(world,'sphere',0xffdc6a,0,0,0,.1);mesh.visible=false;return {mesh,life:0,vx:0,vz:0};});
 host.innerHTML=`<section class="roach-game" aria-label="Gián sinh tồn"><div class="roach-input" tabindex="0" aria-label="Di chuyển gián bằng WASD hoặc chạm sàn"></div><div class="roach-hud"><div><b>🪳 <span data-score>0</span></b><small data-life>♥♥♥</small></div><div><b data-time>${ROACH_CONFIG.seconds}s</b><small>GIÁN SINH TỒN</small></div><div><b data-level>Lv.1</b><small data-food>0 thức ăn</small></div></div><p class="roach-tip" role="status"></p><button class="roach-stick" aria-label="Cần điều khiển"><span></span></button><button class="roach-dash" data-roach="dash" aria-label="Lướt tránh nguy hiểm">⚡<small>Dash</small></button><div class="roach-overlay"><div class="roach-card" role="dialog" aria-modal="true" tabindex="-1"></div></div></section>`;
 const root=host.firstElementChild,input=root.querySelector('.roach-input'),overlay=root.querySelector('.roach-overlay'),card=root.querySelector('.roach-card'),tip=root.querySelector('.roach-tip'),stick=root.querySelector('.roach-stick'),thumb=stick.firstElementChild,dashButton=root.querySelector('.roach-dash');
 const sound=getSiteAudio(),audioOwner=new EventTarget(),audioSession=sound.connectGame(audioOwner);
 let audioContext,g,seed,owner=null,round=null,savePromise=null,last=0,accumulator=0,lastHud='',cameraRef,rafTime=0,stickId=null,lastStick=0;
 const ray=new Raycaster(),pointer=new Vector2(),point=new Vector3(),look=new Vector3(room.x,room.y+.18,0);
 const keys=new Set(),map={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]};
 function tone(type){if(setting(SOUND_KEY)==='true'||document.hidden)return;try{audioContext??=new AudioContext();if(audioContext.state!=='running')return;
  const oscillator=audioContext.createOscillator(),gain=audioContext.createGain(),now=audioContext.currentTime;
  oscillator.type='triangle';oscillator.frequency.setValueAtTime(type==='hit'?130:type==='warning'?330:640,now);oscillator.frequency.exponentialRampToValueAtTime(type==='hit'?70:990,now+.12);
  gain.gain.setValueAtTime(.035,now);gain.gain.exponentialRampToValueAtTime(.001,now+.18);oscillator.connect(gain).connect(audioContext.destination);oscillator.start();oscillator.stop(now+.19);
 }catch{}}
 function phase(value){g.state=value;onGamePhase(value==='over'?'ended':value);audioSession.update(value==='ready'?'menu':value,null,g.level);}
 function reset(){seed=crypto.getRandomValues(new Uint32Array(1))[0];g=new RoachGame(seed);owner=null;round=null;savePromise=null;last=0;accumulator=0;lastHud='';keys.clear();phase('ready');showCard();}
 function showCard(){overlay.hidden=false;const best=Number(setting('buggo.roach.best')||0);
  if(g.state==='ready')card.innerHTML=`<p class="roach-kicker">BUGGO HOUSE · PHÒNG ĂN</p><img src="/assets/rooms/ninja-cat.webp" alt="Nhân vật gián BugGO"><h1>Gián sinh tồn</h1><p>Nhặt thức ăn, lướt né chiếc dép và sống sót trong ${ROACH_CONFIG.seconds} giây!</p><p class="roach-help">WASD / phím mũi tên hoặc chạm mặt đất để chạy.<br>Space hoặc nút ⚡ để Dash khi dép sắp rơi.</p><button class="button button-primary" data-roach="start">${icon('play')} Chơi ngay</button>`;
  if(g.state==='paused')card.innerHTML=`<h2>Tạm dừng</h2><p>Đàn gián đang chờ bạn.</p><button class="button button-primary" data-roach="resume">${icon('play')} Chơi tiếp</button><button class="button button-quiet" data-roach="restart">${icon('replay')} Chơi lại</button><button class="button button-quiet" data-roach="home">${icon('home')} Về ngôi nhà</button>`;
  if(g.state==='over')card.innerHTML=`<p class="roach-kicker">${g.life?'HOÀN THÀNH CHUYẾN ĐI':'HẾT MẠNG RỒI!'}</p><img src="/assets/rooms/ninja-cat.webp" alt="Nhân vật gián BugGO"><h2>${g.score.toLocaleString('vi-VN')} điểm</h2><p>Kỷ lục trên máy: ${best}</p><p>Lv.${g.level} · ${g.collected} thức ăn · ${g.bestDodge} lần né liên tiếp</p><p data-save role="status">${owner?'Đang lưu điểm…':'Chơi khách · điểm lưu trên thiết bị'}</p><div class="roach-actions"><button class="button button-quiet" data-roach="home" aria-label="Về ngôi nhà">${icon('home')}</button><button class="button button-primary" data-roach="restart">${icon('replay')} Chơi lại</button><button class="button button-quiet" data-roach="ranking" aria-label="Bảng xếp hạng Gián">${icon('trophy')}</button></div>`;
  card.focus({preventScroll:true});
 }
 async function start(){try{audioContext??=new AudioContext();void audioContext.resume();}catch{}phase('starting');card.innerHTML='<p>Đang chuẩn bị căn phòng…</p>';owner=getUser()?.id??null;
  try{if(owner){const result=await api('rounds','POST',{gameId:ROACH_GAME,rules:ROACH_RULES,seed});round=result.id;seed=result.seed;g=new RoachGame(seed);}}catch{owner=null;round=null;}
  if(disposed||signal.aborted)return;phase('playing');overlay.hidden=true;input.focus();last=0;tip.textContent='Tìm thức ăn · Né vùng đỏ trước khi dép rơi!';
 }
 function pause(){if(g.state!=='playing')return;g.command({kind:'move',x:0,z:0});keys.clear();phase('paused');showCard();}
 async function finish(){const current=g;setting('buggo.roach.best',Math.max(Number(setting('buggo.roach.best')||0),g.score));phase('over');showCard();
  if(round&&owner===getUser()?.id)try{const saved=await api('scores','POST',{id:round,trace:g.trace});if(g===current&&!disposed){const el=card.querySelector('[data-save]');if(el)el.textContent=`Đã lưu online · hạng ${saved.rank??'—'}`;}}
  catch(error){if(g===current&&!disposed){const el=card.querySelector('[data-save]');if(el)el.textContent=error.message;}}
 }
 async function ranking(){card.innerHTML='<h2>Bảng xếp hạng Gián</h2><p data-rank>Đang tải…</p><button class="button button-primary" data-roach="result">Quay lại kết quả</button>';
  const target=card.querySelector('[data-rank]');try{const result=await api(`leaderboard?game=${ROACH_GAME}&rules=${ROACH_RULES}&period=all`);
   if(target.isConnected)target.innerHTML=result.entries.length?`<ol class="roach-ranks">${result.entries.map(entry=>`<li><b>${entry.rank}</b>${avatar(entry.name,entry.avatar,entry.avatarUrl)}<span>${safe(entry.name)}</span><strong>${entry.score}</strong></li>`).join('')}</ol>`:'Chưa có điểm online.';
  }catch(error){if(target.isConnected)target.textContent=error.message;}}
 root.addEventListener('click',event=>{switch(event.target.closest('[data-roach]')?.dataset.roach){
  case'start':void start();break;case'resume':phase('playing');overlay.hidden=true;last=0;input.focus();break;
  case'restart':reset();void start();break;case'home':onReturnHome();break;
  case'dash':g.command({kind:'dash'});break;case'ranking':void ranking();break;case'result':showCard();break;
 }},opts);
 function movement(){let x=0,z=0;for(const key of keys){x+=map[key][0];z+=map[key][1];}g.command({kind:'move',x:Math.sign(x),z:Math.sign(z)});}
 window.addEventListener('keydown',event=>{if(event.code==='Escape'){pause();return;}if(g.state!=='playing'||event.repeat||event.ctrlKey||event.metaKey)return;
  if(map[event.code]){event.preventDefault();keys.add(event.code);movement();}if(event.code==='Space'){event.preventDefault();g.command({kind:'dash'});}},opts);
 window.addEventListener('keyup',event=>{if(keys.delete(event.code))movement();},opts);
 window.addEventListener('blur',pause,opts);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();},opts);
 input.addEventListener('pointerdown',event=>{if(g.state!=='playing'||!cameraRef)return;const rect=input.getBoundingClientRect();pointer.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);
  ray.setFromCamera(pointer,cameraRef);const hit=ray.intersectObject(floor)[0];if(hit){point.copy(hit.point);world.worldToLocal(point);if(validRoachPoint(point,.5))g.command({kind:'target',x:point.x,z:point.z});}},opts);
 function steer(event){const rect=stick.getBoundingClientRect(),x=event.clientX-rect.left-rect.width/2,z=event.clientY-rect.top-rect.height/2,length=Math.max(35,Math.hypot(x,z));
  thumb.style.transform=`translate(${x/length*30}px,${z/length*30}px)`;if(performance.now()-lastStick>65){g.command({kind:'move',x:x/length,z:z/length});lastStick=performance.now();}}
 stick.addEventListener('pointerdown',event=>{event.preventDefault();stickId=event.pointerId;stick.setPointerCapture(event.pointerId);steer(event);},opts);
 stick.addEventListener('pointermove',event=>{if(event.pointerId===stickId)steer(event);},opts);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(type,()=>{stickId=null;thumb.style.transform='';g.command({kind:'move',x:0,z:0});},opts);
 function burst(x,z){for(const particle of particles.filter(item=>!item.life).slice(0,9)){particle.life=.6;particle.mesh.visible=true;particle.mesh.position.set(x,.9,z);
  particle.vx=(Math.random()-.5)*3;particle.vz=(Math.random()-.5)*3;}}
 const stop=view.beginMiniGame(world,(now,camera,canvas)=>{
  cameraRef=camera;const dt=last?Math.min(1,(now-last)/1000):0;last=now;rafTime+=dt;
  if(g.state==='playing'){
   accumulator+=dt;while(accumulator>=ROACH_CONFIG.step&&g.state==='playing'){g.step();accumulator-=ROACH_CONFIG.step;}
   for(const event of g.events.splice(0)){tone(event.type);burst(event.x,event.z);
    if(event.type==='food')tip.textContent=`+${event.value} điểm · ${g.collected} thức ăn`;
    if(event.type==='warning')tip.textContent='Dép sắp rơi! Hãy chạy khỏi vùng đỏ!';
    if(event.type==='perfect')tip.textContent=`PERFECT DODGE · +${event.value}`;
    if(event.type==='level')tip.textContent=`Lên Lv.${g.level}!`;
   }
   audioSession.update('playing',null,g.level);
   if(g.state==='over'&&!savePromise)savePromise=finish();
  }
  const p=g.player,wide=canvas.clientWidth/canvas.clientHeight,zoom=wide<1?20:15;
  const target=new Vector3(room.x+p.x*.12,room.y+.18,p.z*.12);look.lerp(target,1-Math.exp(-dt*5));
  camera.fov=48;camera.position.set(look.x,room.y+.18+zoom*.12,look.z+zoom*.12*.65);camera.lookAt(look);camera.updateProjectionMatrix();
  player.position.set(p.x,0,p.z);player.rotation.y=p.angle;player.scale.setScalar(1+g.level*.035);
  head.material=mat(ROACH_CONFIG.colors[g.level-1]);abdomen.material=mat(g.level>=6?ROACH_CONFIG.colors[g.level-1]:0x955536);
  for(let i=0;i<legs.length;i++)legs[i].rotation.x=g.state==='playing'?Math.sin(rafTime*18+i)*Math.min(.5,Math.hypot(p.vx,p.vz)*.12):0;
  foodPool.forEach((mesh,index)=>{const food=g.food[index];mesh.visible=!!food;if(!food)return;const spec=ROACH_CONFIG.food[food.type],size=food.type>=7?.48:.24+food.type*.024;
   mesh.position.set(food.x,size+Math.max(0,1-(g.time-food.born)*2)*2,food.z);mesh.children[0].material=mat(spec[2]);mesh.children[0].scale.setScalar(size);if(food.type>=7)mesh.rotation.y=rafTime;});
  hazardPool.forEach(({group,ring,slipper},index)=>{const hazard=g.hazards[index];group.visible=!!hazard;if(!hazard)return;
   group.position.set(hazard.x,0,hazard.z);ring.scale.setScalar(hazard.r*(.9+Math.sin(rafTime*12)*.1));
   slipper.position.y=hazard.resolved?Math.max(.28,2.8-(hazard.age-ROACH_CONFIG.hazardWarning)*14):2.8;slipper.visible=hazard.age>=ROACH_CONFIG.hazardWarning-.18;});
  if(g.state==='playing')for(const particle of particles)if(particle.life>0){particle.life-=dt;particle.mesh.position.x+=particle.vx*dt;
   particle.mesh.position.z+=particle.vz*dt;particle.mesh.position.y+=dt;particle.mesh.scale.setScalar(Math.max(0,particle.life)*.2);if(particle.life<=0)particle.mesh.visible=false;}
  const hud=[g.score,g.life,Math.ceil(g.remaining),g.level,g.collected,Math.ceil(g.dashCooldown)].join('|');
  if(hud!==lastHud){lastHud=hud;root.querySelector('[data-score]').textContent=g.score;root.querySelector('[data-life]').textContent='♥'.repeat(g.life)+'♡'.repeat(ROACH_CONFIG.life-g.life);
   root.querySelector('[data-time]').textContent=Math.ceil(g.remaining)+'s';root.querySelector('[data-level]').textContent='Lv.'+g.level;
   root.querySelector('[data-food]').textContent=g.collected+' thức ăn';dashButton.disabled=g.state!=='playing'||g.dashCooldown>0;
   dashButton.querySelector('small').textContent=g.dashCooldown>0?Math.ceil(g.dashCooldown)+'s':'Dash';}
 });
 reset();
 function dispose(){if(disposed)return;disposed=true;abort.abort();stop();for(const geometry of Object.values(geo))geometry.dispose();
  for(const material of materials.values())material.dispose();void audioContext?.close();sound.detach(audioOwner);host.replaceChildren();}
 return Object.assign(dispose,{pause});
}
