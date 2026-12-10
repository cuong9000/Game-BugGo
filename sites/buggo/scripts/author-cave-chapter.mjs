// Offline authoring only. Fixed level configurations are emitted after real simulator replay.
import {mkdir,writeFile} from 'node:fs/promises';
import {SpiderSimulation,validateLevel,segmentDistance} from '../public/spider/physics.js';
const clone=structuredClone,cut=(id,tick=0)=>({kind:'cut',id,tick});
const rope=(id,p,anchor=[p[0],p[1]+1.4],slack=0,extra={})=>({id,body:'fly',anchor,length:Math.hypot(anchor[0]-p[0],anchor[1]-p[1])+slack,type:'distance',...extra});
function base(id,name,hint,p=[0,6]){return {id,name,hint,world:4,chapter:4,worldName:'Hang \u0111\u1ed9ng t\u01a1 nh\u1ec7n',worldTone:'#6f83bd',environment:'cave',roundSeconds:20,gravity:[0,-4.8],difficulty:'Expert',contentVersion:'cave-v2',special:id===40,bodies:[{id:'fly',type:'Fly',position:p}],targets:[{id:'spider',position:[99,99],radius:.52}],ropes:[rope('a',p),rope('b',p,[p[0]-.9,p[1]+1.3],.25)],objects:[],stars:[[99,99],[98,99],[97,99]],solution:{actions:[cut('b',20),cut('a',100)]},required:[],range:[1,2.2]};}
const spike=(id,p,w=.35,h=1.2)=>({id,type:'CrystalObstacle',position:p,w,h});
const portals=(a,b,rotation=0)=>[{id:'entry',type:'TeleportPortal',position:a,radius:.38,pair:'exit',velocityRotation:rotation},{id:'exit',type:'TeleportPortal',position:b,radius:.38,pair:'entry'}];
function probe(s,actions=s.solution.actions){const game=new SpiderSimulation({...s,solution:{actions}}),path=[];game.start();while(game.state==='playing'&&game.tick<1200){for(const a of actions)if(a.tick===game.tick)game[a.kind](a.id);path.push({tick:game.tick,x:game.x,y:game.y,vx:game.vx,vy:game.vy});game.step();}return {game,path};}
const shifted=(a,d=0,j=0)=>a.map((x,i)=>({...x,tick:Math.max(0,x.tick+d+(i===a.length-1?j:0))}));
const droute=(p,path)=>{let best=Infinity;for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i];if(Math.hypot(b.x-a.x,b.y-a.y)>.5)continue;best=Math.min(best,segmentDistance([a.x,a.y],[b.x,b.y],p));}return best;};
function starsFor(paths){const ref=paths[0],pool=[];for(let i=2;i<ref.length-1;i+=2){const p=ref[i],pt=[p.x,p.y];if(p.y<.5||p.y>7.7||Math.hypot(p.x-ref[0].x,p.y-ref[0].y)<.5)continue;if(paths.every(path=>droute(pt,path)<.24))pool.push({pt,i});}for(const a of pool){for(const z of pool.toReversed()){if(z.i<=a.i||Math.hypot(...z.pt.map((v,i)=>v-a.pt[i]))<1.2)continue;const m=pool.find(b=>b.i>a.i&&b.i<z.i&&Math.hypot(...b.pt.map((v,i)=>v-a.pt[i]))>.55&&Math.hypot(...b.pt.map((v,i)=>v-z.pt[i]))>.55);if(m)return [a.pt,m.pt,z.pt].map(pt=>pt.map(n=>+n.toFixed(5)));}}return null;}
const defs=[];
{
const s=base(31,"Nh\u1ec7n qua c\u1eeda hang","Quan s\u00e1t nh\u1ec7n \u0111i ngang c\u1eeda hang. C\u1eaft t\u01a1 ph\u1ee5 r\u1ed3i th\u1ea3 ru\u1ed3i khi nh\u1ec7n quay l\u1ea1i.",[-.5,6]);s.targets[0].motion={x:1.15,speed:.75,phase:.4};s.solution.actions=[cut('b',20),cut('a',90)];s.objects=[spike('left-crystal',[-1.75,3.5],.5,2.2),spike('right-crystal',[.85,3.2],.5,1.6)];defs.push(s);
}
{
const p=[-1.4,5.8],s=base(32,"Neo t\u01a1 tr\u00f4i ngang","C\u1eaft t\u01a1 tr\u00e1i \u0111\u1ec3 neo \u0111ang tr\u00f4i k\u00e9o ru\u1ed3i qua m\u00e9p \u0111\u00e1. \u0110\u1ee3i neo \u0111\u01b0a ru\u1ed3i sang ph\u1ea3i r\u1ed3i th\u1ea3.",p);s.ropes=[rope('a',p,[-.2,7],0,{motion:{x:.55,speed:.4,phase:0}}),rope('b',p,[-2.3,7],.1)];s.solution.actions=[cut('b',15),cut('a',90)];s.objects=[spike('lower-crystal',[-1.5,3.5],.7,1.8)];s.range=[1.2,2.2];defs.push(s);
}
{
const s=base(33,"Hai mi\u1ec7ng hang","Th\u1ea3 ru\u1ed3i v\u00e0o c\u1ed5ng t\u00edm. C\u1ed5ng xanh \u0111\u01b0a ru\u1ed3i sang khoang b\u00ean ph\u1ea3i.");s.objects=[...portals([0,4.3],[2.4,4.4]),spike('divider',[1.2,3.5],.35,4.6)];s.required=['teleport:entry'];defs.push(s);
}
{
const s=base(34,"C\u1ed5ng b\u1ebb h\u01b0\u1edbng","C\u1ed5ng t\u00edm xoay \u0111\u00e0 r\u01a1i sang ph\u1ea3i. Th\u1ea3 ru\u1ed3i r\u1ed3i theo \u0111\u01b0\u1eddng cong qua khe \u0111\u00e1.",[-2,6]);s.objects=[...portals([-2,4.5],[-.5,3.7],Math.PI/2),spike('wall',[-1.15,2.2],.25,2.3)];s.required=['teleport:entry'];s.range=[1.3,3];defs.push(s);
}
{
const s=base(35,"\u0110\u00e1 treo s\u1eafp r\u01a1i","T\u01a1 h\u1ed3ng d\u01b0\u1edbi h\u00f2n \u0111\u00e1 b\u00e1o tr\u01b0\u1edbc nh\u1ecbp r\u01a1i. \u0110\u1ee3i \u0111\u00e1 r\u01a1i kh\u1ecfi \u0111\u01b0\u1eddng r\u1ed3i th\u1ea3 ru\u1ed3i.");s.bodies.push({id:'rock',type:'FallingRock',role:'weight',position:[0,3.9],radius:.35,visualStyle:'cave-warning'});s.ropes.push({id:'rock-timer',body:'rock',anchor:[0,7.6],length:3.7,type:'fragile',breakAfter:1.2,visualStyle:'cave-warning',warningSeconds:1});s.solution.actions=[cut('b',25),cut('a',155)];s.objects=[spike('left-pillar',[-1.1,2.5],.35,2),spike('right-pillar',[1.1,2.5],.35,2)];s.required=['ropeBreak:rock-timer'];s.range=[1.2,1.9];defs.push(s);
}
{
const s=base(36,"Gi\u1ecdt t\u01a1 ng\u01b0\u1ee3c tr\u1ecdng l\u1ef1c","R\u01a1i qua tinh th\u1ec3 \u0111\u1ea3o tr\u1ecdng l\u1ef1c. Ru\u1ed3i ch\u1eadm l\u1ea1i r\u1ed3i bay l\u00ean nh\u1ec7n \u1edf tr\u1ea7n hang.",[-.8,6]);s.objects=[{id:'gravity',type:'GravitySwitch',position:[-.8,3.4],w:.9,h:.24,gravity:[0,4.8]},spike('left-tooth',[-1.8,4.3],.4,1.5),spike('right-tooth',[.2,4.3],.4,1.5)];s.required=['gravity:gravity'];s.range=[6.6,7.7];s.upward=true;defs.push(s);
}
{
const p=[-.9,5.8],s=base(37,"S\u1ee3i t\u01a1 h\u1ed3ng cu\u1ed1i c\u00f9ng","C\u1eaft hai t\u01a1 ch\u1ed1ng hai b\u00ean. T\u01a1 h\u1ed3ng c\u00f2n l\u1ea1i gi\u1eef ru\u1ed3i r\u1ed3i t\u1ef1 \u0111\u1ee9t sau nh\u1ecbp c\u1ea3nh b\u00e1o.",p);s.ropes=[rope('a',p,[-.9,7.2],0,{type:'fragile',breakAfter:2.1,visualStyle:'cave-warning',warningSeconds:1}),rope('b',p,[-2,7.2]),rope('c',p,[.2,7.2])];s.solution.actions=[cut('b',20),cut('c',65)];s.objects=[spike('launch-tooth',[-1.9,3.5],.5,1.6),spike('right-tooth',[.1,3.4],.5,1.8)];s.required=['ropeBreak:a'];s.range=[1.1,2];defs.push(s);
}
{
const s=base(38,"Khe \u0111\u00e1 di \u0111\u1ed9ng","Theo nh\u1ecbp hai m\u1ecfm \u0111\u00e1. Th\u1ea3 ru\u1ed3i khi khe \u0111\u00e1 \u0111i qua \u0111\u01b0\u1eddng r\u01a1i.");s.objects=[{id:'left-jaw',type:'CrystalObstacle',position:[-1.05,3.3],w:1.2,h:.5,motion:{x:.65,speed:.5,phase:1.2}},{id:'right-jaw',type:'CrystalObstacle',position:[1.05,3.3],w:1.2,h:.5,motion:{x:.65,speed:.5,phase:1.2}}];s.solution.actions=[cut('b',20),cut('a',170)];s.range=[1,1.9];defs.push(s);
}
{
const s=base(39,"Ba \u0111\u1ed1m s\u00e1ng t\u1eaft d\u1ea7n","Ba sao s\u1ebd t\u1eaft l\u1ea7n l\u01b0\u1ee3t. Th\u1ea3 ru\u1ed3i qua khe ngay sau khi c\u1eaft t\u01a1 ph\u1ee5.", [.7,6.4]);s.solution.actions=[cut('b',15),cut('a',65)];s.objects=[spike('left-tooth',[-.4,3.5],.45,2),spike('right-tooth',[1.8,3.7],.45,1.6)];s.timed=true;defs.push(s);
}
{
const p=[-2.2,6],s=base(40,"Nh\u1ec7n \u1edf tr\u1ea7n hang","C\u1eaft t\u01a1 ph\u1ee5 r\u1ed3i th\u1ea3 ru\u1ed3i qua c\u1ed5ng. Tinh th\u1ec3 xanh \u0111\u1ea3o tr\u1ecdng l\u1ef1c; nh\u1ec7n \u0111ang \u0111\u1ee3i tr\u00ean tr\u1ea7n.",p);s.ropes.push(rope('c',p,[-1.3,7.4],.4));s.solution.actions=[cut('c',15),cut('b',45),cut('a',100)];s.objects=[...portals([-2.2,4.5],[1.3,4.3]),{id:'gravity',type:'GravitySwitch',position:[1.3,2.6],w:1,h:.24,gravity:[0,4.8]},spike('divider',[-.2,3.6],.35,4.3)];s.targets[0].motion={x:.8,speed:.6,phase:1};s.required=['teleport:entry','gravity:gravity'];s.range=[7,7.7];s.upward=true;defs.push(s);
}
function fit(def){const s=clone(def),required=s.required,range=s.range,up=s.upward,timed=s.timed;delete s.required;delete s.range;delete s.upward;delete s.timed;s.optimalCuts=s.solution.actions.length;const ref=probe(s),last=s.solution.actions.at(-1).tick;
const choices=ref.path.filter(p=>p.tick>last+15&&p.y>=range[0]&&p.y<=range[1]&&(up?p.vy>.2:p.vy<-.2)&&Math.abs(p.x)<4.5);
for(const pt of choices){const m=s.targets[0].motion,t=(pt.tick/60)*(m?.speed??1)+(m?.phase??0);s.targets[0].position=[pt.x-(m?.x??0)*Math.sin(t),pt.y];const runs=[probe(s,shifted(s.solution.actions,0,-6)),probe(s),probe(s,shifted(s.solution.actions,16,6)),probe(s,shifted(s.solution.actions,16,-6))];if(runs.some(r=>r.game.state!=='won'||!required.every(k=>r.game.events.some(e=>e.type+':'+e.id===k))))continue;const stars=starsFor(runs.map(r=>r.path));if(!stars)continue;s.stars=stars;if(timed){const r=probe(s),times=s.stars.map((_,i)=>r.game.events.find(e=>e.type==='star'&&e.id===i));s.starWindows=s.stars.map((_,i)=>({index:i,from:0,until:Math.min(19,3.2+i*.65)}));}
const g=probe(s).game;if(g.result?.stars!==3)continue;let bad=false;for(const d of [0,8,16])for(const j of [-6,0,6]){const g=probe(s,shifted(s.solution.actions,d,j)).game;if(g.result?.stars!==3)bad=true;}if(bad)continue;s.prey=[...s.bodies[0].position];s.target=[...s.targets[0].position];s.solution={...s.solution,durationTicks:g.tick,verifiedStars:3,expectedEvents:required};validateLevel(s);return s;}throw Error('Cannot fit '+s.id+' '+ref.game.state+'/'+ref.game.lossReason+' choices '+choices.length+' events '+JSON.stringify(ref.game.events));}
const evidence=[];await mkdir('reports/spider-task-08',{recursive:true});
for(const def of defs){if(process.env.ONLY&&+process.env.ONLY!==def.id)continue;const s=fit(def),r=probe(s),g=r.game,fp=JSON.stringify({tick:g.tick,result:g.result,events:g.events,trace:g.trace});g.restart();while(g.state==='playing'&&g.tick<1200){for(const a of s.solution.actions)if(a.tick===g.tick)g[a.kind](a.id);g.step();}if(fp!==JSON.stringify({tick:g.tick,result:g.result,events:g.events,trace:g.trace}))throw Error('Reset mismatch');
const probes=[];const outcome=(label,copy,actions=copy.solution.actions)=>{const g=probe(copy,actions).game;probes.push({label,inputs:actions,outcome:g.state,stars:g.result?.stars??0,loss:g.lossReason,events:g.events});return g;};
for(const a of s.solution.actions)outcome('skip-'+a.id,s,s.solution.actions.filter(x=>x!==a));
for(const [label,actions]of [['all-at-zero',s.solution.actions.map(a=>({...a,tick:0}))],['late-final-cut',shifted(s.solution.actions,0,180)]])outcome(label,s,actions);
for(const o of s.objects){const c=clone(s),obj=c.objects.find(x=>x.id===o.id);if(o.type==='TeleportPortal'){c.objects=c.objects.filter(x=>x.type!=='TeleportPortal');outcome('remove-portals',c);break;}}
if(s.objects.some(o=>o.type==='GravitySwitch')){const c=clone(s);c.objects.find(o=>o.type==='GravitySwitch').gravity=[0,-4.8];outcome('disable-gravity-flip',c);}
if(s.id===34){const c=clone(s);c.objects.find(o=>o.id==='entry').velocityRotation=0;outcome('disable-portal-rotation',c);}
if([31,40].includes(s.id)){const c=clone(s);delete c.targets[0].motion;outcome('freeze-spider-at-origin',c);}
if(s.id===32){const c=clone(s);delete c.ropes[0].motion;outcome('freeze-moving-anchor',c);}
if(s.id===35){const c=clone(s);c.ropes.find(r=>r.id==='rock-timer').breakAfter=3.2;outcome('rock-falls-during-release',c);}
if(s.id===37){const c=clone(s);c.ropes.find(r=>r.id==='a').type='distance';outcome('disable-rope-expiry',c);}
if(s.id===38){let witness;for(let phase=0;phase<6.3;phase+=.2){const c=clone(s);for(const o of c.objects)o.motion.phase=phase;const g=probe(c).game;if(g.lossReason==='hazard'){witness={phase,outcome:g.state,loss:g.lossReason};break;}}if(!witness)throw Error('Gap has no causal hazard');probes.push({label:'unsafe-gap-phase',...witness});}
if(s.id===39){outcome('miss-expiring-stars',s,shifted(s.solution.actions,210));}
const timing=[];for(let d=0;d<=16;d++)for(let j=-6;j<=6;j++){const g=probe(s,shifted(s.solution.actions,d,j)).game;timing.push({delay:d,jitter:j,outcome:g.state,stars:g.result?.stars??0});}if(timing.some(t=>t.outcome!=='won'||t.stars!==3))throw Error('Timing grid '+s.id);
let independentTiming;if(s.id===40){independentTiming={initialDelayTicks:[0,16],independentActionJitterTicks:[-6,0,6],trials:0,threeStarWins:0,requiredEventPasses:0};for(let d=0;d<=16;d++)for(const a of [-6,0,6])for(const b of [-6,0,6])for(const c of [-6,0,6]){const g=probe(s,s.solution.actions.map((x,i)=>({...x,tick:Math.max(0,x.tick+d+[a,b,c][i])}))).game;independentTiming.trials++;if(g.result?.stars===3)independentTiming.threeStarWins++;if(s.solution.expectedEvents.every(k=>g.events.some(e=>e.type+':'+e.id===k)))independentTiming.requiredEventPasses++;}if(independentTiming.threeStarWins!==independentTiming.trials)throw Error('Finale independent jitter');}
await writeFile('public/spider/levels/'+s.id+'.js','// Cave v2; fixed authored data verified offline.\nexport default '+JSON.stringify(s,null,2)+';\n');evidence.push({id:s.id,name:s.name,initialState:s,inputs:g.trace.map(a=>({...a,seconds:a.tick/60})),ticks:g.tick,elapsed:g.time,stars:g.result.stars,resetVerified:true,events:g.events,probes,timingTolerance:{initialDelayTicks:[0,16],lastActionJitterTicks:[-6,6],trials:timing.length,threeStarWins:timing.filter(t=>t.stars===3).length},timing,...(independentTiming?{independentTiming}:{})});console.log(JSON.stringify({id:s.id,ticks:g.tick,stars:g.result.stars,probes:probes.map(p=>({label:p.label,outcome:p.outcome,stars:p.stars}))}));}
await writeFile('reports/spider-task-08/cave-design.json',JSON.stringify(evidence,null,2));
