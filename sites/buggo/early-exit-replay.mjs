// Explicit early exits use the live rules only; historical completed replay stays immutable.
import {createProgression} from './public/gameplay/progression.js';
import {PROGRESSION_RULES} from './public/gameplay/levels.js';
import {FIELD,MAX_ROUND_TICKS,SHOT_TICKS} from './public/gameplay/round-state.js';
import {Colony,ANT_RULES} from './public/ants/engine.js';
import {RoachRunner,ROACH_RUNNER_RULES} from './public/cockroach/runner-engine.js';
import {HomeDefender,DEFENDER_RULES} from './public/home-defender/engine.js';
import {CombatRacing} from './public/mouse/combat-racing.js';
import {CHEESE_RACING_RULES} from './public/mouse/engine.js';
import {SpiderPuzzle,SPIDER_RULES} from './public/spider/engine.js';
import {SPIDER_LEVELS,loadChapter} from './public/spider/levels.js';

const fields=(value,keys)=>value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).every(key=>keys.includes(key));
const bounded=(value,max)=>Number.isFinite(value)&&Math.abs(value)<=max;
const indexed=c=>Number.isInteger(c.index)&&c.index>=0&&c.index<=5;
const defenderAction=(g,c)=>c.kind==='move'?g.command(c,false):['upgrade','buy','sell','lock'].includes(c.kind)?g[c.kind](c.index,false):g[c.kind](false);

export async function replayEarlyExit(rules,trace,seed,endTick){
 if(!Number.isSafeInteger(endTick)||endTick<0||!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff)return null;
 if(rules===PROGRESSION_RULES){
  if(endTick>MAX_ROUND_TICKS||!fields(trace,['ticks','shots'])||trace.ticks!==endTick||!Array.isArray(trace.shots)||trace.shots.length>Math.floor(endTick/SHOT_TICKS)+1)return null;
  const g=createProgression(seed);let last=-SHOT_TICKS;
  for(const shot of trace.shots){
   if(!Array.isArray(shot)||shot.length!==3)return null;const [tick,x,y]=shot;
   if(!Number.isSafeInteger(tick)||tick<last+SHOT_TICKS||tick>endTick||!Number.isFinite(x)||x<0||x>FIELD.width||!Number.isFinite(y)||y<0||y>FIELD.height)return null;
   g.step(tick-g.tick);if(g.tick!==tick||!g.aim(x,y))return null;last=tick;
  }
  g.step(endTick-g.tick);return g.tick===endTick?{score:g.score,caught:g.caught,level:g.level,seconds:g.elapsed,completed:g.state==='GAME_OVER'}:null;
 }
 let g,max,length,keys,validate,apply;
 if(rules===ANT_RULES){max=3600;length=10000;g=new Colony(seed);g.state='playing';
  keys=c=>c.kind==='skill'?['tick','kind','index']:['tick','kind','x','z'];
  validate=c=>c.kind==='skill'?Number.isInteger(c.index)&&c.index>=0&&c.index<=6:['move','target'].includes(c.kind)&&bounded(c.x,12)&&bounded(c.z,12);
 }else if(rules===ROACH_RUNNER_RULES){max=216000;length=30000;g=new RoachRunner(seed);g.state='playing';
  keys=c=>c.kind==='lane'?['tick','kind','direction']:['tick','kind'];
  validate=c=>['lane','jump','slide','dash'].includes(c.kind)&&(c.kind!=='lane'||Number.isInteger(c.direction)&&Math.abs(c.direction)===1);
 }else if(rules===DEFENDER_RULES){max=20000;length=12000;g=new HomeDefender(seed);g.start();
  keys=c=>c.kind==='move'?['tick','kind','x','z']:['upgrade','buy','sell','lock'].includes(c.kind)?['tick','kind','index']:['tick','kind'];
  validate=c=>c.kind==='move'?bounded(c.x,1)&&bounded(c.z,1):['upgrade','buy','sell','lock'].includes(c.kind)?indexed(c):['merge','reroll','nextWave'].includes(c.kind);
  apply=defenderAction;
 }else if(rules===CHEESE_RACING_RULES){max=18000;length=12000;g=new CombatRacing(seed);g.start();
  keys=c=>c.kind==='drive'?['tick','kind','throttle','steer','drift']:['tick','kind'];
  validate=c=>['drive','nitro','reset','item','cheeseTurbo','trick'].includes(c.kind)&&(c.kind!=='drive'||bounded(c.throttle,1)&&bounded(c.steer,1)&&typeof c.drift==='boolean');
 }else if(rules===SPIDER_RULES){
  max=1200;length=1200;if(seed<1||seed>50)return null;
  await loadChapter(Math.ceil(seed/10));const spec=SPIDER_LEVELS[seed-1];if(!spec||spec.pending||spec.id!==seed)return null;
  g=new SpiderPuzzle(spec);g.start();keys=()=>['tick','kind','id'];validate=c=>['cut','pop'].includes(c.kind)&&typeof c.id==='string'&&c.id.length<=80;
  apply=(game,c)=>game[c.kind](c.id);
 }else return null;
 if(endTick>max||!Array.isArray(trace)||trace.length>length)return null;
 let previous=-1;
 for(const c of trace){
  if(!fields(c,keys(c??{}))||!Number.isSafeInteger(c.tick)||c.tick<previous||c.tick>endTick||c.tick>=max||!validate(c))return null;
  previous=c.tick;
 }
 let index=0;
 while(true){
  while(trace[index]?.tick===g.tick){if(!['playing',...(rules===DEFENDER_RULES?['shop','levelup']:[])].includes(g.state))return null;if(apply){if(!apply(g,trace[index++]))return null;}else g.command(trace[index++],false);}
  if(g.tick===endTick)break;
  if(g.state!=='playing')return null;
  const before=g.tick;g.step();g.events.length=0;if(g.tick!==before+1)return null;
 }
 if(index!==trace.length)return null;
 if(rules===SPIDER_RULES){const completed=g.state==='won';return {score:completed?g.result.stars:g.stars.filter(star=>star.collected).length,level:g.level,caught:g.captureOrder.length,seconds:g.time,perfect:completed&&g.result.perfect,completed};}
 return {score:g.score,level:g.level,caught:rules===ANT_RULES?g.delivered:rules===ROACH_RUNNER_RULES?g.collected:rules===DEFENDER_RULES?g.kills:g.picked,seconds:g.time,completed:['over','victory'].includes(g.state)};
}
