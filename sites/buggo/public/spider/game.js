import {skinForestPanel,clearForestPanel} from '../framework/forest-panels.js';
import {Group,Vector3} from '../house/vendor.js';
import {adventureMap} from './adventure-map.js';
import {SpiderPuzzle,SPIDER_GAME,SPIDER_RULES} from './engine.js';
import {SPIDER_ROUND_SECONDS,SPIDER_WORLDS,loadChapter} from './levels.js';
import {createSimulationClock} from './simulation-clock.js';
import {createAdventureScene} from './game-scene.js';
import {createSpiderAudio} from './game-audio.js';
import {icon,setting,safe} from '../ui.js';
import {getSiteAudio} from '../audio/audio-manager.js';
import {houseRooms} from '../house/rooms.js';
import {SharedGameHUD,createSharedGameHUD} from '../framework/shared-game-hud.js';
import {createForestResult} from '../framework/forest-game-over.js';
import {skinSpiderVictory} from './victory-popup.js';
import {gameLoading} from '../framework/game-loading.js';
import {openSpiderRound} from './online-round.js';

const SAVE_KEY='buggo.spider.50-level.progress',PLAYED_KEY='buggo.spider.played';
const readProgress=()=>{try{const data=JSON.parse(setting(SAVE_KEY)||'{}'),stars=Array.from({length:50},(_,i)=>Math.max(0,Math.min(3,Number(data.stars?.[i])||0))),best=Array.from({length:50},(_,i)=>Number(data.best?.[i])||0);return {partialStars:Array.from({length:50},(_,i)=>Math.max(0,Math.min(3,Number(data.partialStars?.[i])||0))),unlocked:Math.max(1,Math.min(50,Math.floor(Number(data.unlocked)||1))),best,stars,completed:Boolean(data.completed||best[49]>0)};}catch{return {partialStars:Array(50).fill(0),unlocked:1,best:Array(50).fill(0),stars:Array(50).fill(0),completed:false};}};

