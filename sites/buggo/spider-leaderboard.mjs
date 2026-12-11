// Runs in PostgreSQL/Supabase, never sorts or aggregates player data in the UI.
// Keep verified round history; only one best result contributes per user/level.
export function spiderLeaderboardQuery(start,game,rules,userId,{completionColumn=true}={}){
 const parameters=start===0?[game,rules,userId]:[game,rules,start,userId];
 // PO approved v2 continuity: one best result per level across both campaigns.
 // Explicit v1 queries retain the historical view. Values remain parameterized.
 const acceptedRules=rules==='spider-web-master-v3'?"r.rules IN ($2,'spider-web-master-v2','spider-web-master-v1')":rules==='spider-web-master-v2'?"r.rules IN ($2,'spider-web-master-v1')":'r.rules=$2';
 return {parameters,statement:`
 WITH attempts AS (
   SELECT s.user_id,s.level,s.score,s.perfect,${completionColumn?'s.completed':'TRUE AS completed'},s.played_at,
     MAX(s.score) OVER (PARTITION BY s.user_id,s.level) AS best_stars
   FROM public.scores s JOIN public.rounds r ON r.id=s.round_id
   WHERE s.game_id=$1 AND r.game_id=$1 AND ${acceptedRules}
     AND s.level BETWEEN 1 AND 50 AND s.score BETWEEN 1 AND 3
     ${start===0?'':'AND s.played_at >= $3'}
 ), best_per_level AS (
   SELECT user_id,level,MAX(best_stars)::int AS stars,BOOL_OR(perfect AND completed) AS perfect,BOOL_OR(completed) AS completed,
     MIN(played_at) FILTER (WHERE score=best_stars) AS achieved_at
   FROM attempts GROUP BY user_id,level
 ), totals AS (
   SELECT user_id,COUNT(*) FILTER (WHERE completed)::int AS levels,SUM(stars)::int AS score,
     SUM(CASE WHEN perfect THEN 1 ELSE 0 END)::int AS perfects,
     MAX(achieved_at) AS achieved_at
   FROM best_per_level GROUP BY user_id
 ), ranked AS (
   SELECT u.id,u.name,u.avatar,u.avatar_url,t.score,t.levels,t.perfects,
     ROW_NUMBER() OVER (ORDER BY t.levels DESC,t.score DESC,t.achieved_at ASC,u.id ASC)::int AS rank
   FROM totals t JOIN public.users u ON u.id=t.user_id
 )
 SELECT * FROM ranked WHERE rank<=25 OR id=$${parameters.length} ORDER BY rank`};
}
