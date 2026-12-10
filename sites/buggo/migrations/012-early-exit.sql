-- Apply manually after owner review before deploying early-exit score support.
-- Existing verified completed rounds retain their completion status.
-- No production runtime DDL. Rollback: revert application first, retain this additive column.
BEGIN;
ALTER TABLE public.scores ADD COLUMN IF NOT EXISTS completed BOOLEAN NOT NULL DEFAULT TRUE;
-- Only the trusted server role may upgrade a verified unfinished result.
-- Browser roles retain no write access, and account/round identifiers cannot change.
GRANT UPDATE (score, caught, level, duration_ms, played_at, completed, perfect)
  ON public.scores TO buggo_backend;
DROP POLICY IF EXISTS buggo_incomplete_score_update ON public.scores;
CREATE POLICY buggo_incomplete_score_update ON public.scores
  AS RESTRICTIVE FOR UPDATE TO buggo_backend
  USING (completed = FALSE) WITH CHECK (TRUE);
COMMIT;