export async function mountSpider(host,view,{signal,onReturnHome,onGamePhase,api,getUser}){
 if(!view){host.textContent='Game Nhện cần WebGL. Hãy bật tăng tốc đồ họa rồi thử lại.';return ()=>{};}
 const abort=new AbortController(),options={signal:abort.signal},reduced=matchMedia('(prefers-reduced-motion: reduce)');let disposed=false,stop=()=>{},loading=false,generation=0,starting=false,onlineRound=null,owner=null,onlineUnavailable=false,onlineError='';
 const developer=['localhost','127.0.0.1','[::1]'].includes(location.hostname)&&new URLSearchParams(location.search).get('developer')==='1';
 const room=houseRooms.find(item=>item.id==='jumping-box'),stage=new Group(),world=new Group();stage.add(world);world.position.set(room.x,room.y+.25,0);world.scale.setScalar(.52);
 const scene=createAdventureScene(world,view,[room.x,room.y+2,0]);
 const diagnostics=developer&&new URLSearchParams(location.search).get('physics')==='1'
  ? await import('./physics-debug.js') : null;
 if(signal.aborted){scene.dispose();return ()=>{};}
 const physicsDebug=diagnostics?.createPhysicsDebug(world);
 host.innerHTML=`<section class="spider-game" aria-label="Nhện giăng tơ"><div class="spider-input" tabindex="0" aria-label="Vuốt để cắt tơ; chạm bong bóng để làm vỡ"></div><div class="spider-hud">${SharedGameHUD({timer:{timeRemaining:20,waveDuration:20}})}</div><div class="silk-progress"><b></b><span aria-hidden="true">★★★</span></div><p class="spider-hint" role="status"></p><div class="spider-map" data-spider-map aria-label="Bản đồ 50 màn chơi"></div><div class="spider-chapter-banner" hidden></div><div class="spider-overlay"><div class="spider-card" role="dialog" aria-modal="true" tabindex="-1"><p>Đang mở khu vườn…</p></div></div>${developer?'<div class="spider-dev-tools"><button type="button" data-spider="reference">Chạy lời giải</button><a href="/spider/editor.html?dev=1" target="_blank" rel="noopener">Level Editor</a><span>Developer · không lưu tiến trình khi chạy lời giải</span></div>':''}</section>`;
 const root=host.firstElementChild,input=root.querySelector('.spider-input'),overlay=root.querySelector('.spider-overlay'),card=root.querySelector('.spider-card'),tip=root.querySelector('.spider-hint'),map=root.querySelector('[data-spider-map]'),banner=root.querySelector('.spider-chapter-banner');
 const badge=root.querySelector('.silk-progress'),label=badge.querySelector('b');
 const hud=createSharedGameHUD(root.querySelector('[data-shared-game-hud]'),{reducedMotion:()=>reduced.matches}),siteAudio=getSiteAudio(),audioOwner=new EventTarget(),audioSession=siteAudio.connectGame(audioOwner),sound=createSpiderAudio(),progress=readProgress();
 const simulationClock=createSimulationClock(),onlineSessions=new WeakMap();
 let game=new SpiderPuzzle(1),last=0,animation=0,cameraRef,canvasRef,walkedFrom,transition=null,reference=false,devRun=false,lastSceneStats=-1,lastPhysicsDebug=-Infinity;
 const phase=value=>{onGamePhase(value==='won'||value==='lost'?'ended':value);audioSession.update(value==='ready'?'menu':value,null,game.level);sound.update(value,game.spec.world);root.dataset.spiderState=value;root.dataset.spiderLevel=String(game.level);};
 const trail=adventureMap(map,scene.mascot,progress,{...options,beginEnvironment:()=>view.beginMapEnvironment()},level=>{void load(level);});stage.add(trail.group);
 const showMap=()=>{if(loading||starting)return;clearForestPanel(card,overlay);resultUI.hide();onGamePhase('map');transition=null;banner.hidden=true;overlay.hidden=true;map.hidden=false;trail.open(walkedFrom);walkedFrom=undefined;sound.update('menu',game.spec.world);};
 const resultUI=createForestResult({root,card,overlay,gameKey:'spider',signal:abort.signal,reduced:()=>reduced.matches,onRestart:restart,onExit:onReturnHome,onExtra:showMap});
 function cardContent(){card.classList.remove('spider-victory-card');clearForestPanel(card,overlay);
  resultUI.hide();
  overlay.classList.toggle('silk-ready',game.state==='ready');
  overlay.hidden=false;map.hidden=true;const emblem=glyph=>`<div class="spider-level-emblem" aria-hidden="true">${icon(glyph,38)}</div>`;
  if(game.state==='ready')card.innerHTML=`<h1>Nhện giăng tơ</h1><div class="silk-mission"><strong>Màn ${game.level} · ${safe(game.spec.name)}</strong><p>${safe(game.spec.hint)}</p><div class="silk-goal"><span>★★★</span> 20 giây</div></div><button class="button button-primary" data-spider="start">${icon('play')} Chơi ngay</button><button class="button button-quiet" data-spider="map">${icon('map')} Bản đồ màn chơi</button>`;
  if(game.state==='paused')card.innerHTML=`<h2>Tạm dừng</h2><p>Ruồi, vật thể và thời gian đang đứng yên.</p><button class="button button-primary" data-spider="resume">${icon('play')} Chơi tiếp</button><button class="button button-quiet" data-spider="restart">${icon('replay')} Chơi lại</button><button class="button button-quiet" data-spider="home">${icon('home')} Về ngôi nhà</button>`;
  if(game.state==='won'){
   const chapterComplete=game.level%10===0,total=progress.stars.reduce((a,b)=>a+b,0);
   card.innerHTML=`${emblem('trophy')}<h2>Đã hoàn thành màn ${game.level}</h2><div class="spider-stars">${'★'.repeat(game.result.stars)}${'☆'.repeat(3-game.result.stars)}</div><p>${game.result.perfect?'Perfect Web!':'Chơi lại để lấy đủ ba sao nhé!'} · ${game.cuts} lần cắt</p>${chapterComplete?`<p class="spider-chapter-complete">${game.level===50?'Đã hoàn thành hành trình!':'Hoàn thành Chapter '+game.spec.world+' · '+SPIDER_WORLDS[game.spec.world-1].name}</p>`:''}${game.level===50?`<p>Tổng sao đã thu thập: <strong>${total}/150</strong></p><p>Vào bản đồ để chơi lại các màn và tìm đủ 150 sao.</p>`:''}${devRun?'<p class="spider-dev-note">Lượt thử Developer · không lưu tiến trình</p>':`<p data-save>${onlineSessions.has(game)?'Đang lưu thành tích online…':onlineUnavailable?`Chưa lưu online: ${safe(onlineError)}`:owner?'Lượt này chưa có phiên online.':'Đăng nhập để lưu thành tích online.'}</p>`}<div class="spider-win-actions">${game.level<50?`<button class="button button-primary" data-spider="next">${icon('arrow')} Tiếp tục</button>`:''}<button class="button ${game.level<50?'button-quiet':'button-primary'}" data-spider="restart">${icon('replay')} Chơi lại</button><button class="button button-quiet" data-spider="map">${icon('map')} Bản đồ</button></div>`;
  }
  if(game.state==='lost')resultUI.show({score:game.stars.filter(star=>star.collected).length,label:'SAO THU THẬP',value:game.stars.filter(star=>star.collected).length+'/3',metricText:'MÀN '+game.level,extra:{text:'BẢN ĐỒ',icon:'map'}});
  if(game.state!=='ready')skinForestPanel(card,overlay,{gameKey:'spider',mode:game.state});if(game.state==='won')skinSpiderVictory(card,overlay,game.result.stars);card.focus({preventScroll:true});
 }
 async function load(level,autoStart=false,trial=false){
  const request=++generation;overlay.classList.remove('silk-ready');loading=true;starting=false;onlineRound=null;owner=null;onlineUnavailable=false;onlineError='';reference=false;devRun=false;transition=null;banner.hidden=true;pointers.clear();trail.close();map.hidden=true;overlay.hidden=false;card.innerHTML=gameLoading();
  try{await loadChapter(Math.ceil(level/10));if(disposed||signal.aborted||request!==generation)return;const next=new SpiderPuzzle(level);await scene.load(next);if(disposed||signal.aborted||request!==generation)return;game=next;loading=false;last=0;simulationClock.reset();lastPhysicsDebug=-Infinity;devRun=trial;root.dataset.chapter=game.spec.world;if(developer)root.dataset.bounds=JSON.stringify(scene.bounds);phase('ready');label.textContent='Màn '+game.level;tip.textContent=game.spec.hint;updateHud();if(autoStart)start(trial);else cardContent();}
  catch(error){if(!disposed&&request===generation){loading=false;card.innerHTML='<h2>Chưa mở được màn chơi</h2><p>Hãy thử lại hoặc trở về bản đồ.</p><button class="button button-primary" data-spider="retry-load">Thử lại</button><button class="button button-quiet" data-spider="map">Bản đồ</button>';root.dataset.loadLevel=level;console.error(error);}}
 }
 async function start(developerTrial=false){if(loading||starting||game.state!=='ready')return;const current=game,request=generation;owner=developerTrial?null:getUser?.()?.id??null;onlineRound=null;onlineUnavailable=false;onlineError='';
  if(owner&&api){
   const session=openSpiderRound({api,ownerId:owner,getUser,level:current.level,rules:SPIDER_RULES,signal:abort.signal});onlineSessions.set(current,session);
   void session.ready.then(result=>{if(disposed||request!==generation||game!==current)return;if(result.error){onlineUnavailable=true;onlineError=result.error.message;}else onlineRound=result.id;});
  }
  if(disposed||request!==generation||game!==current)return;if(!game.start())return;if(!developerTrial)setting(PLAYED_KEY,true);sound.resume(game.spec.world);phase('playing');overlay.classList.remove('silk-ready');overlay.hidden=true;input.focus();last=0;
 }
 async function saveScore(current){const session=onlineSessions.get(current);if(!session)return;try{const saved=await session.save(current.trace,current.time);if(disposed||game!==current)return;const label=card.querySelector('[data-save]');if(label)label.textContent=`Đã lưu online · hạng ${saved.rank??'—'}`;}
  catch(error){if(disposed||game!==current)return;const label=card.querySelector('[data-save]');if(label)label.textContent=`Chưa lưu online: ${error.message}`;}
 }
 async function restart(){await load(game.level,true,devRun);}
 function pause(){if(loading||!map.hidden||!game.pause())return;pointers.clear();phase('paused');cardContent();}
 function resume(){if(!game.resume())return;sound.resume(game.spec.world);phase('playing');overlay.hidden=true;input.focus();last=0;}
 function updateHud(){root.dataset.spiderTick=String(game.tick);root.dataset.spiderCuts=String(game.cuts);const stars=String(game.stars.filter(star=>star.collected).length);
  if(root.dataset.spiderStars!==stars){root.dataset.spiderStars=stars;badge.setAttribute('aria-label','Đã thu thập '+stars+' trên 3 sao');}
  root.dataset.spiderActors=String(game.bodies.filter(body=>body.role!=='weight'&&!body.caught).length);hud.update({timeRemaining:game.remaining,waveDuration:20},performance.now());}
 function events(){for(const event of game.events.splice(0)){
   if(['cut','ropeBreak','star','bounce','pop','attach','switch','gravity','catch','win','lost','teleport','electricWarning','electricActive','starAppear','starExpire'].includes(event.type))sound.cue(event.type);
   if(event.type==='star')tip.textContent='Đã thu thập '+game.stars.filter(star=>star.collected).length+'/3 sao';
   if(event.type==='attach')tip.textContent='Đã bắt vào điểm neo mới · vuốt để cắt tơ';
   if(event.type==='bubble')tip.textContent='Chạm vào bong bóng để thả ruồi';
   if(event.type==='gravity')tip.textContent='Trọng lực đã đổi hướng';
   if(event.type==='teleport')tip.textContent='Đã đi qua cổng dịch chuyển';
   if(event.type==='electricWarning')tip.textContent='Cẩn thận! Bẫy điện sắp bật';
   if(event.type==='electricActive')tip.textContent='Bẫy điện đang hoạt động';
   if(event.type==='starExpire')tip.textContent='Một ngôi sao đã hết thời gian';
   if(event.type==='win'){
    if(!devRun){if(game.level===progress.unlocked&&game.level<50)walkedFrom=game.level;progress.best[game.level-1]=Math.max(progress.best[game.level-1],event.stars);progress.stars[game.level-1]=Math.max(progress.stars[game.level-1],event.stars);progress.unlocked=Math.max(progress.unlocked,Math.min(50,game.level+1));if(game.level===50)progress.completed=true;setting(SAVE_KEY,JSON.stringify(progress));}
    reference=false;phase('won');cardContent();if(!devRun)void saveScore(game);
   }
   if(event.type==='lost'){reference=false;phase('lost');cardContent();}
  }updateHud();}
 function next(){if(game.state!=='won'||game.level>=50)return;if(game.level%10===0&&!devRun&&!reduced.matches){const level=game.level+1;showMap();transition={level,elapsed:0};banner.textContent='Chapter '+(game.spec.world+1)+' · '+SPIDER_WORLDS[game.spec.world].name;banner.hidden=false;}else void load(game.level+1,true,devRun);}
 root.addEventListener('click',event=>{
  switch(event.target.closest('[data-spider]')?.dataset.spider){case'start':void start();break;case'map':showMap();break;case'home':onReturnHome();break;case'resume':resume();break;case'restart':void restart();break;case'next':next();break;case'retry-load':void load(Number(root.dataset.loadLevel)||1);break;case'reference':if(developer){void (async()=>{await load(game.level);if(!disposed){reference=true;devRun=true;void start(true);}})();}break;}
 },options);
 window.addEventListener('keydown',event=>{if(event.code==='KeyR'&&game.state==='playing'){event.preventDefault();void restart();}else if(event.code==='Escape'){if(game.state==='playing')pause();else if(game.state==='paused')resume();}},options);
 window.addEventListener('blur',pause,options);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();},options);window.addEventListener('buggo:sound',()=>sound.update(),options);
 const sample=new Vector3(),delta=new Vector3(),pointers=new Map();
 function point(event){if(!cameraRef||!canvasRef)return null;const r=canvasRef.getBoundingClientRect();sample.set((event.clientX-r.left)/r.width*2-1,1-(event.clientY-r.top)/r.height*2,.5).unproject(cameraRef);delta.copy(sample).sub(cameraRef.position);if(Math.abs(delta.z)<.00001)return null;sample.copy(cameraRef.position).addScaledVector(delta,(world.position.z+.10-cameraRef.position.z)/delta.z);world.updateMatrixWorld();world.worldToLocal(sample);return [sample.x,sample.y];}
 input.addEventListener('pointerdown',event=>{if(game.state!=='playing'||loading)return;event.preventDefault();input.setPointerCapture(event.pointerId);const p=point(event);if(p&&game.tap(p))events();pointers.set(event.pointerId,p);},options);
 input.addEventListener('pointermove',event=>{if(!pointers.has(event.pointerId)||game.state!=='playing')return;event.preventDefault();
  // Preserve curved fast swipes when the browser combines several pointer samples.
  for(const sample of [...(event.getCoalescedEvents?.()??[]),event]){
   const p=point(sample),previous=pointers.get(event.pointerId);if(p&&previous){if(!reduced.matches)scene.stroke(previous,p,animation);game.cutStroke(previous,p,event.pointerType==='touch'?.20:.13);events();}pointers.set(event.pointerId,p);
  }
 },options);
 for(const type of['pointerup','pointercancel','lostpointercapture'])input.addEventListener(type,event=>pointers.delete(event.pointerId),options);
 stop=view.beginMiniGame(stage,(now,camera,canvas)=>{
  cameraRef=camera;canvasRef=canvas;const rawDt=last?Math.max(0,(now-last)/1000):0,dt=Math.min(.08,rawDt);last=now;if(game.state!=='paused')animation+=dt;
  world.visible=map.hidden;trail.group.visible=!map.hidden;
  if(!map.hidden){trail.frame(dt,animation,camera,canvas);if(transition){transition.elapsed+=dt;if(transition.elapsed>1.3)void load(transition.level,true);}return;}
  if(!loading&&game.state==='playing'){simulationClock.advance(game,rawDt,reference?current=>{for(const action of current.spec.solution.actions)if(action.tick===current.tick)current[action.kind](action.id);}:undefined);if(game.events.length)events();}
  if(developer&&Math.floor(animation)!==lastSceneStats){lastSceneStats=Math.floor(animation);root.dataset.sceneStats=JSON.stringify(scene.stats());}
  if(physicsDebug&&now-lastPhysicsDebug>=100){physicsDebug.update(game,{trajectoryTicks:60});root.dataset.physicsDebug='active';root.dataset.physicsStats=JSON.stringify(physicsDebug.group.userData);lastPhysicsDebug=now;}
  const b=scene.bounds,aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight),fov=39,usableHeight=.76,halfHeight=(b.maxY-b.minY)*.52/usableHeight/2,halfWidth=(b.maxX-b.minX)*.52/2+.18,distance=Math.max(halfHeight,halfWidth/aspect)/Math.tan(fov*Math.PI/360);
  const span=2*(distance+.5)*Math.tan(fov*Math.PI/360)/.52;
  scene.frame(game,animation,dt,reduced.matches,aspect,span);
  const x=room.x+(b.minX+b.maxX)*.26,y=room.y+.25+(b.minY+b.maxY)*.26;camera.position.set(x,y,distance+.5);camera.lookAt(x,y,0);camera.fov=fov;camera.near=.1;camera.far=100;camera.updateProjectionMatrix();updateHud();
 });
 function dispose(){if(disposed)return;disposed=true;generation++;abort.abort();transition=null;pointers.clear();physicsDebug?.dispose();trail.dispose();scene.dispose();stop();hud.dispose();sound.dispose();siteAudio.detach(audioOwner);host.replaceChildren();}
 signal.addEventListener('abort',dispose,{once:true});if(signal.aborted){dispose();return dispose;}
 await load(1);if(!disposed&&(progress.unlocked>1||progress.completed||setting(PLAYED_KEY)==='true'))showMap();
 let exitPaused=false;const exitSaves=new WeakMap();
 function getExitState(){return {active:!loading&&map.hidden&&['playing','paused','won','lost'].includes(game.state),guest:!getUser?.()?.id};}
 function exitPause(){exitPaused=!loading&&map.hidden&&game.state==='playing';if(exitPaused)pause();return exitPaused;}
 function exitResume(){if(!exitPaused)return;exitPaused=false;resume();}
 function saveAndExit(){
  const current=game;if(!getExitState().active||devRun)return Promise.resolve();
  const completed=current.state==='won',trace=structuredClone(current.trace),endTick=current.tick,seconds=current.time,stars=current.stars.filter(star=>star.collected).length;
  const key=completed?'complete':JSON.stringify([endTick,seconds,trace]),cached=exitSaves.get(current);if(cached?.key===key)return cached.promise;
  const session=onlineSessions.get(current);
  const pending=(async()=>{
   // Partial stars have their own storage: best[49] is also a completion marker.
   progress.partialStars[current.level-1]=Math.max(progress.partialStars[current.level-1],stars);setting(SAVE_KEY,JSON.stringify(progress));
   if(!getUser?.()?.id)return;if(!session)throw new Error('Online save is unavailable for this round.');
   await session.save(trace,seconds,completed?undefined:endTick);
  })();exitSaves.set(current,{key,promise:pending});void pending.catch(()=>{if(exitSaves.get(current)?.promise===pending)exitSaves.delete(current);});return pending;
 }
 return Object.assign(dispose,{pause:exitPause,resume:exitResume,getExitState,saveAndExit});
}
