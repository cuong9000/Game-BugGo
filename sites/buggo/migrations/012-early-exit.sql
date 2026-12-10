-- Apply manually after owner review before deploying early-exit score support.
-- Existing verified completed rounds retain their completion status.
-- No production runtime DDL. Rollback: revert application first, retain this additive column.
BEGIN;
ALTER TABLE public.scores ADD COLUMN IF NOT EXISTS completed BOOLEAN NOT NULL DEFAULT TRUE;
COMMIT;
