BEGIN;

-- Additive migration. Keep existing player ids, sessions and scores associated with Google subjects.
ALTER TABLE public.users ALTER COLUMN email DROP NOT NULL;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS supabase_user_id UUID UNIQUE;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS avatar_url TEXT;

CREATE TABLE IF NOT EXISTS public.games (id TEXT PRIMARY KEY);
INSERT INTO public.games (id) VALUES
  ('hungry-gecko'), ('mouse-smash'), ('ant-smash'), ('crazy-fly'), ('jumping-box'), ('ninja-cat')
ON CONFLICT DO NOTHING;

ALTER TABLE public.rounds ADD COLUMN IF NOT EXISTS game_id TEXT NOT NULL DEFAULT 'hungry-gecko' REFERENCES public.games(id);
ALTER TABLE public.scores ADD COLUMN IF NOT EXISTS game_id TEXT NOT NULL DEFAULT 'hungry-gecko' REFERENCES public.games(id);
-- Old rounds may not have enough data to reconstruct these values.
ALTER TABLE public.scores ADD COLUMN IF NOT EXISTS level SMALLINT CHECK (level >= 1);
ALTER TABLE public.scores ADD COLUMN IF NOT EXISTS duration_ms INTEGER CHECK (duration_ms >= 0);
CREATE INDEX IF NOT EXISTS scores_game_period ON public.scores (game_id, played_at DESC, user_id, score DESC);

CREATE TABLE IF NOT EXISTS public.high_scores (
  user_id INTEGER REFERENCES public.users(id) ON DELETE CASCADE,
  game_id TEXT REFERENCES public.games(id),
  rule_group TEXT NOT NULL,
  round_id TEXT NOT NULL REFERENCES public.scores(round_id) ON DELETE CASCADE,
  score INTEGER NOT NULL CHECK (score >= 0),
  played_at BIGINT NOT NULL,
  PRIMARY KEY (user_id, game_id, rule_group)
);
CREATE INDEX IF NOT EXISTS high_scores_rank ON public.high_scores (game_id, rule_group, score DESC, played_at, user_id);

WITH groups AS (
  SELECT scores.*, CASE WHEN rounds.rules = 'classic' THEN 'classic' ELSE 'progression' END AS rule_group
  FROM public.scores JOIN public.rounds ON rounds.id = scores.round_id
  WHERE rounds.rules IN ('classic', 'progression-v1', 'progression-v2', 'progression-v3')
)
INSERT INTO public.high_scores (user_id, game_id, rule_group, round_id, score, played_at)
SELECT DISTINCT ON (user_id, game_id, rule_group) user_id, game_id, rule_group, round_id, score, played_at
FROM groups
ORDER BY user_id, game_id, rule_group, score DESC, played_at, round_id
ON CONFLICT (user_id, game_id, rule_group) DO UPDATE
SET round_id = EXCLUDED.round_id, score = EXCLUDED.score, played_at = EXCLUDED.played_at
WHERE EXCLUDED.score > high_scores.score;

DO $roles$
DECLARE exposed TEXT;
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'buggo_backend') THEN
    CREATE ROLE buggo_backend NOLOGIN;
  END IF;
  FOR exposed IN SELECT rolname FROM pg_roles WHERE rolname IN ('anon', 'authenticated', 'service_role') LOOP
    EXECUTE format('REVOKE ALL ON public.games, public.users, public.logins, public.rounds, public.scores, public.high_scores FROM %I', exposed);
    EXECUTE format('REVOKE ALL ON SEQUENCE public.users_id_seq FROM %I', exposed);
  END LOOP;
END
$roles$;

REVOKE ALL ON public.games, public.users, public.logins, public.rounds, public.scores, public.high_scores FROM PUBLIC;
REVOKE ALL ON SEQUENCE public.users_id_seq FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO buggo_backend;
GRANT USAGE ON SEQUENCE public.users_id_seq TO buggo_backend;
GRANT SELECT ON public.games TO buggo_backend;
GRANT SELECT, INSERT, UPDATE ON public.users, public.high_scores TO buggo_backend;
GRANT SELECT, INSERT, DELETE ON public.logins, public.rounds TO buggo_backend;
GRANT SELECT, INSERT ON public.scores TO buggo_backend;

DO $policies$
DECLARE game_table TEXT;
BEGIN
  FOREACH game_table IN ARRAY ARRAY['games', 'users', 'logins', 'rounds', 'scores', 'high_scores'] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', game_table);
    EXECUTE format('DROP POLICY IF EXISTS buggo_backend_access ON public.%I', game_table);
    EXECUTE format('CREATE POLICY buggo_backend_access ON public.%I TO buggo_backend USING (true) WITH CHECK (true)', game_table);
  END LOOP;
END
$policies$;

COMMIT;
