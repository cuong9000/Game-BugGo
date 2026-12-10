// Offline, deterministic chapter-1 authoring only. Never used by a game loop.
import {writeFile,mkdir} from 'node:fs/promises';
import {SPIDER_LEVELS as legacy} from '../public/spider/legacy-v1/levels.js';
import {SpiderSimulation,validateLevel,segmentDistance} from '../public/spider/physics.js';
const clone=structuredClone,cut=(id,tick=0)=>({kind:'cut',id,tick});
const rope=(id,anchor,body=[0,4.5],extra={})=>({id,body:'fly',anchor,length:Math.hypot(anchor[0]-body[0],anchor[1]-body[1]),type:'distance',...extra});
const sides=(p=[0,4.5],left=[-2,6.25],right=[2,6.25])=>[rope('a',left,p),rope('b',right,p)];
function base(id,name,hint,extra={}){return {...clone(legacy[0]),id,name,hint,contentVersion:'garden-v2',special:id===10,difficulty:'Easy',targets:[{id:'spider',position:[99,99],radius:.55}],stars:[[99,99],[98,99],[97,99]],solution:{actions:[cut('a')]},...extra};}
function probe(spec,actions=spec.solution.actions){const game=new SpiderSimulation({...spec,solution:{actions}}),path=[];game.start();while(game.state==='playing'&&game.tick<1200){for(const a of actions)if(a.tick===game.tick)game[a.kind](a.id);path.push({tick:game.tick,x:game.x,y:game.y,vx:game.vx,vy:game.vy});game.step();}return {game,path};}
function pointAt(path,fraction){let sum=0;const distances=[0];for(let i=1;i<path.length;i++){sum+=Math.hypot(path[i].x-path[i-1].x,path[i].y-path[i-1].y);distances.push(sum);}const i=Math.max(0,distances.findIndex(d=>d>=sum*fraction));return [path[i].x,path[i].y].map(v=>+v.toFixed(5));}
const shifted=(actions,delta)=>actions.map((a,i)=>({...a,tick:i===actions.length-1?Math.max(actions[i-1]?.tick??0,a.tick+delta):a.tick}));
function distanceToRoute(point,path){let best=Infinity;for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i];best=Math.min(best,segmentDistance([a.x,a.y],[b.x,b.y],point));}return best;}
function robustStars(paths,id){
 const reference=paths[1],pool=[];
 for(let i=2;i<reference.length-2;i+=2){const p=reference[i];if(p.y<1.8||Math.hypot(p.x-reference[0].x,p.y-reference[0].y)<.4)continue;
  let best=null;
  for(const dx of [-.12,0,.12])for(const dy of [-.12,0,.12]){const point=[p.x+dx,p.y+dy],error=Math.max(...paths.map(path=>distanceToRoute(point,path)));if(error<.265&&(!best||error<best.error))best={point,error,index:i};}
  if(best)pool.push(best);
 }
 if(id===4){const apex=reference.reduce((a,b)=>a.y>b.y?a:b);const near=pool.filter(p=>Math.hypot(p.point[0]-apex.x,p.point[1]-apex.y)<.3&&p.point[1]>reference[0].y+.15);if(!near.length)return null;const high=near.sort((a,b)=>b.point[1]-a.point[1])[0];const others=pool.filter(p=>Math.hypot(p.point[0]-high.point[0],p.point[1]-high.point[1])>.55);if(others.length<2)return null;for(const a of others)for(const b of others)if(Math.hypot(a.point[0]-b.point[0],a.point[1]-b.point[1])>.65)return [a.point,high.point,b.point];return null;}
 // Spread the three witnesses along the traversed route; each lies in all ±100ms corridors.
 const first=pool[0];if(!first)return null;
 const last=pool.findLast(p=>Math.hypot(p.point[0]-first.point[0],p.point[1]-first.point[1])>1.0);if(!last)return null;
 const middle=pool.filter(p=>p.index>first.index&&p.index<last.index&&Math.hypot(p.point[0]-first.point[0],p.point[1]-first.point[1])>.5&&Math.hypot(p.point[0]-last.point[0],p.point[1]-last.point[1])>.5).sort((a,b)=>Math.abs(a.index-(first.index+last.index)/2)-Math.abs(b.index-(first.index+last.index)/2))[0];
 return middle?[first.point,middle.point,last.point]:null;
}
function fit(def){const spec=clone(def),range=spec.targetRange??[1.1,1.7],requires=spec.requires??[];delete spec.targetRange;delete spec.requires;
 if(spec.id===1)return spec;
 if(spec.id!==7&&spec.id!==10){spec.gravity=[0,-4.8];for(const body of spec.bodies)if(body.velocity)body.velocity=body.velocity.map(v=>v*2/3);spec.solution.actions=spec.solution.actions.map(a=>({...a,tick:Math.round(a.tick*1.5)}));}
 spec.targets[0].radius=.6;
 const route=probe(spec),last=spec.solution.actions.at(-1)?.tick??0;
 const choices=route.path.filter(p=>p.tick>=last+15&&p.y>=range[0]&&p.y<=range[1]&&p.vy<-.5&&Math.abs(p.x)<4.3);
 for(const p of choices){spec.targets[0].position=[p.x,p.y];const attempt=probe(spec);if(attempt.game.state!=='won'||!requires.every(k=>attempt.game.events.some(e=>e.type+':'+e.id===k)))continue;
  const trials=[-6,0,6].map(delta=>probe(spec,shifted(spec.solution.actions,delta)));
  if(trials.some(run=>run.game.state!=='won'))continue;
  const stars=robustStars(trials.map(run=>run.path),spec.id);if(!stars)continue;spec.stars=stars.map(p=>p.map(v=>+v.toFixed(5)));
  const checked=probe(spec);if(checked.game.state!=='won'||checked.game.result.stars!==3)continue;
  if([-6,6].some(delta=>{const g=probe(spec,shifted(spec.solution.actions,delta)).game;return g.state!=='won'||g.result.stars!==3;}))continue;
  spec.prey=[...spec.bodies[0].position];spec.target=[...spec.targets[0].position];spec.optimalCuts=spec.solution.actions.length;spec.solution.durationTicks=checked.game.tick;spec.solution.expectedEvents=requires;spec.solution.verifiedStars=3;validateLevel(spec);return spec;
 }
 throw Error(`Cannot fit Garden ${def.id}: ${route.game.lossReason}, choices=${choices.length}`);
}
const first={...clone(legacy[0]),name:'Sợi tơ đầu tiên',hint:'Vuốt ngang qua sợi tơ để ruồi rơi qua ba ngôi sao xuống nhện.',contentVersion:'garden-v2'};
const highBody=[-1.5,4.5],eightBody=[-.3,4.7],nineBody=[-.4,4.8],sixBody=[.3,4.6];
const definitions=[first,
 base(2,'Bên trái trước','Cắt tơ trái trước. Đợi ruồi nghiêng sang phải rồi cắt sợi còn lại.',{ropes:sides(),solution:{actions:[cut('a'),cut('b',16)]}}),
 base(3,'Chiếc võng đung đưa','Quan sát đường đu sang phải; cắt sợi tơ khi ruồi đi qua giữa.',{bodies:[{id:'fly',type:'Fly',position:[-1.7,5.2]}],ropes:[rope('a',[0,6.1],[-1.7,5.2])],solution:{actions:[cut('a',44)]},targetRange:[1.3,2.0]}),
 base(4,'Ngôi sao trên cao','Giữ tơ cho ruồi đu lên ngôi sao cao. Khi ruồi quay xuống, hãy cắt để tới nhện.',{bodies:[{id:'fly',type:'Fly',position:highBody,velocity:[2,-2]}],ropes:[rope('a',[0,6],highBody)],solution:{actions:[cut('a',80)]},targetRange:[1.2,1.8]}),
 base(5,'Vòng qua chiếc lá','Tấm lá chắn ở dưới. Lấy đà sang phải để vòng qua mép lá rồi mới thả.',{ropes:sides(),objects:[{id:'leaf-shield',type:'LeafPlatform',position:[.1,2.7],w:1.7,h:.2,rotation:.05}],solution:{actions:[cut('a'),cut('b',30)]}}),
 base(6,'Chọn lối bên trái','Nhện chờ ở bên trái. Cắt tơ phải để lấy đà về phía ba ngôi sao.',{bodies:[{id:'fly',type:'Fly',position:sixBody}],ropes:sides(sixBody,[-1.6,6.1],[2.3,6.4]),solution:{actions:[cut('b'),cut('a',32)]}}),
 base(7,'Sợi tơ đàn hồi','Sợi tơ xanh co lại sẽ nâng ruồi lên. Cắt tơ để thả ruồi qua ba sao.',{bodies:[{id:'fly',type:'Fly',position:[.2,4.5]}],ropes:[rope('a',[.2,6.3],[.2,4.5],{type:'elastic',length:1,stiffness:26,damping:1})],solution:{actions:[cut('a',30)]},requires:['elastic:a']}),
 base(8,'Đừng chạm gai','Không thả thẳng xuống gai. Cắt tơ trái, đu qua bên phải rồi thả xuống nhện.',{bodies:[{id:'fly',type:'Fly',position:eightBody}],ropes:sides(eightBody,[-2.1,6.4],[1.8,6.4]),objects:[{id:'garden-spikes',type:'SpikeTrap',position:[-.3,2.8],w:1.2,h:.35}],solution:{actions:[cut('a'),cut('b',38)]},targetRange:[1.3,2]}),
 base(9,'Ba sợi tơ một lối đi','Cắt tơ trái và tơ giữa. Giữ sợi bên phải đủ lâu để lấy đà tới nhện.',{bodies:[{id:'fly',type:'Fly',position:nineBody}],ropes:[rope('a',[-2.4,6.4],nineBody),rope('middle',[0,6.5],nineBody),rope('b',[2.4,6.4],nineBody)],solution:{actions:[cut('a'),cut('middle',12),cut('b',48)]},targetRange:[1.5,2.3]}),
 base(10,'Người bạn của khu vườn','Giữ tơ đàn hồi bên phải để kéo ruồi vòng qua gai. Quan sát trước khi cắt sợi cuối.',{ropes:[rope('a',[-2,6.4]),rope('b',[1.8,6.3],[0,4.5],{type:'elastic',length:1.6,stiffness:14,damping:.8})],objects:[{id:'final-spikes',type:'SpikeTrap',position:[0,2.7],w:1.4,h:.35}],solution:{actions:[cut('a'),cut('b',25)]},requires:['elastic:b'],targetRange:[1.2,2.2]})
];
const evidence=[];
for(const def of definitions){let spec;try{spec=fit(def);}catch(error){if(def.id!==10)throw error;for(const tick of [15,20,30,35,40,45,50,60]){try{spec=fit({...def,solution:{actions:[cut('a'),cut('b',tick)]}});break;}catch{}}if(!spec)throw error;}
 const result=probe(spec).game;
 const probes=[];const actions=spec.solution.actions;
 const candidates=[['all-at-zero',actions.map(a=>({...a,tick:0}))],['early-last',actions.map((a,i)=>({...a,tick:i===actions.length-1?Math.max(actions[i-1]?.tick??0,a.tick-12):a.tick}))]];
 if(actions.length>1)candidates.push(['wrong-order',actions.map((a,i)=>({...a,id:actions[actions.length-1-i].id}))]);
 for(const [label,input]of candidates){const run=probe(spec,input).game;probes.push({label,inputs:input,outcome:run.state,stars:run.result?.stars??0,loss:run.lossReason,mechanicEvents:run.events.filter(e=>['platform','elastic','bounce','lost'].includes(e.type))});}
 if(spec.objects.length){const empty=clone(spec);empty.objects=[];const run=probe(empty,candidates[0][1]).game;probes.push({label:'direct-without-obstacles',inputs:candidates[0][1],outcome:run.state,stars:run.result?.stars??0,loss:run.lossReason,mechanicEvents:run.events.filter(e=>['platform','lost'].includes(e.type))});}
 if(spec.ropes.some(r=>r.type==='elastic')){const rigid=clone(spec);for(const r of rigid.ropes)if(r.type==='elastic')r.type='distance';const run=probe(rigid).game;probes.push({label:'replace-elastic-with-rigid',inputs:rigid.solution.actions,outcome:run.state,stars:run.result?.stars??0,loss:run.lossReason,mechanicEvents:run.events.filter(e=>['platform','elastic','lost'].includes(e.type))});}
 const timing=[];for(const delta of [-12,-6,6,12]){const inputs=actions.map((a,i)=>({...a,tick:i===actions.length-1?Math.max(actions[i-1]?.tick??0,a.tick+delta):a.tick}));const run=probe(spec,inputs).game;timing.push({delta,stars:run.result?.stars??0,outcome:run.state});}
 await writeFile(`public/spider/levels/${String(spec.id).padStart(2,'0')}.js`,'// Garden v2 authored configuration; physical replay verified offline.\nexport default '+JSON.stringify(spec,null,2)+';\n');
 evidence.push({id:spec.id,name:spec.name,initialState:spec,inputs:result.trace.map(a=>({...a,seconds:a.tick/60})),elapsed:result.time,ticks:result.tick,stars:result.result.stars,probes,timing});console.log(JSON.stringify({id:spec.id,seconds:result.time,stars:result.result.stars,target:spec.target,probes,timing}));
}
await mkdir('reports/spider-task-05',{recursive:true});await writeFile('reports/spider-task-05/garden-design.json',JSON.stringify(evidence,null,2));
