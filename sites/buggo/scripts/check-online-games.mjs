// Read-only by default. --check-rounds creates six guest rounds, never scores.
// Run with --env-file-if-exists=.env from sites/buggo.
import {connectPostgres} from '../postgres-database.mjs';
import {randomBytes} from 'node:crypto';
import {games} from '../public/framework/registry.js';
import {PROGRESSION_RULES} from '../public/gameplay/levels.js';
import {CHEESE_RACING_RULES} from '../public/mouse/combat-racing.js';
import {ANT_RULES} from '../public/ants/engine.js';
import {DEFENDER_RULES} from '../public/home-defender/engine.js';
import {SPIDER_RULES} from '../public/spider/engine.js';
import {ROACH_RUNNER_RULES} from '../public/cockroach/runner-engine.js';

const base=process.argv.slice(2).find(arg=>!arg.startsWith('--'))??'https://game-bug-go.vercel.app';
const checkRounds=process.argv.includes('--check-rounds');
const rules={'hungry-gecko':PROGRESSION_RULES,'cheese-heist':CHEESE_RACING_RULES,'ant-colony':ANT_RULES,'home-defender':DEFENDER_RULES,'spider-web-master':SPIDER_RULES,'cockroach-survival':ROACH_RUNNER_RULES};
const database=connectPostgres(process.env.SUPABASE_DB_URL);
let failed=false;
try{
  const registered=new Set((await database.query('SELECT id FROM public.games')).rows.map(row=>row.id));
  for(const game of games){
    const response=await fetch(`${base}/api/leaderboard?game=${encodeURIComponent(game.gameId)}&rules=${encodeURIComponent(rules[game.gameId])}&period=all`,{signal:AbortSignal.timeout(30000)});
    const data=await response.json();
    const result={gameId:game.gameId,registered:registered.has(game.gameId),leaderboardStatus:response.status,entries:Array.isArray(data.entries)?data.entries.length:null};
    if(checkRounds&&result.registered){
      const opened=await fetch(`${base}/api/rounds`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({gameId:game.gameId,rules:rules[game.gameId],seed:randomBytes(4).readUInt32LE(),...(game.gameId==='spider-web-master'?{level:1}:{})}),signal:AbortSignal.timeout(30000)});
      const round=await opened.json();
      result.roundStatus=opened.status;
      if(opened.ok){
        const cookie=opened.headers.getSetCookie().map(value=>value.split(';')[0]).join('; ');
        const score=await fetch(`${base}/api/scores`,{method:'POST',headers:{'Content-Type':'application/json',cookie},body:JSON.stringify({id:round.id,trace:[]}),signal:AbortSignal.timeout(30000)});
        result.guestScoreStatus=score.status;
        await score.arrayBuffer();
      }
      failed ||= result.roundStatus!==200||result.guestScoreStatus!==401;
    }
    console.log(JSON.stringify(result));
    failed ||= !result.registered||!response.ok||result.entries===null;
  }
}finally{await database.close();}
if(failed)process.exitCode=1;
