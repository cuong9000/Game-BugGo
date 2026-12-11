import {createProgression as historicalProgression} from './public/gameplay/progression-v3.js';
// Explicit early exits use the live rules only; historical completed replay stays immutable.
import {createProgression} from './public/gameplay/progression.js';
import {PROGRESSION_RULES,PRE_HARD_PROGRESSION_RULES} from './public/gameplay/levels.js';
import {FIELD,MAX_ROUND_TICKS,SHOT_TICKS} from './public/gameplay/round-state.js';
import {Colony,ANT_RULES} from './public/ants/engine.js';
import {Colony as ColonyV2,ANT_RULES as ANT_V2_RULES} from './public/ants/engine-v2.js';
import {Colony as ColonyV1,ANT_RULES as ANT_V1_RULES} from './public/ants/engine-v1.js';
import {RoachRunner,ROACH_RUNNER_RULES} from './public/cockroach/runner-engine.js';
import {RoachRunner as RoachRunnerV3,ROACH_RUNNER_RULES as ROACH_RUNNER_V3_RULES} from './public/cockroach/runner-engine-v3.js';
import {RoachRunner as RoachRunnerV2,ROACH_RUNNER_RULES as ROACH_RUNNER_V2_RULES} from './public/cockroach/runner-engine-v2.js';
import {HomeDefender,DEFENDER_RULES} from './public/home-defender/engine.js';
import {HomeDefender as DefenderV6,DEFENDER_RULES as DEFENDER_V6_RULES} from './public/home-defender/engine-v6.js';
import {CombatRacing,CHEESE_RACING_RULES as CHEESE_CURRENT_RULES} from './public/mouse/combat-racing.js';
import {CombatRacing as CombatV2} from './public/mouse/combat-racing-v2.js';
import {CombatRacing as CombatV3,CHEESE_RACING_RULES as CHEESE_V3_RULES} from './public/mouse/combat-racing-v3.js';
import {CHEESE_RACING_RULES} from './public/mouse/engine.js';
import {SpiderPuzzle,SPIDER_RULES} from './public/spider/engine.js';
import {SpiderPuzzle as SpiderV2,SPIDER_RULES as SPIDER_V2_RULES} from './public/spider/legacy-v2/engine.js';
import {SPIDER_LEVELS as SPIDER_V2_LEVELS,loadChapter as loadSpiderV2Chapter} from './public/spider/legacy-v2/levels.js';
import {SPIDER_LEVELS,loadChapter} from './public/spider/levels.js';

const fields=(value,keys)=>value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).every(key=>keys.includes(key));
const bounded=(value,max)=>Number.isFinite(value)&&Math.abs(value)<=max;
const indexed=c=>Number.isInteger(c.index)&&c.index>=0&&c.index<=5;
const defenderAction=(g,c)=>c.kind==='move'?g.command(c,false):['upgrade','buy','sell','lock'].includes(c.kind)?g[c.kind](c.index,false):g[c.kind](false);

