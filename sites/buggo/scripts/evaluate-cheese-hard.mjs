import fs from 'node:fs';import {CombatRacing,TRACK_LENGTH,replayCombatRacing} from '../public/mouse/combat-racing.js';import {CombatRacing as Old} from '../public/mouse/combat-racing-v3.js';
const results=[];for(let seed=1;seed<=32;seed++)for(const [name,Engine]of [['previous',Old],['hard',CombatRacing]]){
 const g=new Engine(seed);g.start();let aiUses=0,warnings=0,maxSpeed=0;
 while(g.state==='playing'&&g.tick<18000){
  if(g.countdown===0){if(g.tick%4===0){let lane=0;const box=!g.item&&g.itemBoxes.find(b=>!b.taken&&b.progress>g.progress+1&&b.progress<g.progress+10),food=g.cheese.find(c=>!c.collected&&c.progress>g.progress+1&&c.progress<g.progress+10);lane=(box||food)?.lane??0;
   if(g.cat&&g.cat.age<1.7)lane=g.cat.lane>=0?-1.8:1.8;
   const hazard=(g.hazardSchedule??[Math.floor(g.progress/TRACK_LENGTH)*TRACK_LENGTH+.68*TRACK_LENGTH]).find(p=>p>g.progress&&p-g.progress<14);if(hazard&&Math.abs(lane-(g.hazardLane??0))<1)lane=(g.hazardLane??0)>=0?-2.4:2.4;
   g.command({kind:'drive',throttle:0,steer:Math.max(-1,Math.min(1,(g.lane-lane)*1.8)),drift:false});
  }
  if(g.item)g.command({kind:'item'});if(g.energy===10)g.command({kind:'cheeseTurbo'});if(g.nitro>=.35&&g.nitroTime<=0)g.command({kind:'nitro'});if(g.jump>.2&&!g.trick)g.command({kind:'trick'});
 }
 g.step();aiUses+=g.events.filter(e=>e.type==='itemUse').length;warnings+=g.events.filter(e=>e.type==='hazardWarning').length;maxSpeed=Math.max(maxSpeed,...g.ai.map(a=>a.speed));g.events.length=0;
 }
 const result={seed,name,state:g.state,time:g.time,rank:g.finishRank,score:g.score,picked:g.picked,lost:g.lost,aiAndPlayerItemUses:aiUses,warnings,maxAISpeed:maxSpeed};if(name==='hard'&&replayCombatRacing(g.trace,seed)?.score!==g.score)throw Error('Replay mismatch');results.push(result);
}
fs.writeFileSync('reports/cheese-hard/bot-results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(['previous','hard'].map(name=>{const rows=results.filter(r=>r.name===name);return {name,seeds:rows.length,finished:rows.filter(r=>r.state==='over').length,wins:rows.filter(r=>r.rank===1).length,meanRank:rows.reduce((n,r)=>n+r.rank,0)/rows.length,meanTime:rows.reduce((n,r)=>n+r.time,0)/rows.length,meanItemUses:rows.reduce((n,r)=>n+r.aiAndPlayerItemUses,0)/rows.length};})));
