import postgres from 'postgres';
const db=postgres(process.env.SUPABASE_DB_URL,{ssl:process.env.SUPABASE_DB_INSECURE_TLS==='1'?{rejectUnauthorized:false}:'require',max:1,connect_timeout:10});
try{
 // EXPLAIN without ANALYZE checks actual runtime privileges and RLS planning.
 // It never executes the INSERT/UPDATE or creates a leaderboard entry.
 await db.unsafe(`EXPLAIN (FORMAT JSON)
 INSERT INTO public.scores(round_id,user_id,score,caught,played_at,game_id,level,duration_ms,perfect,completed)
 SELECT round_id,user_id,score,caught,played_at,game_id,level,duration_ms,perfect,completed FROM public.scores WHERE FALSE
 ON CONFLICT(round_id) DO UPDATE SET
  score=GREATEST(scores.score,EXCLUDED.score),caught=GREATEST(scores.caught,EXCLUDED.caught),
  level=GREATEST(scores.level,EXCLUDED.level),duration_ms=GREATEST(scores.duration_ms,EXCLUDED.duration_ms),
  played_at=CASE WHEN EXCLUDED.score>scores.score THEN EXCLUDED.played_at ELSE scores.played_at END,
  completed=scores.completed OR EXCLUDED.completed,perfect=scores.perfect OR EXCLUDED.perfect
 WHERE scores.completed=FALSE AND scores.user_id=EXCLUDED.user_id`);
 const [state]=await db`SELECT current_user AS runtime_role, count(*)::int AS total_scores,
  count(*) FILTER(WHERE completed)::int AS completed_scores,
  count(*) FILTER(WHERE completed IS NULL)::int AS null_completion FROM public.scores`;
 console.log(JSON.stringify({runtime_upsert_planning:'PASS',writes_executed:false,...state}));
}catch(error){console.log(JSON.stringify({code:error.code,message:error.message}));process.exitCode=1;}finally{await db.end();}
