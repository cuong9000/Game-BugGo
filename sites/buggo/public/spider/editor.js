import {Color,DirectionalLight,Group,HemisphereLight,Mesh,MeshBasicMaterial,NeutralToneMapping,PCFSoftShadowMap,PerspectiveCamera,RingGeometry,Scene,Vector3,WebGLRenderer} from '../house/vendor.js';
import {SpiderSimulation,OBJECT_TYPES,validateLevel,replaySolution} from './physics.js';
import {SPIDER_LEVELS,loadAllChapters} from './levels.js';
import {createAdventureScene} from './game-scene.js';
import {createMapRenderSession} from '../house/map-render-session.js';
import {createSimulationClock} from './simulation-clock.js';

const allowed=['localhost','127.0.0.1','[::1]'].includes(location.hostname)&&new URLSearchParams(location.search).get('dev')==='1';
if(!allowed)document.querySelector('#restricted').hidden=false;
else{
 await loadAllChapters();document.querySelector('#editor').hidden=false;
 const {MECHANICS_SANDBOX}=await import('./sandbox-levels.js');
 const $=selector=>document.querySelector(selector),abort=new AbortController(),options={signal:abort.signal},viewport=$('#viewport');
 const renderer=new WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.toneMapping=NeutralToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;viewport.append(renderer.domElement);
 const scene=new Scene();scene.background=new Color(0xc7e2d4);const world=new Group();scene.add(world);const camera=new PerspectiveCamera(39,1,.1,150),hemi=new HemisphereLight(0xfff0db,0xb0c0a9,1.5),sun=new DirectionalLight(0xffe9bd,2),fill=new DirectionalLight(0xe9f4ec,.4),rim=new DirectionalLight(0xffffff,.2),focusLight={intensity:0};sun.castShadow=true;scene.add(hemi,sun,sun.target,fill,rim);
 let borrowed;
 function resize(){const w=viewport.clientWidth,h=viewport.clientHeight;if(!w||!h)return;renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.25));renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.set(0,3.8,Math.max(5.7/camera.aspect,5)/Math.tan(39*Math.PI/360));camera.lookAt(0,3.8,0);camera.updateProjectionMatrix();}
 const stage=createAdventureScene(world,{beginSpiderEnvironment(settings){borrowed?.dispose();borrowed=createMapRenderSession({renderer,scene,hemi,sun,fill,rim,focusLight,syncSize:resize,settings});return borrowed;}},[0,3,0]);
 const markerGeometry=new RingGeometry(.23,.26,32),markerMaterial=new MeshBasicMaterial({color:0xffe08a,depthTest:false}),marker=new Mesh(markerGeometry,markerMaterial);marker.renderOrder=20;marker.visible=false;scene.add(marker);
 const observer=new ResizeObserver(resize);observer.observe(viewport);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),simulationClock=createSimulationClock();let draft=structuredClone(SPIDER_LEVELS[0]),game=new SpiderSimulation(draft),mode='edit',auto=false,record=false,dirty=false,rebuilding=false,selected=null,tool='select',drag=null,last=0,animation=0,raf=0,serial=1,disposed=false,lastMechanicsTick=-1;
 for(const spec of SPIDER_LEVELS){const option=document.createElement('option');option.value=spec.id;option.textContent=String(spec.id).padStart(2,'0')+' · '+spec.name;$('#level').append(option);}
 for(const sample of MECHANICS_SANDBOX){const option=document.createElement('option');option.value=sample.sandboxId;option.textContent=sample.title;$('#sandbox').append(option);}
 $('#sandbox').addEventListener('change',async()=>{const sample=MECHANICS_SANDBOX.find(item=>item.sandboxId===$('#sandbox').value);if(!sample)return;$('#level').value='';mode='edit';draft=structuredClone(sample.spec);selected=null;tool='select';auto=record=false;await reload();paintSelection();status('Sandbox · '+sample.title+' · không ghi tiến trình hoặc điểm online.');},options);
 const types=['Fly','GoldenFly','Spider','Anchor','Rope','ElasticRope','Counterweight',...OBJECT_TYPES];for(const type of new Set(types)){const option=document.createElement('option');option.value=type;option.textContent=type;$('#kind').append(option);}
 function status(message){$('#status').textContent=message;}
 function points(){return [...draft.bodies.map((item,index)=>({kind:'bodies',index,item,point:item.position})),...draft.targets.map((item,index)=>({kind:'targets',index,item,point:item.position})),...draft.objects.map((item,index)=>({kind:'objects',index,item,point:item.position})),...draft.ropes.map((item,index)=>({kind:'ropes',index,item,point:item.anchor})),...draft.stars.map((point,index)=>({kind:'stars',index,item:{position:point},point}))];}
 function pick(point){return points().map(item=>({...item,distance:Math.hypot(item.point[0]-point[0],item.point[1]-point[1])})).filter(item=>item.distance<.48).sort((a,b)=>a.distance-b.distance)[0]??null;}
 function selection(){if(!selected)return null;return points().find(item=>item.kind===selected.kind&&item.index===selected.index);}
 function paintSelection(){const value=selection();$('#selection').textContent=value?value.kind+' · '+(value.item.id??'sao '+(value.index+1)):'Kéo vật thể để đổi vị trí · cuộn trang để xem thuộc tính';$('#properties').value=value?JSON.stringify(value.item,null,2):'';}
 function changed(){draft.prey=[...draft.bodies[0].position];draft.target=[...draft.targets[0].position];draft.solution??={actions:[]};delete draft.solution.verifiedStars;delete draft.solution.durationTicks;dirty=true;mode='edit';auto=record=false;$('#mode').textContent='Thiết kế';$('#edit').classList.add('active');}
 async function reload(){rebuilding=true;game=new SpiderSimulation(draft);simulationClock.reset();lastMechanicsTick=-1;await stage.load(game);viewport.dataset.sandbox=draft.sandboxId??'';$('#gravity-x').value=draft.gravity[0];$('#gravity-y').value=draft.gravity[1];rebuilding=false;resize();}
 async function openLevel(id){$('#sandbox').value='';mode='edit';draft=structuredClone(SPIDER_LEVELS[id-1]);selected=null;tool='select';auto=record=false;await reload();paintSelection();status('Đã mở màn '+id+'. Kéo vật thể hoặc chọn Chạy thử.');}
 async function play({replay=false,recording=false}={}){dirty=false;await reload();mode='play';auto=replay;record=recording;game.start();last=0;simulationClock.reset();$('#mode').textContent=replay?'Lời giải vật lý':recording?'Đang ghi thao tác':'Chạy thử';$('#edit').classList.remove('active');marker.visible=false;status(replay?'Đang chạy các thao tác cut/pop đã lưu; không điều khiển quỹ đạo.':recording?'Vuốt cắt tơ, chạm bong bóng. Khi thắng, thao tác được ghi vào Reference Solution.':'Vuốt để cắt tơ.');}
 const allIds=()=>new Set([...draft.bodies,...draft.targets,...draft.objects,...draft.ropes].map(item=>item.id));
 function id(prefix){const ids=allIds();let value;do value=prefix+'-'+serial++;while(ids.has(value));return value;}
 function anchor(point){const chosen=selection(),fly=chosen?.kind==='bodies'?chosen.item:draft.bodies.find(body=>body.role!=='weight');if(!fly)return;draft.ropes.push({id:id('rope'),body:fly.id,anchor:[...point],length:Math.max(.25,Math.hypot(point[0]-fly.position[0],point[1]-fly.position[1])),type:$('#kind').value==='ElasticRope'?'elastic':'distance',stiffness:30});changed();status('Đã nối neo mới đến '+fly.id+'. Chỉnh length/type trong JSON thuộc tính.');tool='select';}
 function add(){const type=$('#kind').value;if(['Anchor','Rope','ElasticRope'].includes(type)){tool='anchor';status('Chọn ruồi, rồi chạm vị trí neo trên canvas.');return;}
  const object={id:id(type),type,position:[0,3]};
  if(['Fly','GoldenFly','Counterweight','FallingRock'].includes(type))draft.bodies.push({...object,...(['Counterweight','FallingRock'].includes(type)?{role:'weight',radius:.3}:{})});
  else if(type==='Spider')draft.targets.push({id:object.id,position:[0,1]});
  else{Object.assign(object,{w:1.2,h:.2});if(['WindFan','SporeDraft','DragonflyWindZone'].includes(type))Object.assign(object,{w:3,h:3,force:[2,0]});if(type==='AutomaticAnchor')Object.assign(object,{range:1.4,after:0});if(type==='FloatingBubble')Object.assign(object,{radius:.5,lift:18});if(['RotatingGear','BeetleObstacle'].includes(type))object.radius=.45;if(type==='GravitySwitch')object.gravity=[0,10.8];if(['Spring','MovingMushroom','MushroomBouncePad'].includes(type))object.boost=5;if(type==='ConveyorBelt')object.speed=1.5;
   if(type==='TeleportPortal'){const pair=id('portal-exit');Object.assign(object,{radius:.4,pair,cooldownSeconds:.35,position:[-1,3]});draft.objects.push({...object,id:pair,pair:object.id,position:[1,3]});}
   if(type==='ElectricTrap')Object.assign(object,{period:3,activeSeconds:.6,warningSeconds:.6});
   if(type==='PatrolBee')Object.assign(object,{radius:.28,motion:{x:1,speed:1.5}});
   draft.objects.push(object);}
  changed();status('Đã thêm '+type+'. Kéo tới vị trí mong muốn và sửa tham số trong thuộc tính.');
 }
 const vector=new Vector3(),direction=new Vector3();
 function point(event){const r=viewport.getBoundingClientRect();vector.set((event.clientX-r.left)/r.width*2-1,1-(event.clientY-r.top)/r.height*2,.5).unproject(camera);direction.copy(vector).sub(camera.position);const t=(.12-camera.position.z)/direction.z;return [camera.position.x+direction.x*t,camera.position.y+direction.y*t];}
 viewport.addEventListener('pointerdown',event=>{
  event.preventDefault();viewport.setPointerCapture(event.pointerId);const p=point(event);drag={id:event.pointerId,last:p};
  if(mode==='play'){game.tap(p);return;}
  if(tool==='anchor'){anchor(p);return;}
  if(tool==='star'){draft.stars[serial++%3]=p;changed();status('Đã đặt sao. Chọn Đặt sao để chuyển sang ngôi sao tiếp theo.');tool='select';return;}
  selected=pick(p);paintSelection();
 },options);
 viewport.addEventListener('pointermove',event=>{if(!drag||drag.id!==event.pointerId)return;const p=point(event);if(mode==='play'&&game.state==='playing')game.cutStroke(drag.last,p,event.pointerType==='touch'?.2:.13);else if(mode==='edit'){const value=selection();if(value){value.point[0]=Math.round(Math.max(-5.2,Math.min(5.2,p[0]))*20)/20;value.point[1]=Math.round(Math.max(.2,Math.min(7.5,p[1]))*20)/20;changed();paintSelection();}}drag.last=p;},options);
 for(const type of['pointerup','pointercancel','lostpointercapture'])viewport.addEventListener(type,()=>{drag=null;},options);
 $('#level').addEventListener('change',()=>void openLevel(Number($('#level').value)),options);
 $('#edit').onclick=()=>{mode='edit';auto=record=false;dirty=true;$('#mode').textContent='Thiết kế';$('#edit').classList.add('active');};
 $('#play').onclick=()=>void play();$('#reference').onclick=()=>void play({replay:true});$('#record').onclick=()=>void play({recording:true});
 $('#pause').onclick=()=>{if(game.state==='playing')game.pause();else if(game.state==='paused')game.resume();};
 $('#add').onclick=add;$('#anchor').onclick=()=>{tool='anchor';status('Chạm vị trí neo; neo sẽ được nối với ruồi đang chọn.');};$('#star').onclick=()=>{tool='star';status('Chạm vị trí đặt sao (xoay vòng ba sao hiện có).');};
 $('#remove').onclick=()=>{const value=selection();if(!value)return;if(value.kind==='stars'){status('Giữ đủ ba sao: kéo sao để đổi vị trí.');return;}const saved=structuredClone(draft);
  if(value.kind==='objects'&&value.item.type==='TeleportPortal'){
   const linked=new Set([value.item.id]);let changedLinks=true;
   while(changedLinks){changedLinks=false;for(const portal of draft.objects.filter(o=>o.type==='TeleportPortal'))if(linked.has(portal.id)||linked.has(portal.pair)){for(const id of [portal.id,portal.pair])if(!linked.has(id)){linked.add(id);changedLinks=true;}}}
   draft.objects=draft.objects.filter(o=>!linked.has(o.id));
  }else draft[value.kind].splice(value.index,1);
  if(value.kind==='bodies')draft.ropes=draft.ropes.filter(rope=>rope.body!==value.item.id);try{validateLevel(draft);selected=null;changed();paintSelection();}catch(error){draft=saved;status(error.message);}};
 $('#apply').onclick=()=>{const value=selection();if(!value)return;const saved=structuredClone(draft);try{const parsed=JSON.parse($('#properties').value);draft[value.kind][value.index]=value.kind==='stars'?parsed.position:parsed;validateLevel(draft);changed();paintSelection();status('Đã áp dụng thuộc tính. Chạy kiểm chứng để kiểm tra lời giải cũ.');}catch(error){draft=saved;status(error.message);}};
 for(const selector of['#gravity-x','#gravity-y'])$(selector).addEventListener('change',()=>{const gravity=[Number($('#gravity-x').value),Number($('#gravity-y').value)];if(gravity.every(Number.isFinite)){draft.gravity=gravity;changed();}},options);
 $('#verify').onclick=()=>{try{validateLevel(draft);const{game:verified}=replaySolution(draft);if(verified.state!=='won'||verified.result.stars!==3)throw Error('Lời giải chưa đạt 3 sao: '+verified.state+' / '+(verified.lossReason??verified.result?.stars));draft.solution.durationTicks=verified.tick;draft.solution.verifiedStars=3;status('PASS · 3 sao trong '+(verified.tick/60).toFixed(2)+' giây. Có thể Export JSON.');}catch(error){status('Chưa kiểm chứng: '+error.message);}};
 $('#import').onclick=()=>$('#file').click();$('#file').addEventListener('change',async()=>{try{const file=$('#file').files[0];if(!file)return;const imported=JSON.parse(await file.text());validateLevel(imported);draft=imported;selected=null;mode='edit';await reload();paintSelection();status('Import JSON thành công; hãy kiểm chứng lời giải trước khi dùng.');}catch(error){status('Import thất bại: '+error.message);}finally{$('#file').value='';}},options);
 $('#export').onclick=()=>{try{validateLevel(draft);const blob=new Blob([JSON.stringify(draft,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='buggo-spider-level-'+String(draft.id).padStart(2,'0')+'.json';link.click();URL.revokeObjectURL(url);status('Đã export JSON. Editor không tự ghi đè source hoặc tiến trình.');}catch(error){status(error.message);}};
 function frame(now){if(disposed)return;raf=requestAnimationFrame(frame);const rawDt=last?Math.max(0,(now-last)/1000):0,dt=Math.min(.08,rawDt);last=now;if(game.state!=='paused')animation+=dt;if(dirty&&!rebuilding){dirty=false;void reload();}
  if(mode==='play'&&!rebuilding&&game.state==='playing'){simulationClock.advance(game,rawDt,auto?current=>{for(const action of draft.solution?.actions??[])if(action.tick===current.tick)current[action.kind](action.id);}:undefined);
   if(game.state==='won'||game.state==='lost'){if(record){draft.solution={actions:structuredClone(game.trace),...(game.state==='won'&&game.result.stars===3?{durationTicks:game.tick,verifiedStars:3}:{})};record=false;}status(game.state==='won'?'Hoàn thành · '+game.result.stars+'/3 sao · '+game.tick+' ticks':'Thua · '+game.lossReason);}}
  stage.frame(game,animation,dt,reduced.matches);const value=selection();marker.visible=mode==='edit'&&Boolean(value);if(value)marker.position.set(...value.point,.65);$('#timer').textContent=game.remaining.toFixed(1)+'s';$('#stars').textContent=game.stars.filter(star=>star.collected).length+'/3 sao';$('#state').textContent=game.state;renderer.render(scene,camera);
  if(draft.sandboxId&&Math.floor(game.tick/3)!==lastMechanicsTick){lastMechanicsTick=Math.floor(game.tick/3);viewport.dataset.mechanicStates=JSON.stringify(game.objects.map(o=>({id:o.id,type:o.type,telegraph:o.telegraph,x:o.x,y:o.y,lastTeleportAt:o.lastTeleportAt})));}
 }
 await openLevel(1);resize();raf=requestAnimationFrame(frame);
 function dispose(){if(disposed)return;disposed=true;abort.abort();cancelAnimationFrame(raf);observer.disconnect();stage.dispose();borrowed?.dispose();markerGeometry.dispose();markerMaterial.dispose();sun.shadow.map?.dispose();renderer.dispose();renderer.forceContextLoss();}
 window.addEventListener('pagehide',dispose,{once:true});
}
