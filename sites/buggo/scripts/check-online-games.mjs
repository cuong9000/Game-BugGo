// Read-only audit. Run with --env-file-if-exists=.env from sites/buggo.
import {connectPostgres} from '../postgres-database.mjs';
import {games} from '../public/framework/registry.js';
import {PROGRESSION_RULES} from '../public/gameplay/levels.js';
import {CHEESE_RACING_RULES} from '../public/mouse/engine.js';
import {ANT_RULES} from '../public/ants/engine.js';
import {DEFENDER_RULES} from '../public/home-defender/engine.js';
import {SPIDER_RULES} from '../public/spider/engine.js';
import {ROACH_RUNNER_RULES} from '../public/cockroach/runner-engine.js';

const base=process.argv[2]??'https://game-bug-go.vercel.app';
const rules={'hungry-gecko':PROGRESSION_RULES,'cheese-heist':CHEESE_RACING_RULES,'ant-colony':ANT_RULES,'home-defender':DEFENDER_RULES,'spider-web-master':SPIDER_RULES,'cockroach-survival':ROACH_RUNNER_RULES};
const database=connectPostgres(process.env.SUPABASE_DB_URL);
let failed=false;
try{
  const registered=new Set((await database.query('SELECT id FROM public.games')).rows.map(row=>row.id));
  for(const game of games){
    const response=await fetch(`${base}/api/leaderboard?game=${encodeURIComponent(game.gameId)}&rules=${encodeURIComponent(rules[game.gameId])}&period=all`,{signal:AbortSignal.timeout(30000)});
    const data=await response.json();
    const result={gameId:game.gameId,registered:registered.has(game.gameId),leaderboardStatus:response.status,entries:Array.isArray(data.entries)?data.entries.length:null};
    console.log(JSON.stringify(result));
    failed ||= !result.registered||!response.ok||result.entries===null;
  }
}finally{await database.close();}
if(failed)process.exitCode=1;
