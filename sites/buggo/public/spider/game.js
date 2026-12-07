import {BoxGeometry,CylinderGeometry,Group,Mesh,MeshBasicMaterial,MeshStandardMaterial,SphereGeometry,Vector3} from '../house/vendor.js';
import {adventureMap} from './adventure-map.js';
import {SpiderPuzzle} from './engine.js';
import {SPIDER_STEP,SPIDER_ROUND_SECONDS} from './levels.js';
import {icon,setting} from '../ui.js';
import {getSiteAudio,SOUND_KEY} from '../audio/audio-manager.js';
import {houseRooms} from '../house/rooms.js';
import {SharedGameHUD,createSharedGameHUD} from '../framework/shared-game-hud.js';

const SAVE_KEY='buggo.spider.50-level.progress';
const readProgress=()=>{try{const data=JSON.parse(setting(SAVE_KEY)||'{}');return {unlocked:Math.max(1,Math.min(50,Number(data.unlocked)||1)),best:Array.from({length:50},(_,i)=>Number(data.best?.[i])||0),stars:Array.from({length:50},(_,i)=>Number(data.stars?.[i])||0)};}catch{return {unlocked:1,best:Array(50).fill(0),stars:Array(50).fill(0)};}};
export function mountSpider(host,view,{signal,onReturnHome,onGamePhase}){
 if(!view){host.textContent='Game Nhện cần WebGL. Hãy bật tăng tốc đồ họa rồi thử lại.';return ()=>{};}
 const abort=new AbortController(),options={signal:abort.signal};let disposed=false;
 signal.addEventListener('abort',()=>dispose(),{once:true});
 const room=houseRooms.find(item=>item.id==='jumping-box'),world=new Group();world.position.set(room.x,room.y+.25,0);world.scale.setScalar(.52);
 const geometry={sphere:new SphereGeometry(1,16,12),box:new BoxGeometry(1,1,1),thread:new CylinderGeometry(.025,.025,1,7),leg:new CylinderGeometry(.045,.055,1,8)};
 const materials=new Map(),mat=(color,basic=false)=>{const key=`${color}-${basic}`;if(!materials.has(key))materials.set(key,basic?new MeshBasicMaterial({color}):new MeshStandardMaterial({color,roughness:.75}));return materials.get(key);};
 function shape(parent,type,color,x,y,z,sx=1,sy=sx,sz=sx){const mesh=new Mesh(geometry[type],mat(color));mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);parent.add(mesh);return mesh;}
 // A quiet 3D bathroom backdrop keeps the playable web and characters legible.
 const backdrop=new Mesh(geometry.box,mat(0xc8e7df,true));backdrop.position.set(0,3,-3);backdrop.scale.set(100,100,.1);world.add(backdrop);
 shape(world,'box',0xb8deda,0,3.8,-.95,11,7.6,.18);
 shape(world,'box',0xe6ded4,0,.1,-.45,11,.25,1.5);
 for(const x of [-5.25,5.25])shape(world,'box',0xb3cec9,x,3.8,-.56,.2,7.6,.7);
 shape(world,'box',0xd6e8e3,-3.85,3.5,-.57,1.35,2.2,.25);
 shape(world,'box',0xf3e6d2,3.9,2.1,-.55,1.35,.55,.55);
 const spider=new Group();world.add(spider);
 shape(spider,'sphere',0xd97839,0,.08,.05,.48,.36,.38);shape(spider,'sphere',0xef9653,0,.24,.35,.43,.38,.4);
 for(const side of [-1,1])for(let index=0;index<4;index++){
  const leg=shape(spider,'leg',0x975d45,side*(.38+index*.12),-.12+index*.11,.12,1,.46,1);leg.rotation.z=side*(.55+index*.12);
 }
 for(const x of [-.19,.19]){shape(spider,'sphere',0xfff4e6,x,.35,.67,.19,.2,.12);shape(spider,'sphere',0x312a36,x+.06,.34,.77,.095,.13,.06);}
 shape(spider,'sphere',0x8c4d48,0,.03,.45,.19,.07,.05);
 const prey=new Group();world.add(prey);
 shape(prey,'sphere',0x348a8d,0,0,.14,.31,.28,.33);
 shape(prey,'sphere',0x61ada8,-.21,-.04,.09,.17,.19,.22);
 for(const x of [-.16,.16]){shape(prey,'sphere',0xfff6e8,x,.13,.42,.13,.15,.1);shape(prey,'sphere',0x2d3337,x+.035,.11,.5,.065,.08,.04);}
 const wings=[-.16,.16].map(x=>{const wing=shape(prey,'sphere',0xebf9f6,x,.34,-.01,.16,.29,.055);wing.rotation.z=x<0?-.45:.45;return wing;});
 const ropeMeshes=[];for(let index=0;index<5;index++){const mesh=shape(world,'thread',0xf4efe1,0,0,.25);ropeMeshes.push(mesh);}
 const anchorMeshes=[];for(let index=0;index<5;index++)anchorMeshes.push(shape(world,'sphere',0x825a72,0,0,.3,.13,.13,.13));
 const starMeshes=[];for(let index=0;index<3;index++){
  const star=new Group();world.add(star);shape(star,'sphere',0xffd34e,0,0,0,.11,.11,.08);
  for(let point=0;point<5;point++){const angle=Math.PI/2+point*Math.PI*2/5,ray=shape(star,'sphere',0xffd34e,Math.cos(angle)*.13,Math.sin(angle)*.13,0,.075,.16,.07);ray.rotation.z=angle-Math.PI/2;}
  starMeshes.push(star);
 }
 const obstacles=[];for(let index=0;index<2;index++)obstacles.push(shape(world,'box',0xa5859e,0,0,.28));
 const threadUp=new Vector3(0,1,0),delta=new Vector3(),a=new Vector3(),b=new Vector3(),sample=new Vector3();
 host.innerHTML=`<section class="spider-game" aria-label="Nhện giăng tơ"><div class="spider-input" tabindex="0" aria-label="Vuốt qua sợi tơ để cắt"></div><div class="spider-hud">${SharedGameHUD({timer:{timeRemaining:SPIDER_ROUND_SECONDS,waveDuration:SPIDER_ROUND_SECONDS}})}</div><p class="spider-hint" role="status"></p><div class="spider-map" data-spider-map aria-label="Bản đồ 50 màn chơi"></div><div class="spider-overlay" hidden><div class="spider-card" role="dialog" aria-modal="true" tabindex="-1"></div></div></section>`;
 const root=host.firstElementChild,input=root.querySelector('.spider-input'),overlay=root.querySelector('.spider-overlay'),card=root.querySelector('.spider-card'),tip=root.querySelector('.spider-hint'),map=root.querySelector('[data-spider-map]');
 const gameHud=createSharedGameHUD(root.querySelector('[data-shared-game-hud]'),{reducedMotion:()=>matchMedia('(prefers-reduced-motion: reduce)').matches});
 const audio=getSiteAudio(),audioOwner=new EventTarget(),session=audio.connectGame(audioOwner),progress=readProgress();
 let game=new SpiderPuzzle(1),last=0,accumulator=0,animation=0,cameraRef,canvasRef,audioContext;
 function tone(kind){if(setting(SOUND_KEY)==='true'||document.hidden)return;try{audioContext??=new AudioContext();if(audioContext.state!=='running')return;const osc=audioContext.createOscillator(),gain=audioContext.createGain(),t=audioContext.currentTime;osc.frequency.setValueAtTime(kind==='win'?780:kind==='star'?630:kind==='lose'?230:400,t);osc.frequency.exponentialRampToValueAtTime(kind==='win'?1100:kind==='lose'?120:690,t+.16);gain.gain.setValueAtTime(.025,t);gain.gain.exponentialRampToValueAtTime(.001,t+.18);osc.connect(gain).connect(audioContext.destination);osc.start();osc.stop(t+.18);}catch{}}
 function phase(value){onGamePhase(value==='won'||value==='lost'?'ended':value);session.update(value==='ready'?'menu':value,null,game.level);}
 function cardContent(){overlay.hidden=false;map.hidden=true;let body='';
  if(game.state==='ready')body=`<div class="spider-hero">🕷️🪰</div><h1>Nhện giăng tơ</h1><p>Màn ${game.level}: ${game.spec.name}</p><p>Vuốt qua sợi tơ, dùng trọng lực và cú đu để đưa ruồi đến nhện trong ${game.spec.roundSeconds} giây.</p><button class="button button-primary" data-spider="start">${icon('play')} Chơi ngay</button><button class="button button-quiet" data-spider="map">${icon('map')} Bản đồ màn chơi</button>`;
  if(game.state==='paused')body=`<h2>Tạm dừng</h2><p>Con mồi và sợi tơ đang đứng yên.</p><button class="button button-primary" data-spider="resume">${icon('play')} Chơi tiếp</button><button class="button button-quiet" data-spider="restart">${icon('replay')} Chơi lại</button><button class="button button-quiet" data-spider="home">${icon('home')} Về ngôi nhà</button>`;
  if(game.state==='won')body=`<div class="spider-hero">🕷️</div><h2>Nhện no bụng rồi!</h2><div class="spider-stars">${'★'.repeat(game.result.stars)}${'☆'.repeat(3-game.result.stars)}</div><p>${game.result.perfect?'Perfect Web!':'Thử lại để lấy đủ ba sao nhé!'} · ${game.cuts} lần cắt</p><button class="button button-primary" data-spider="map">${icon('map')} Bản đồ màn chơi</button><button class="button button-quiet" data-spider="restart">${icon('replay')} Chơi lại</button><button class="button button-quiet" data-spider="home">${icon('home')} Về ngôi nhà</button>`;
  if(game.state==='lost')body=`<div class="spider-hero">🪰</div><h2>${game.lossReason==='timeout'?'Hết giờ rồi!':'Ruồi bay mất rồi!'}</h2><p>${game.lossReason==='timeout'?'Bạn có 20 giây để đưa ruồi đến nhện. Thử lại nhé!':'Thử cắt sợi tơ khác hoặc đổi thời điểm cắt.'}</p><button class="button button-primary" data-spider="restart">${icon('replay')} Thử lại</button><button class="button button-quiet" data-spider="home">${icon('home')} Về ngôi nhà</button>`;
  card.innerHTML=body;card.focus({preventScroll:true});
 }
 const stage=new Group();stage.add(world);
 const trail=adventureMap(map,spider,progress,{...options,onBack:onReturnHome},load);stage.add(trail.group);
 let walkedFrom;
 function showMap(){overlay.hidden=true;map.hidden=false;trail.open(walkedFrom);walkedFrom=undefined;}
 function load(level){game=new SpiderPuzzle(level);last=0;accumulator=0;phase('ready');cardContent();tip.textContent=game.spec.hint;updateHud();}
 function start(){try{audioContext??=new AudioContext();void audioContext.resume();}catch{}game.start();phase('playing');overlay.hidden=true;input.focus();last=0;}
 function restart(){game.restart();phase('playing');overlay.hidden=true;tip.textContent=game.spec.hint;input.focus();last=0;updateHud();}
 function pause(){if(!game.pause())return;phase('paused');cardContent();}
 function updateHud(){root.dataset.spiderCuts=String(game.cuts);gameHud.update({timeRemaining:game.remaining,waveDuration:SPIDER_ROUND_SECONDS},performance.now());}
 function handleEvents(){for(const event of game.events.splice(0)){if(event.type==='cut'){tone('cut');tip.textContent='Sợi tơ đã đứt!';}
  if(event.type==='star'){tone('star');tip.textContent='Lấy được một ngôi sao!';}
  if(event.type==='win'){if(game.level===progress.unlocked&&game.level<50)walkedFrom=game.level;progress.best[game.level-1]=Math.max(Number(progress.best[game.level-1])||0,event.stars);progress.stars[game.level-1]=Math.max(progress.stars[game.level-1]||0,event.stars);progress.unlocked=Math.max(progress.unlocked,Math.min(50,game.level+1));setting(SAVE_KEY,JSON.stringify(progress));tone('win');phase('won');cardContent();}
  if(event.type==='lost'){tone('lose');phase('lost');cardContent();}}
  updateHud();}
 root.addEventListener('click',event=>{const level=Number(event.target.closest('[data-spider-level]')?.dataset.spiderLevel);if(level&&level<=progress.unlocked){load(level);return;}
  switch(event.target.closest('[data-spider]')?.dataset.spider){case'start':start();break;case'map':showMap();break;case'map-home':onReturnHome();break;case'resume':game.resume();phase('playing');overlay.hidden=true;input.focus();last=0;break;case'restart':restart();break;case'next':load(Math.min(50,game.level+1));break;case'pause':pause();break;case'hint':tip.textContent=game.spec.hint;break;case'home':onReturnHome();break;}},options);
 window.addEventListener('keydown',event=>{if(event.code==='KeyR'&&game.state==='playing'){event.preventDefault();restart();}else if(event.code==='Escape'){if(game.state==='playing')pause();else if(game.state==='paused'){game.resume();phase('playing');overlay.hidden=true;last=0;}}},options);
 window.addEventListener('blur',pause,options);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();},options);
 function pointerPoint(event){if(!cameraRef||!canvasRef)return null;const rect=canvasRef.getBoundingClientRect(),nx=(event.clientX-rect.left)/rect.width*2-1,ny=1-(event.clientY-rect.top)/rect.height*2;
  sample.set(nx,ny,.5).unproject(cameraRef);delta.copy(sample).sub(cameraRef.position);if(Math.abs(delta.z)<.00001)return null;const t=(world.position.z+.13-cameraRef.position.z)/delta.z;
  sample.copy(cameraRef.position).addScaledVector(delta,t);world.updateMatrixWorld();world.worldToLocal(sample);return [sample.x,sample.y];}
 const pointers=new Map();input.addEventListener('pointerdown',event=>{if(game.state!=='playing')return;event.preventDefault();input.setPointerCapture(event.pointerId);pointers.set(event.pointerId,pointerPoint(event));},options);
 input.addEventListener('pointermove',event=>{if(!pointers.has(event.pointerId)||game.state!=='playing')return;event.preventDefault();const current=pointerPoint(event),previous=pointers.get(event.pointerId);if(current&&previous){game.cutStroke(previous,current,event.pointerType==='touch'?.2:.12);handleEvents();}pointers.set(event.pointerId,current);},options);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])input.addEventListener(type,event=>{pointers.delete(event.pointerId);},options);
 function positionThread(mesh,from,to){a.set(from[0],from[1],.24);b.set(to[0],to[1],.24);delta.copy(b).sub(a);mesh.position.copy(a).add(b).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(threadUp,delta.clone().normalize());mesh.scale.set(1,delta.length(),1);}
 const stop=view.beginMiniGame(stage,(now,camera,canvas)=>{cameraRef=camera;canvasRef=canvas;const dt=last?Math.min(.08,(now-last)/1000):0;last=now;animation+=dt;
  world.visible=map.hidden;trail.group.visible=!map.hidden;
  if(!map.hidden){trail.frame(dt,animation,camera,canvas);return;}
  if(game.state==='playing'){accumulator+=dt;while(accumulator>=SPIDER_STEP&&game.state==='playing'){game.step();accumulator-=SPIDER_STEP;}if(game.events.length)handleEvents();}
  prey.position.set(game.x,game.y,.35);wings.forEach((wing,index)=>wing.rotation.z=(index?1:-1)*(.42+Math.sin(animation*28)*.22));spider.position.set(game.spec.target[0],game.spec.target[1]-.22,.28);spider.rotation.z=Math.sin(animation*3)*.035;
  game.ropes.forEach((rope,index)=>{anchorMeshes[index].visible=true;anchorMeshes[index].position.set(rope.anchor[0],rope.anchor[1],.26);ropeMeshes[index].visible=!rope.cut;if(!rope.cut)positionThread(ropeMeshes[index],rope.anchor,[game.x,game.y]);});for(let index=game.ropes.length;index<5;index++){anchorMeshes[index].visible=false;ropeMeshes[index].visible=false;}
  game.stars.forEach((star,index)=>{starMeshes[index].visible=!star.collected;starMeshes[index].position.set(star.point[0],star.point[1]+Math.sin(animation*3+index)*.04,.36);starMeshes[index].rotation.z=animation*.5;});
  (game.spec.obstacles??[]).forEach((obstacle,index)=>{obstacles[index].visible=true;obstacles[index].position.set(obstacle.x,obstacle.y,.28);obstacles[index].scale.set(obstacle.w,obstacle.h,.55);});for(let index=(game.spec.obstacles??[]).length;index<2;index++)obstacles[index].visible=false;
  const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight),fov=39,frameWidth=canvas.clientWidth<650?5.8:11.5;
  const distance=Math.max(7.8*.52/(2*Math.tan(fov*Math.PI/360)),frameWidth*.52/(aspect*2*Math.tan(fov*Math.PI/360)));
  camera.position.set(room.x,room.y+.25+3.6*.52,distance+.5);camera.lookAt(room.x,room.y+.25+3.6*.52,0);camera.fov=fov;camera.near=.1;camera.far=100;camera.updateProjectionMatrix();
  updateHud();
 });
 load(1);showMap();
 function dispose(){if(disposed)return;disposed=true;abort.abort();stop();trail.dispose();gameHud.dispose();Object.values(geometry).forEach(item=>item.dispose());materials.forEach(item=>item.dispose());void audioContext?.close();audio.detach(audioOwner);host.replaceChildren();}
 return Object.assign(dispose,{pause});
}
