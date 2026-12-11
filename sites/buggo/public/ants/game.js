import {skinForestPanel,clearForestPanel} from '../framework/forest-panels.js';
import {createForestResult} from '../framework/forest-game-over.js';
import {Group,Mesh,SphereGeometry,BoxGeometry,CylinderGeometry,CircleGeometry,MeshStandardMaterial,Raycaster,Vector2,Vector3} from '../house/vendor.js';
import {Colony,CONFIG,ANT_RULES,ANT_GAME,NEST_CONFIG,hazardActive,hazardThreat,route} from './engine.js';
import {avatar,icon,safe,setting} from '../ui.js';
import {getSiteAudio,AUDIO_STATE,SOUND_KEY} from '../audio/audio-manager.js';
import {SharedGameHUD,createSharedGameHUD} from '../framework/shared-game-hud.js';
import {createColonyArt} from './scene-art.js';
import {MeshBasicMaterial,RingGeometry} from '../house/vendor.js';

export function mountColony(host,view,{signal,onReturnHome,onGamePhase,api,getUser}){
 if(!view){host.innerHTML='<p>Game kiến cần WebGL. Hãy bật tăng tốc đồ họa rồi mở lại ngôi nhà.</p>';return ()=>{};}
 const abort=new AbortController(),opts={signal:abort.signal};signal.addEventListener('abort',()=>dispose(),{once:true});
 const world=new Group();world.position.set(4.25,3.85,0);world.scale.setScalar(.12);
 const geo={sphere:new SphereGeometry(1,12,8),box:new BoxGeometry(1,1,1),disc:new CircleGeometry(1,24),cylinder:new CylinderGeometry(1,1,1,16)};
 const materials=new Map();
 const dangerMaterial=new MeshBasicMaterial({color:0xff5945,transparent:true,opacity:.25,depthWrite:false,side:2});materials.set('danger',dangerMaterial);
 const dangerRimMaterial=new MeshBasicMaterial({color:0xff8062,transparent:true,opacity:.85,depthWrite:false,side:2});materials.set('danger-rim',dangerRimMaterial);geo.dangerRing=new RingGeometry(.96,1,40);
 const mat=color=>{if(!materials.has(color))materials.set(color,new MeshStandardMaterial({color,roughness:.48}));return materials.get(color);};
 function shape(parent,type,color,x,y,z,sx=1,sy=sx,sz=sx){const m=new Mesh(geo[type],mat(color));m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m;}
 const art=createColonyArt(world,{shape,geo,mat,config:CONFIG});
 const floor=art.floor;
 for(const t of CONFIG.terrain){const m=shape(world,'disc',t.type==='water'?0x88bfce:0x826547,t.x,.015,t.z,t.r,t.r,1);m.rotation.x=-Math.PI/2;}
 const nest=new Group();nest.position.set(0,0,9);world.add(nest);
 const base=shape(nest,'sphere',0xa67746,0,-.5,0,1.6,.1,1.4);nest.visible=false;
 for(let i=0;i<6;i++){const s=shape(nest,'sphere',0xba8b50,Math.sin(i)*1.8,.1,Math.cos(i)*1.8,.55,.45,.55);s.userData.threshold=i+4;}
 function ant(){const g=new Group(),body=shape(g,'sphere',0xba542b,0,.42,-.48,.34,.33,.48);shape(g,'sphere',0xe77738,0,.44,0,.25,.27,.31);const head=shape(g,'sphere',0xed8647,0,.7,.4,.49,.44,.43);
  for(const x of [-.23,.23]){shape(g,'sphere',0xfff8e4,x,.91,.69,.22,.24,.15);shape(g,'sphere',0x35241d,x,.96,.81,.11,.14,.065);shape(g,'sphere',0xffffff,x-.035,1.02,.86,.038,.04,.026);const feeler=shape(g,'cylinder',0xba542b,x,1.16,.36,.037,.4,.037);feeler.rotation.z=x>0?-.5:.5;shape(g,'sphere',0xba542b,x*1.55,1.34,.36,.09,.085,.085);}
  shape(g,'sphere',0x7a3427,0,.58,.85,.2,.07,.035);
  const legs=[];for(let i=0;i<6;i++){const side=i%2?1:-1,pivot=new Group();pivot.position.set(side*.22,.4,-.35+Math.floor(i/2)*.3);g.add(pivot);const l=shape(pivot,'cylinder',0x823f29,side*.2,-.08,0,.045,.48,.045);l.rotation.z=side*.95;const joint=shape(pivot,'sphere',0xa95630,side*.39,-.22,0,.07);const foot=shape(pivot,'cylinder',0x823f29,side*.48,-.3,.05,.04,.28,.04);foot.rotation.z=-side*.55;legs.push(pivot);}
  const feelers=g.children.filter(node=>node.geometry===geo.cylinder),mouth=g.children.find(node=>node.geometry===geo.sphere&&node.scale.y===.07);art.shadow(g,0,0,.65);
  const crown=shape(g,'sphere',0xffd33c,0,1.03,.4,.16,.12,.16);g.userData={legs,head,body,crown,feelers,mouth};return g;}
 const antPool=Array.from({length:30},()=>{const g=ant();world.add(g);return g;});
 const goldHalo=new MeshStandardMaterial({color:0xffda56,emissive:0xffad21,emissiveIntensity:1.1,transparent:true,opacity:.28,depthWrite:false});materials.set('gold-halo',goldHalo);
 const foodPool=Array.from({length:48},()=>{const g=new Group();shape(g,'sphere',0xffffff,0,0,0);const halo=new Mesh(geo.sphere,goldHalo);halo.visible=false;g.add(halo);g.userData.types=CONFIG.food.map((_,i)=>{const model=art.foodModel(i);g.add(model);return model;});world.add(g);return g;});
 const guideMaterial=new MeshBasicMaterial({color:0x9cda62,transparent:true,opacity:.7,depthWrite:false});materials.set('guide',guideMaterial);
 const guides=Array.from({length:32},()=>{const m=new Mesh(geo.disc,guideMaterial);m.rotation.x=-Math.PI/2;m.scale.setScalar(.09);world.add(m);return m;});
 const safeRing=new Mesh(geo.dangerRing,guideMaterial);safeRing.rotation.x=-Math.PI/2;safeRing.position.set(0,.025,9);safeRing.scale.setScalar(NEST_CONFIG.safeRadius);world.add(safeRing);
 const protection=new Mesh(geo.dangerRing,guideMaterial);protection.rotation.x=-Math.PI/2;protection.scale.setScalar(.85);world.add(protection);
 const rainMaterial=new MeshBasicMaterial({color:0x9cceeb,transparent:true,opacity:.45,depthWrite:false});materials.set('rain',rainMaterial);
 const rainDrops=Array.from({length:32},(_,i)=>{const m=new Mesh(geo.box,rainMaterial);m.scale.set(.025,.32,.025);m.position.set(Math.sin(i*2.4)*10,0,Math.cos(i*2.4)*10);world.add(m);return m;});
 function enemyModel(kind){
  const m=new Group();
  if(kind===3)return ant();
  if(kind===4){shape(m,'box',0xd7b88c,0,.5,0,1.1,.6,2);for(let i=0;i<5;i++)shape(m,'sphere',0xe8c99d,-.43+i*.2,.52,1,.14,.25,.3);return m;}
  shape(m,'sphere',[0x9a674d,0xa77539,0x84ad4c][kind],0,.5,-.15,.6,.45,kind===1?.9:.6);
  shape(m,'sphere',kind===2?0x9ac45e:0xbc7646,0,.65,.55,.5,.45,.45);
  for(const x of [-.24,.24]){shape(m,'sphere',0xfff5d5,x,.8,.86,.23,.26,.13);shape(m,'sphere',0x30241f,x,.82,.98,.11,.15,.04);}
  for(let i=0;i<(kind===0?8:6);i++){const l=shape(m,'cylinder',0x82502f,(i%2?1:-1)*.6,.25,-.6+Math.floor(i/2)*.4,.055,.85,.055);l.rotation.z=(i%2?1:-1)*1.1;}
  if(kind===2){shape(m,'sphere',0x84ad4c,0,.4,-1,.25,.25,.9);shape(m,'sphere',0xf6899b,0,.35,1.7,.13,.07,1);}
  return m;
 }
 const dangerPool=Array.from({length:12},()=>{const g=new Group(),ring=shape(g,'disc',0xf16c4f,0,.025,0,1.4,1.4,1);ring.material=dangerMaterial;ring.rotation.x=-Math.PI/2;const rim=new Mesh(geo.dangerRing,dangerRimMaterial);rim.position.z=.005;ring.add(rim);const models=Array.from({length:5},(_,i)=>enemyModel(i));for(const m of models)g.add(m);g.userData={ring,models};world.add(g);return g;});
 const particles=Array.from({length:50},()=>{const m=shape(world,'sphere',0xffdf65,0,0,0,.1);m.visible=false;return {m,life:0,maxLife:0,size:.18,vx:0,vz:0};});
 let g,seed,round=null,owner=null,savePromise=null,disposed=false,last=0,accumulator=0,lastHud='',lastState='',cameraRef,canvasRef,rafTime=0,audioContext;
 const ray=new Raycaster(),pointer=new Vector2(),point=new Vector3(),look=new Vector3();
 host.innerHTML=`<section class="ant-game" aria-label="Kiến vận chuyển"><div class="ant-input" tabindex="0" aria-label="WASD hoặc chạm sàn để di chuyển"></div><div class="ant-hud">${SharedGameHUD({score:0,resources:[{kind:'life',value:3},{kind:'colony',value:1}],timer:{timeRemaining:CONFIG.seconds,waveDuration:CONFIG.seconds,indicatorKind:'level',currentLevel:1},actions:'<span class="buggo-hud-level" data-event hidden></span>'})}</div><div class="ant-labels"></div><p class="ant-tip" role="status"></p><button class="ant-stick" aria-label="Cần điều khiển"><span></span></button><div class="ant-skills">${CONFIG.skills.map((s,i)=>`<button data-skill="${i}" title="${s[0]}">${['⚡','💪','🛡','❄','×2','🧲','+🐜'][i]}<small>${s[0]}</small></button>`).join('')}</div><div class="ant-overlay"><div class="ant-card" role="dialog" aria-modal="true" tabindex="-1"></div></div></section>`;
 const root=host.firstElementChild,input=root.querySelector('.ant-input'),overlay=root.querySelector('.ant-overlay'),card=root.querySelector('.ant-card'),tip=root.querySelector('.ant-tip'),labels=root.querySelector('.ant-labels'),stick=root.querySelector('.ant-stick'),thumb=stick.firstElementChild;
 const objective=document.createElement('div');objective.className='ant-objective';objective.innerHTML='<b data-phase></b><span data-carry></span><div class="ant-nest-progress" role="progressbar" aria-label="Phát triển tổ" aria-valuemin="0" aria-valuemax="100"><i></i></div><small data-growth></small>';root.append(objective);let tutorialSeen=setting('buggo.ants.tutorial.v2')==='done',tipUntil=0,hitTime=0,lastObjective='',guidePath=[],guideAt=-1;
 function notify(text,seconds=3){tip.textContent=text;tipUntil=g.time+seconds;}
 root.querySelectorAll('[data-skill]').forEach((b,i)=>{b.title=CONFIG.skills[i][0]+' · '+NEST_CONFIG.skillHelp[i];b.setAttribute('aria-label',b.title);});
 const gameHud=createSharedGameHUD(root.querySelector('[data-shared-game-hud]'),{reducedMotion:()=>matchMedia('(prefers-reduced-motion: reduce)').matches}),reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 root.querySelector('[data-defender-time]').setAttribute('data-time','');
 const foodLabels=Array.from({length:48},()=>{const e=document.createElement('span');e.className='ant-food-label';labels.append(e);return e;});
 const sound=getSiteAudio(),audioOwner=new EventTarget(),audioSession=sound.connectGame(audioOwner);
 const resultUI=createForestResult({root,card,overlay,gameKey:'ant',signal:abort.signal,reduced:()=>reducedMotion.matches,onRestart:()=>{reset();void start();},onExit:onReturnHome,onRanking:()=>{resultUI.hide();void ranking();},onExtra:()=>{resultUI.hide();void ranking();},beforeAction:action=>action==='exit'?savePromise:undefined});
 function tone(type){if(setting(SOUND_KEY)==='true'||document.hidden)return;try{audioContext??=new AudioContext();if(audioContext.state!=='running')return;const o=audioContext.createOscillator(),v=audioContext.createGain();o.connect(v);v.connect(audioContext.destination);o.frequency.setValueAtTime(type==='hit'?140:type==='warning'?280:680,audioContext.currentTime);o.frequency.exponentialRampToValueAtTime(type==='hit'?70:1100,audioContext.currentTime+.12);v.gain.setValueAtTime(.035,audioContext.currentTime);v.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+.17);o.start();o.stop(audioContext.currentTime+.18);}catch{}}
 function state(s){g.state=s;onGamePhase(s==='over'?'ended':s);audioSession.update(s==='ready'?'menu':s,null,1);}
 function reset(){seed=crypto.getRandomValues(new Uint32Array(1))[0];g=new Colony(seed);round=null;owner=null;savePromise=null;accumulator=0;last=0;lastState='';lastHud='';lastObjective='';tipUntil=0;hitTime=0;for(const p of particles){p.life=0;p.m.visible=false;}gameHud.reset({score:0,life:3,colony:1});clearControls();state('ready');showCard();}
 function showCard(){clearForestPanel(card,overlay);resultUI.hide();overlay.hidden=false;const best=Number(setting('buggo.ants.best')||0);
  if(g.state==='ready')card.innerHTML=`<h1>Kiến vận chuyển</h1><p>Xây tổ kiến trong 120 giây!</p><p class="ant-help">WASD / phím mũi tên hoặc chạm sàn để đi.<br>Nhặt thức ăn rồi mang về vòng tổ xanh để ghi điểm.<br>Đồ lớn cần đồng đội và di chuyển chậm hơn.<br>Space dùng kỹ năng sẵn sàng. Vùng đỏ báo trước khi gây sát thương.</p><button class="button button-primary" data-ant="start">${icon('play')} Chơi ngay · ${CONFIG.seconds} giây</button>`;
  if(g.state==='paused')card.innerHTML=`<h2>Tạm dừng</h2><p>Đàn kiến đang đợi bạn.</p><button class="button button-primary" data-ant="resume">${icon('play')} Chơi tiếp</button><button class="button button-quiet" data-ant="restart">${icon('replay')} Chơi lại</button><button class="button button-quiet" data-ant="home">${icon('home')} Về ngôi nhà</button>`;
  if(g.state==='over'){resultUI.show({score:g.score,metricText:g.delivered+' THỨC ĂN'});const details=document.createElement('p');details.className='ant-result-details';details.textContent=`Tổ Lv.${g.level} · Thưởng bảo toàn: +${g.endBonus} · ${Math.round(g.time)}/120 giây`;card.querySelector('.forest-result-summary').append(details);}
  skinForestPanel(card,overlay,{gameKey:'ant',mode:g.state});card.focus({preventScroll:true});
 }
 async function start(){try{audioContext??=new AudioContext();void audioContext.resume();}catch{}state('starting');card.innerHTML='<p>Đang chuẩn bị đàn kiến…</p>';const current=g;owner=getUser()?.id??null;
  try{if(owner){const result=await api('rounds','POST',{gameId:ANT_GAME,rules:ANT_RULES,seed});round=result.id;seed=result.seed;g=new Colony(seed);}}catch{owner=null;round=null;}
  if(disposed||signal.aborted)return;state('playing');overlay.hidden=true;input.focus();last=0;notify(tutorialSeen?'Nhặt thức ăn · mang về tổ để ghi điểm':'Đi đến hạt cơm gần tổ để nhặt · 12 giây đầu an toàn',4);
 }
 function pause(){if(g.state!=='playing')return;g.command({kind:'move',x:0,z:0});clearControls();state('paused');showCard();}
 async function finish(){const current=g;setting('buggo.ants.best',Math.max(Number(setting('buggo.ants.best')||0),g.score));state('over');showCard();if(round&&owner===getUser()?.id){try{const saved=await submitScore(current);if(g===current&&!disposed){const e=card.querySelector('[data-save]');if(e)e.textContent=`Đã lưu online · hạng ${saved.rank??'—'}`;}}catch(e){if(g===current&&!disposed){const el=card.querySelector('[data-save]');if(el)el.textContent=e.message;}}}}
 async function ranking(){card.innerHTML='<h2>Bảng xếp hạng kiến</h2><p data-rank>Đang tải…</p><button class="button button-primary" data-ant="result">Quay lại kết quả</button>';const target=card.querySelector('[data-rank]');try{const r=await api(`leaderboard?game=${ANT_GAME}&rules=${ANT_RULES}&period=all`);if(target.isConnected)target.innerHTML=r.entries.length?`<ol class="ant-rank-list">${r.entries.map(e=>`<li><b>${e.rank}</b>${avatar(e.name,e.avatar,e.avatarUrl)}<span>${safe(e.name)}</span><strong>${e.score}</strong></li>`).join('')}</ol>`:'Chưa có điểm online.';}catch(e){if(target.isConnected)target.textContent=e.message;}}
 root.addEventListener('click',e=>{const s=e.target.closest('[data-skill]');if(s){g.command({kind:'skill',index:Number(s.dataset.skill)});return;}switch(e.target.closest('[data-ant]')?.dataset.ant){case'start':void start();break;case'resume':state('playing');overlay.hidden=true;last=0;input.focus();break;case'restart':reset();void start();break;case'home':case'exit':onReturnHome();break;case'ranking':void ranking();break;case'result':showCard();break;}},opts);
 const keys=new Set(),map={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]};
 function movement(){let x=0,z=0;for(const k of keys){x+=map[k][0];z+=map[k][1];}g.command({kind:'move',x:Math.sign(x),z:Math.sign(z)});}
 window.addEventListener('keydown',e=>{if(e.code==='Escape'){pause();return;}if(g.state!=='playing'||e.repeat||e.ctrlKey||e.metaKey)return;if(map[e.code]){e.preventDefault();keys.add(e.code);movement();}if(e.code==='Space'){e.preventDefault();const i=CONFIG.skills.findIndex((s,i)=>g.level>=s[1]&&!g.cooldowns[i]);if(i>=0)g.command({kind:'skill',index:i});}},opts);
 window.addEventListener('keyup',e=>{if(keys.delete(e.code))movement();},opts);window.addEventListener('blur',pause,opts);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();},opts);
 input.addEventListener('pointerdown',e=>{if(g.state!=='playing'||!cameraRef)return;const r=input.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,cameraRef);const hit=ray.intersectObject(floor)[0];if(hit){point.copy(hit.point);world.worldToLocal(point);g.command({kind:'target',x:Math.max(-11.3,Math.min(11.3,point.x)),z:Math.max(-11.3,Math.min(11.3,point.z))});}},opts);
 let stickId=null,lastStick=0;
 function clearControls(){keys.clear();if(stickId!==null&&stick.hasPointerCapture(stickId))stick.releasePointerCapture(stickId);stickId=null;thumb.style.transform='';}
 function steer(e){const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2,d=Math.max(35,Math.hypot(x,z));thumb.style.transform=`translate(${x/d*30}px,${z/d*30}px)`;if(performance.now()-lastStick>65){g.command({kind:'move',x:x/d,z:z/d});lastStick=performance.now();}}
 stick.addEventListener('pointerdown',e=>{e.preventDefault();stickId=e.pointerId;stick.setPointerCapture(e.pointerId);steer(e);},opts);stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId)steer(e);},opts);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(type,()=>{stickId=null;thumb.style.transform='';g.command({kind:'move',x:0,z:0});},opts);
 function burst(x,z,impact=false){const duration=impact?.4:.65;for(const p of particles.filter(p=>!p.life).slice(0,impact?8:12)){p.life=duration;p.maxLife=duration;p.size=impact?.3:.18;p.m.material=mat(impact?0xff8a36:0xffdf65);p.m.visible=true;p.m.position.set(x,.8,z);p.vx=(Math.random()-.5)*4;p.vz=(Math.random()-.5)*4;}}
 const stop=view.beginMiniGame(world,(now,camera,canvas)=>{
  cameraRef=camera;canvasRef=canvas;const dt=last?Math.min(.25,(now-last)/1000):0;last=now;if(g.state==='playing'){rafTime+=dt;hitTime=Math.max(0,hitTime-dt);}
  if(g.state==='playing'){accumulator+=dt;while(accumulator>=CONFIG.step&&g.state==='playing'){g.step();accumulator-=CONFIG.step;}let soundBudget=3;for(const e of g.events.splice(0)){if(e.type!=='bump'&&soundBudget>0){tone(e.type);soundBudget--;}if(e.type==='bump'){if(!reducedMotion.matches)burst(e.x,e.z,true);}else if(['deposit','level','hit','skill'].includes(e.type))burst(e.x,e.z,e.type==='hit');
   if(e.type==='deposit'){notify(`+${e.value} điểm · Giao trong 8 giây để nối combo ×${g.combo}`);if(g.delivered&&!tutorialSeen){tutorialSeen=true;setting('buggo.ants.tutorial.v2','done');}}
   if(e.type==='pickup'&&!tutorialSeen)notify('Đã nhặt! Mang thức ăn về vòng tổ xanh',4);
   if(e.type==='level')notify(`Tổ Lv.${g.level}! Kỹ năng mới ở phía dưới · Space để dùng`,4);
   if(e.type==='warning')notify('Vùng đỏ sắp nguy hiểm · Rời khỏi vòng trước 1,35 giây',2);
   if(e.type==='hit'){hitTime=.4;clearControls();notify(`${NEST_CONFIG.enemies[e.value]} tấn công! Đã về tổ · Bảo vệ 3 giây`,3);}
   if(e.type==='blocked')notify('Điểm đến có cảnh báo hoặc bị chặn · Chọn đường khác');
   if(e.type==='skill')notify(CONFIG.skills[e.value][0]+' · '+NEST_CONFIG.skillHelp[e.value]);
   if(e.type==='shield')notify('Khiên đã chặn đòn!');
   if(e.type==='team')notify(`Thức ăn lớn cần ${e.value} kiến · Giao đồ nhỏ để mở đồng đội`);
   if(e.type==='phase')notify(NEST_CONFIG.phases[e.value-1].goal,4);
  }audioSession.update('playing',g.rain?{phase:'BONUS_RAIN',age:(5-g.rain)*60}:null,1);}
  if(g.state==='over'&&!savePromise)savePromise=finish();
  const hero=g.ants[0],wide=canvas.clientWidth/canvas.clientHeight,zoom=wide<1?20:15;
  const target=new Vector3(4.25+hero.x*.12,3.85,hero.z*.12);look.lerp(target,1-Math.exp(-dt*5));camera.fov=48;camera.position.set(look.x,3.85+zoom*.12,look.z+zoom*.12*.65);camera.lookAt(look);camera.updateProjectionMatrix();
  antPool.forEach((m,i)=>{const a=g.ants[i];m.visible=!!a;if(!a)return;const baseScale=i===0?1.15+g.level*.015:.85,progress=a.bump>0?1-a.bump/.24:0,pulse=g.state==='playing'&&!reducedMotion.matches?Math.sin(progress*Math.PI):0;m.position.set(a.x,pulse*.22,a.z);m.rotation.x=pulse*.16;m.rotation.y=a.angle;m.scale.set(baseScale*(1-pulse*.16),baseScale*(1+pulse*.12),baseScale*(1-pulse*.16));m.userData.crown.visible=i===0;m.userData.head.material=mat(a.bump>0?0xffa43a:i===0?CONFIG.colors[g.level-1]:0xed8647);m.userData.legs.forEach((l,j)=>l.rotation.x=g.state==='playing'?Math.sin(g.time*18+j)*Math.min(.5,Math.hypot(a.vx,a.vz)*.12):0);});
  art.update(g.time,Math.hypot(hero.x,hero.z-9)<3,g.delivered);root.classList.toggle('ant-hit',hitTime>0);
  if(!reducedMotion.matches)antPool.forEach((model,i)=>{const a=g.ants[i];if(!a)return;const moving=Math.min(1,Math.hypot(a.vx,a.vz)/3),carry=['Transport','Collect','Assist'].includes(a.state);model.userData.body.rotation.x=Math.sin(g.time*8+i)*.045;model.userData.feelers.forEach((f,j)=>f.rotation.x=Math.sin(g.time*5+j+i)*.16);if(model.userData.mouth)model.userData.mouth.scale.y=.07+(carry?.055:0)+Math.sin(g.time*7)*.008;model.position.y+=Math.abs(Math.sin(g.time*18+i))*.035*moving;});
  foodPool.forEach((m,i)=>{const f=g.food[i];m.visible=!!f;foodLabels[i].hidden=true;if(!f)return;const spec=CONFIG.food[f.type],size=.2+Math.sqrt(spec[2])*.18;
   m.children[0].visible=false;m.userData.types.forEach((model,type)=>{model.visible=type===f.type;if(model.visible)model.scale.setScalar(size);});m.children[1].visible=f.type>=7||(!tutorialSeen&&f.intro&&f.type===2);if(m.children[1].visible)m.children[1].scale.setScalar(size*(1.22+Math.sin(g.time*7)*.09));
   const captain=f.team.includes(hero.id)?hero:g.ants.find(a=>a.id===f.team[0]),antScale=captain===hero?1.15+g.level*.015:.85,cargoY=.75*antScale+m.userData.types[f.type].userData.halfHeight*size,lift=f.status==='carry'?1:f.status==='lift'?Math.min(1,f.lift/.35):0;
   const height=f.status==='ground'?size+Math.max(0,1-(g.time-f.born)*2)*3:size+(cargoY-size)*lift;
   m.position.set(f.x-(captain?Math.sin(captain.angle)*.4*antScale*lift:0),height+(f.status==='ground'&&!reducedMotion.matches?Math.sin(g.time*3+f.id)*.035:0),f.z-(captain?Math.cos(captain.angle)*.4*antScale*lift:0));m.rotation.y=f.type>=7?g.time*.6:0;
  });
  dangerPool.forEach((m,i)=>{const e=g.enemies[i];m.visible=!!e&&hazardThreat(e);if(!m.visible)return;m.position.set(e.x,0,e.z);m.userData.ring.scale.setScalar(e.r);m.userData.models.forEach((model,k)=>{model.visible=k===e.kind&&(hazardActive(e)||k===4&&e.age>=NEST_CONFIG.warningSeconds-.2);model.position.y=k===4?Math.max(0,2-(e.age-NEST_CONFIG.warningSeconds+.2)*10):0;});});
  dangerMaterial.opacity=.2+(reducedMotion.matches?0:Math.sin(g.time*10)*.06);dangerMaterial.color.setHex(g.effects[3]>0?0x82cfe8:0xff5945);
  const carrying=g.carrying,objectiveKey=[g.phase,carrying?.id,g.level,g.xp,g.state,tutorialSeen].join('|');if(objectiveKey!==lastObjective){lastObjective=objectiveKey;root.dataset.phase=g.state;objective.querySelector('[data-phase]').textContent=`${g.phase}/3 · ${NEST_CONFIG.phases[g.phase-1].name}`;objective.querySelector('[data-carry]').textContent=carrying?'Đang mang: '+CONFIG.food[carrying.type][0]+(CONFIG.food[carrying.type][2]>1?' · Nặng':''):!tutorialSeen?'Nhặt hạt cơm sáng gần tổ':NEST_CONFIG.phases[g.phase-1].goal;objective.querySelector('i').style.transform=`scaleX(${g.nestProgress})`;objective.querySelector('[role=progressbar]').setAttribute('aria-valuenow',Math.round(g.nestProgress*100));objective.querySelector('[data-growth]').textContent=g.level<10?`${g.xp}/${CONFIG.xp[g.level]} dinh dưỡng · Tổ Lv.${g.level+1}`:'Tổ cấp tối đa';}
  const tutorialFood=!tutorialSeen&&!carrying?g.food.find(f=>f.intro&&f.type===2):null,destination=carrying?g.nest:tutorialFood;if(g.time-guideAt>.4||g.time<guideAt){guideAt=g.time;guidePath=destination?route(hero,destination,g.threats):[];}guides.forEach((m,i)=>{const p=(g.goal?hero.path:guidePath)[i];m.visible=g.state==='playing'&&!!p;if(p)m.position.set(p.x,.04,p.z);});protection.visible=g.invulnerable>0||g.effects[2]>0;protection.position.set(hero.x,.045,hero.z);
  rainDrops.forEach((m,i)=>{m.visible=g.state==='playing'&&g.rain>0&&!reducedMotion.matches;if(m.visible)m.position.y=5-((g.time*6+i*.47)%5);});
  base.scale.set(1.6+g.level*.06,.55,1.4+g.level*.05);nest.children.forEach(m=>{if(m.userData.threshold)m.visible=g.level>=m.userData.threshold;});
  if(g.state==='playing')for(const p of particles){if(p.life>0){p.life-=dt;p.m.position.x+=p.vx*dt;p.m.position.z+=p.vz*dt;p.m.position.y+=dt;p.m.scale.setScalar(Math.max(0,p.life/p.maxLife)*p.size);if(p.life<=0)p.m.visible=false;}}
  gameHud.update({score:g.score,resources:{life:g.life,colony:g.ants.length},timeRemaining:g.remaining,waveDuration:CONFIG.seconds,indicatorKind:'level',currentLevel:g.level},performance.now());
  const hud=[g.life,g.level,g.ants.length,Math.ceil(g.rain),Math.ceil(g.invasion),...g.cooldowns.map(Math.ceil)].join('|');
  tip.hidden=g.state!=='playing'||g.time>tipUntil;
  if(hud!==lastHud){lastHud=hud;const eventBadge=root.querySelector('[data-event]');eventBadge.hidden=!g.rain&&!g.invasion;eventBadge.textContent=g.rain?`MƯA · ${Math.ceil(g.rain)}s`:g.invasion?`XÂM LƯỢC · ${Math.ceil(g.invasion)}s`:'';root.querySelectorAll('[data-skill]').forEach((b,i)=>{b.disabled=g.state!=='playing'||g.level<CONFIG.skills[i][1]||g.cooldowns[i]>0;b.dataset.active=String(g.effects[i]>0);b.querySelector('small').textContent=g.level<CONFIG.skills[i][1]?'Lv.'+CONFIG.skills[i][1]:g.cooldowns[i]>0?Math.ceil(g.cooldowns[i])+'s':CONFIG.skills[i][0];});}
 });
 look.set(4.25,3.85,0);reset();
 function dispose(){if(disposed)return;disposed=true;abort.abort();stop();gameHud.dispose();art.dispose();for(const v of Object.values(geo))v.dispose();for(const m of materials.values())m.dispose();void audioContext?.close();sound.detach(audioOwner);sound.setArea(AUDIO_STATE.home);host.replaceChildren();}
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
 function resume(){if(!exitPaused)return;exitPaused=false;if(g.state!=='paused')return;state('playing');overlay.hidden=true;last=0;input.focus();}
 function saveAndExit(){
  const current=g;if(!getExitState().active)return Promise.resolve();
  const endTick=current.state==='over'?undefined:current.tick,key=endTick===undefined?'complete':JSON.stringify([endTick,current.trace]),cached=exitSaves.get(current);if(cached?.key===key)return cached.promise;
  const request=(async()=>{setting('buggo.ants.best',Math.max(Number(setting('buggo.ants.best')||0),current.score));if(endTick===undefined&&savePromise)await savePromise;await submitScore(current,endTick);})();
  exitSaves.set(current,{key,promise:request});void request.catch(()=>{if(exitSaves.get(current)?.promise===request)exitSaves.delete(current);});return request;
 }
 return Object.assign(dispose,{pause:exitPause,resume,getExitState,saveAndExit});
}
