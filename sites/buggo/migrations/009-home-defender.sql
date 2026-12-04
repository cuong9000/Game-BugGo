-- Additive registration for BugGO Home Defender. Apply manually after review;
-- production runtime never executes this migration.
INSERT INTO public.games(id) VALUES ('home-defender') ON CONFLICT DO NOTHING;
