import {PROGRESSION_RULES} from '../../public/gameplay/levels.js';
import {ANT_RULES} from '../../public/ants/engine.js';
import {ROACH_RUNNER_RULES} from '../../public/cockroach/runner-engine.js';
import {DEFENDER_RULES} from '../../public/home-defender/engine.js';
import {CHEESE_RACING_RULES} from '../../public/mouse/engine.js';
import {SPIDER_RULES} from '../../public/spider/legacy-v1/engine.js';
const games=[['hungry-gecko',PROGRESSION_RULES],['ant-colony',ANT_RULES],['cockroach-survival',ROACH_RUNNER_RULES],['home-defender',DEFENDER_RULES],['cheese-heist',CHEESE_RACING_RULES],['spider-web-master',SPIDER_RULES]];
const results=await Promise.all(games.map(async([game,rules])=>{
 const response=await fetch('https://game-bug-go.vercel.app/api/leaderboard?'+new URLSearchParams({game,rules,period:'all'}),{signal:AbortSignal.timeout(20000)});
 const body=await response.json();return {game,status:response.status,valid:response.ok&&Array.isArray(body.entries)};
}));
console.log(JSON.stringify(results,null,2));if(results.some(row=>!row.valid))process.exitCode=1;
