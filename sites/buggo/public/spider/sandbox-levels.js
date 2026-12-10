// Developer-only samples. Never registered in the campaign/map or online score flow.
// Stable mechanic fixtures must not silently become different examples as chapters evolve.
import {SPIDER_LEVELS as baseline} from './legacy-v1/levels.js';
const [elastic,bounce,wind,bubble,platform,rock,pulley,switches,conveyor,gravity,fragile,multi,movingSpider,automatic,first]=[34,11,23,38,26,36,27,28,30,47,35,41,48,32,1].map(id=>baseline[id-1]);
import {normalizeLegacyLevel} from './level-schema.js';
import {replaySolution} from './physics.js';

const sample=(sandboxId,title,source)=>({sandboxId,title,spec:{...structuredClone(source),sandboxId}});
const samples=[
 sample('elastic','Tơ đàn hồi',elastic),sample('bounce','Nấm bật',bounce),sample('wind','Vùng gió',wind),sample('bubble','Bong bóng / chạm vỡ',bubble),
 sample('platform','Bệ di chuyển',platform),sample('rock','Đá rơi',rock),sample('pulley','Ròng rọc / vật nặng',pulley),sample('switch-door','Công tắc / cửa',switches),
 sample('conveyor','Băng chuyền / chuỗi cơ quan',conveyor),sample('gravity','Đảo trọng lực',gravity),sample('timed-rope','Tơ tự đứt',fragile),sample('multi-fly','Nhiều ruồi',multi),
 sample('moving-spider','Nhện di chuyển',movingSpider),sample('automatic-anchor','Neo tự động',automatic)
];
function fresh(id,title,objects,extra={}){return sample(id,title,{...structuredClone(first),objects,solution:{actions:[{kind:'cut',id:'a',tick:0}]},...extra});}
const portals=()=>[
 {id:'entry',type:'TeleportPortal',position:[0,3.4],radius:.4,pair:'exit',cooldownSeconds:.35},
 {id:'exit',type:'TeleportPortal',position:[2,3.5],radius:.4,pair:'entry',cooldownSeconds:.35}
];
const destination={targets:[{id:'spider',position:[2,1]}],target:[2,1],stars:[[0,4],[2,2.7],[2,1.9]]};
samples.push(
 fresh('portal','Portal / cooldown',portals(),destination),
 fresh('spikes','Bẫy gai',[{id:'spikes',type:'SpikeTrap',position:[1.5,2.5],w:1,h:.3}]),
 fresh('electric','Bẫy điện / cảnh báo',[{id:'electric',type:'ElectricTrap',position:[1.7,2.8],w:1,h:.3,period:2,activeSeconds:.5,warningSeconds:.5}],{solution:{actions:[{kind:'cut',id:'a',tick:120}]}}),
 fresh('bee','Ong tuần tra',[{id:'bee',type:'PatrolBee',position:[2,3],radius:.26,motion:{x:.7,speed:2}}]),
 fresh('timed-stars','Sao giới hạn thời gian',[],{starWindows:[{index:0,from:0,until:4},{index:1,from:.1,until:4},{index:2,from:.2,until:4}]}),
 fresh('combined','Portal + gió + điện + ong + gai',[
  ...portals(),{id:'wind',type:'WindFan',position:[2,2.8],w:1.3,h:3,force:[0,-.5]},
  {id:'electric',type:'ElectricTrap',position:[3.5,2.8],w:.6,h:.3,period:2,activeSeconds:.5,warningSeconds:.5},
  {id:'bee',type:'PatrolBee',position:[-2,2.5],radius:.25,motion:{x:.5,speed:2}},
  {id:'spikes',type:'SpikeTrap',position:[-1.2,1.3],w:.6,h:.3}
 ],{...destination,starWindows:[{index:1,from:0,until:5}]})
);

export const MECHANICS_SANDBOX=samples.map(sample=>{
 const spec=normalizeLegacyLevel(sample.spec),{game}=replaySolution(spec);
 if(game.state!=='won'||game.result.stars!==3)throw Error(`Sandbox ${sample.sandboxId}: reference ${game.state}/${game.result?.stars??0}`);
 spec.solution.durationTicks=game.tick;spec.solution.verifiedStars=3;
 return {...sample,spec};
});
