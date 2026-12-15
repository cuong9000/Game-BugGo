import {CatmullRomCurve3,Group,Mesh,RingGeometry,TubeGeometry,Vector3} from '../house/vendor.js';
import {icon} from '../ui.js';
import {createMapScenery} from './map-scenery.js';
import {createMapArt} from './map-art.js';
import {createMapQuality} from './map-quality.js';

const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
// Keep the authored S route and level coordinates unchanged.
const pathX=id=>Math.sin((id-1)*.68)*2.35;
const pathZ=id=>-(id-1)*1.45;
const names=['Khu vườn xanh','Rừng nấm','Nhà kho bỏ hoang','Hang động tơ nhện','Vương quốc côn trùng'];

export function adventureMap(panel,spider,progress,options,select){
 const group=new Group(),token=spider.clone(),chunks=new Map(),art=createMapArt();group.add(token);
 const scenery=createMapScenery(group,{spider});
 const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<650;
 const quality=createMapQuality({mobile,constrained:(navigator.deviceMemory??8)<=2});
 const ringGeometry=art.own(new RingGeometry(.59,.62,48));
 panel.innerHTML='<div class="trail-caption"><b></b><small></small></div><div class="trail-labels"></div><p class="sr-only" id="trail-help">Cuộn hoặc vuốt để khám phá bản đồ. Chọn màn đã mở khóa để chơi.</p>';
 panel.setAttribute('aria-describedby','trail-help');panel.tabIndex=0;
 const labels=panel.querySelector('.trail-labels'),caption=panel.querySelector('b');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let center=5,target=5,walker=1,from=1,to=1,walk=1,zoom=0,pending=0,velocity=0,drag=null,ignoreClick=false,environment=null,lastStats=0;
 const focus=id=>clamp(id,4,46.5);
 panel.addEventListener('wheel',event=>{event.preventDefault();if(!pending){walk=1;velocity=0;target=focus(target-event.deltaY*.014);}},{...options,passive:false});
 panel.addEventListener('keydown',event=>{if(pending||!['ArrowUp','ArrowDown','Home','End'].includes(event.key))return;event.preventDefault();walk=1;velocity=0;target=focus(event.key==='Home'?1:event.key==='End'?50:target+(event.key==='ArrowUp'?2:-2));},options);
 panel.addEventListener('pointerdown',event=>{if(pending)return;drag={id:event.pointerId,y:event.clientY,start:event.clientY};velocity=0;ignoreClick=false;},options);
 panel.addEventListener('pointermove',event=>{
  if(drag?.id!==event.pointerId)return;
  if(Math.abs(event.clientY-drag.start)>5){ignoreClick=true;panel.setPointerCapture(event.pointerId);}
  if(ignoreClick){walk=1;const diff=(event.clientY-drag.y)*10/panel.clientHeight;target=focus(target+diff);velocity=clamp(diff*24,-8,8);}drag.y=event.clientY;
 },options);
 for(const event of['pointerup','pointercancel','lostpointercapture'])panel.addEventListener(event,()=>{drag=null;},options);

 function road(root,start,end,unlocked,owned){
  if(end-start<.01)return;
  const points=[];for(let id=start;id<end;id+=.125)points.push(new Vector3(pathX(id),.13,pathZ(id)));points.push(new Vector3(pathX(end),.13,pathZ(end)));
  const curve=new CatmullRomCurve3(points),segments=Math.max(8,Math.ceil((end-start)*12));
  if(unlocked){const outline=new TubeGeometry(curve,segments,.145,8,false);owned.push(outline);const mesh=new Mesh(outline,art.material(0xffdfb7,'gold'));mesh.position.y=-.065;mesh.receiveShadow=true;root.add(mesh);}
  const geometry=new TubeGeometry(curve,segments,.115,8,false);owned.push(geometry);
  const mesh=new Mesh(geometry,art.material(unlocked?0xf38db1:0x8bb0bf));mesh.receiveShadow=true;root.add(mesh);
 }
 function node(root,id){
  const current=id===progress.unlocked,locked=id>progress.unlocked,special=id%10===0;
  const x=pathX(id),z=pathZ(id),size=special?.66:.53;
  const island=new Group();root.add(island);island.position.set(x,0,z);
  if(current)island.userData.mapMotion={kind:'current'};
  art.radial(root,0x245e72,x,z,size*1.7,false,.30);
  art.mesh(island,'disc',locked?0xabcbd0:0xe7bd75,0,.095,0,size,.18,size,locked?'standard':'gold');
  art.mesh(island,'disc',locked?0x87aabc:0xf59bb7,0,.215,0,size*.88,.12,size*.88);
  art.mesh(island,'round',locked?0xa7c4d0:0xffc9d5,-size*.2,.281,-size*.1,size*.53,.016,size*.36);
  if(current){
   const halo=art.radial(root,0xffcaa0,x,z,1.1,true,.48);
   const ring=new Mesh(ringGeometry,art.material(0xffd695,'basic').clone());ring.material.transparent=true;ring.material.opacity=.5;ring.material.depthWrite=false;ring.rotation.x=-Math.PI/2;ring.position.set(x,.015,z);root.add(ring);
   chunks.get(root.userData.section).pulse.push({island,halo,ring});
  }
  const button=document.createElement('button');button.type='button';button.dataset.spiderLevel=id;button.dataset.levelState=locked?'locked':current?'current':'complete';button.disabled=locked;button.className='trail-node';
  if(current)button.setAttribute('aria-current','step');
  button.setAttribute('aria-label','Màn '+id+(locked?', chưa mở khóa':', '+(progress.stars[id-1]||0)+' sao'));
  button.innerHTML='<b>'+id+'</b><small>'+(locked?icon('lock',11):'★'.repeat(progress.stars[id-1]||0))+'</small>';
  button.onclick=event=>{event.stopPropagation();if((!ignoreClick||event.detail===0)&&!pending&&!button.disabled){pending=id;zoom=0;target=focus(id);}ignoreClick=false;};
  button.onfocus=()=>{if(!pending){target=focus(id);velocity=0;}};
  labels.append(button);chunks.get(root.userData.section).buttons.push({button,x,z,id});
  if(special)scenery.milestone(root,id,x,z);
 }
 function makeChunk(section){
  const root=new Group();root.userData.section=section;group.add(root);
  const chunk={root,buttons:[],pulse:[],owned:[]};chunks.set(section,chunk);scenery.beginChunk(root);
  const start=section*10+1,end=Math.min(50,start+10),opened=Math.min(end,Math.max(start,progress.unlocked));
  road(root,start,opened,true,chunk.owned);road(root,opened,end,false,chunk.owned);
  for(let i=0;i<10;i++){
   const id=start+i;node(root,id);
   if(i%3===0&&i<9){const side=(Math.floor(i/3)+section)%2?1:-1;scenery.decorate(root,section,i,side*(5.6+(i%2)*.5),pathZ(id));}
  }
  scenery.finishChunk(root);
 }
 function remove(section){
  const chunk=chunks.get(section);group.remove(chunk.root);scenery.release(chunk.root);
  for(const{button}of chunk.buttons)button.remove();
  for(const pulse of chunk.pulse)pulse.ring.material.dispose();
  chunk.owned.forEach(geometry=>geometry.dispose());chunks.delete(section);
 }
 function close(){environment?.dispose();environment=null;}
 function open(previous){
  for(const section of chunks.keys())remove(section);
  environment??=options.beginEnvironment?.();
  to=progress.unlocked;from=previous??to;walk=from===to||reduced.matches?1:0;walker=from;target=center=focus(from);pending=velocity=0;drag=null;ignoreClick=false;
  panel.querySelector('small').textContent='★ '+progress.stars.reduce((a,b)=>a+b,0)+' · '+(progress.unlocked-1+(progress.best[49]>0?1:0))+'/50';
 }
 const vec=new Vector3(),edge=new Vector3();
 function frame(dt,time,camera,canvas){
  quality.sample(dt);
  if(walk<1){walk=Math.min(1,walk+dt*.8);target=focus(from+(to-from)*walk);}walker=from+(to-from)*walk;
  if(!drag&&!pending){target=focus(target+velocity*dt);velocity*=Math.exp(-8*dt);}center+=(target-center)*(1-Math.exp(-12*dt));
  const section=clamp(Math.floor((center-1)/10),0,4),first=clamp(section-1,0,2);
  for(let key=first;key<=first+2;key++)if(!chunks.has(key))makeChunk(key);
  for(const key of chunks.keys())if(key<first||key>first+2)remove(key);
  caption.textContent=names[section];
  const w=canvas.clientWidth,h=canvas.clientHeight,aspect=w/h,z=pathZ(center),scale=1-zoom*.09;
  group.scale.x=clamp(aspect*1.25,.76,1);
  camera.position.set(0,9.5*scale,z+15*scale);camera.lookAt(0,0,z-11);camera.fov=aspect<.7?55:49;camera.far=175;camera.updateProjectionMatrix();camera.updateMatrixWorld();
  environment?.update(z,quality.tier,time);scenery.update(z,time,quality.tier,reduced.matches);
  for(const chunk of chunks.values()){
   for(const b of chunk.buttons){
    vec.set(b.x*group.scale.x,.32,b.z).project(camera);edge.set((b.x+.55)*group.scale.x,.32,b.z).project(camera);
    const nodeScale=clamp(Math.abs(edge.x-vec.x)*w/48,.55,1.25);
    b.button.style.setProperty('--trail-scale',nodeScale);b.button.style.zIndex=String(Math.round((1-vec.y)*100));
    b.button.hidden=Math.abs(vec.y)>.96||vec.z>1||vec.y>.60||b.id>center+14;
    if(!b.button.hidden)b.button.style.transform='translate('+((vec.x+1)*w/2)+'px,'+((1-vec.y)*h/2)+'px) translate(-50%,-50%) scale(var(--trail-scale))';
   }
   for(const p of chunk.pulse){const t=reduced.matches?0:time;p.island.position.y=Math.sin(t*1.5)*.012;p.halo.scale.setScalar(2.2+Math.sin(t*1.2)*.10);p.ring.scale.setScalar(1+(t*.22)%1*.55);p.ring.material.opacity=reduced.matches?.35:.45*(1-(t*.22)%1);}
  }
  token.position.set(pathX(walker)-.98,.51+(reduced.matches?0:.025*Math.sin(time*2)),pathZ(walker));token.scale.setScalar(.64);token.rotation.x=-.43;
  if(time-lastStats>.5){lastStats=time;const stats=environment?.stats();panel.dataset.mapQuality=['low','balanced','high'][quality.tier];panel.dataset.mapFps=String(Math.round(1/quality.average));if(stats){panel.dataset.mapCalls=stats.calls;panel.dataset.mapGeometries=stats.geometries;panel.dataset.mapTextures=stats.textures;panel.dataset.mapDpr=stats.pixelRatio;panel.dataset.mapTriangles=stats.triangles;}}
  if(pending){zoom=Math.min(1,zoom+dt*4);if(zoom===1||reduced.matches){const id=pending;pending=0;zoom=0;close();select(id);}}
 }
 return {group,open,frame,close,dispose(){close();for(const key of chunks.keys())remove(key);scenery.dispose();art.dispose();}};
}