export async function replayEarlyExit(rules,trace,seed,endTick){
 if(!Number.isSafeInteger(endTick)||endTick<0||!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff)return null;
 if([PROGRESSION_RULES,PRE_HARD_PROGRESSION_RULES].includes(rules)){
  if(endTick>MAX_ROUND_TICKS||!fields(trace,['ticks','shots'])||trace.ticks!==endTick||!Array.isArray(trace.shots)||trace.shots.length>Math.floor(endTick/SHOT_TICKS)+1)return null;
  const g=rules===PROGRESSION_RULES?createProgression(seed):historicalProgression(seed);let last=-SHOT_TICKS;
  for(const shot of trace.shots){
   if(!Array.isArray(shot)||shot.length!==3)return null;const [tick,x,y]=shot;
   if(!Number.isSafeInteger(tick)||tick<last+SHOT_TICKS||tick>endTick||!Number.isFinite(x)||x<0||x>FIELD.width||!Number.isFinite(y)||y<0||y>FIELD.height)return null;
   g.step(tick-g.tick);if(g.tick!==tick||!g.aim(x,y))return null;last=tick;
  }
  g.step(endTick-g.tick);return g.tick===endTick?{score:g.score,caught:g.caught,level:g.level,seconds:g.elapsed,completed:g.state==='GAME_OVER'}:null;
 }
 let g,max,length,keys,validate,apply;
 if([ANT_RULES,ANT_V2_RULES,ANT_V1_RULES].includes(rules)){max=3600;length=10000;g=new (rules===ANT_RULES?Colony:rules===ANT_V2_RULES?ColonyV2:ColonyV1)(seed);g.state='playing';
  keys=c=>c.kind==='skill'?['tick','kind','index']:['tick','kind','x','z'];
  validate=c=>c.kind==='skill'?Number.isInteger(c.index)&&c.index>=0&&c.index<=6:['move','target'].includes(c.kind)&&bounded(c.x,12)&&bounded(c.z,12);
 }else if([ROACH_RUNNER_RULES,ROACH_RUNNER_V3_RULES,ROACH_RUNNER_V2_RULES].includes(rules)){max=216000;length=30000;g=new (rules===ROACH_RUNNER_RULES?RoachRunner:rules===ROACH_RUNNER_V3_RULES?RoachRunnerV3:RoachRunnerV2)(seed);g.state='playing';
  keys=c=>c.kind==='lane'?['tick','kind','direction']:['tick','kind'];
  validate=c=>['lane','jump','slide','dash'].includes(c.kind)&&(c.kind!=='lane'||Number.isInteger(c.direction)&&Math.abs(c.direction)===1);
 }else if([DEFENDER_RULES,DEFENDER_V6_RULES].includes(rules)){max=20000;length=12000;g=new (rules===DEFENDER_RULES?HomeDefender:DefenderV6)(seed);g.start();
  keys=c=>c.kind==='move'?['tick','kind','x','z']:['upgrade','buy','sell','lock'].includes(c.kind)?['tick','kind','index']:['tick','kind'];
  validate=c=>c.kind==='move'?bounded(c.x,1)&&bounded(c.z,1):['upgrade','buy','sell','lock'].includes(c.kind)?indexed(c):['merge','reroll','nextWave'].includes(c.kind);
  apply=defenderAction;
 }else if([CHEESE_CURRENT_RULES,CHEESE_V3_RULES,CHEESE_RACING_RULES].includes(rules)){max=18000;length=12000;g=new (rules===CHEESE_CURRENT_RULES?CombatRacing:rules===CHEESE_V3_RULES?CombatV3:CombatV2)(seed);g.start();
  keys=c=>c.kind==='drive'?['tick','kind','throttle','steer','drift']:['tick','kind'];
  validate=c=>['drive','nitro','reset','item','cheeseTurbo','trick'].includes(c.kind)&&(c.kind!=='drive'||bounded(c.throttle,1)&&bounded(c.steer,1)&&typeof c.drift==='boolean');
 }else if([SPIDER_RULES,SPIDER_V2_RULES].includes(rules)){
  max=1200;length=1200;if(seed<1||seed>50)return null;
  await (rules===SPIDER_RULES?loadChapter:loadSpiderV2Chapter)(Math.ceil(seed/10));const spec=(rules===SPIDER_RULES?SPIDER_LEVELS:SPIDER_V2_LEVELS)[seed-1];if(!spec||spec.pending||spec.id!==seed)return null;
  g=new (rules===SPIDER_RULES?SpiderPuzzle:SpiderV2)(spec);g.start();keys=()=>['tick','kind','id'];validate=c=>['cut','pop'].includes(c.kind)&&typeof c.id==='string'&&c.id.length<=80;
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
  while(trace[index]?.tick===g.tick){if(!['playing',...([DEFENDER_RULES,DEFENDER_V6_RULES].includes(rules)?['shop','levelup']:[])].includes(g.state))return null;if(apply){if(!apply(g,trace[index++]))return null;}else g.command(trace[index++],false);}
  if(g.tick===endTick)break;
  if(g.state!=='playing')return null;
  const before=g.tick;g.step();g.events.length=0;if(g.tick!==before+1)return null;
 }
 if(index!==trace.length)return null;
 if([SPIDER_RULES,SPIDER_V2_RULES].includes(rules)){const completed=g.state==='won';return {score:completed?g.result.stars:g.stars.filter(star=>star.collected).length,level:g.level,caught:g.captureOrder.length,seconds:g.time,perfect:completed&&g.result.perfect,completed};}
 return {score:g.score,level:g.level,caught:[ANT_RULES,ANT_V2_RULES,ANT_V1_RULES].includes(rules)?g.delivered:[ROACH_RUNNER_RULES,ROACH_RUNNER_V3_RULES,ROACH_RUNNER_V2_RULES].includes(rules)?g.collected:[DEFENDER_RULES,DEFENDER_V6_RULES].includes(rules)?g.kills:g.picked,seconds:g.time,completed:['over','victory'].includes(g.state)};
}
