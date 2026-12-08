-- Additive online-score support. Apply manually after database-owner review;
-- production runtime never executes this migration.
BEGIN;

INSERT INTO public.games(id) VALUES ('cheese-heist'), ('spider-web-master')
ON CONFLICT DO NOTHING;

ALTER TABLE public.scores
  ADD COLUMN IF NOT EXISTS perfect BOOLEAN NOT NULL DEFAULT FALSE;

COMMIT;
