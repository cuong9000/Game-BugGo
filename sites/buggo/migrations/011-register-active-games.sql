-- Run in Supabase SQL Editor as database owner. Safe to repeat.
-- Only registers missing canonical IDs; never changes scores, users or RLS.
INSERT INTO public.games(id)
VALUES ('ant-colony'), ('cockroach-survival'), ('home-defender')
ON CONFLICT DO NOTHING;
