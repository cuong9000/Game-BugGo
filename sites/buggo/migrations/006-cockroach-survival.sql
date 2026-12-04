-- Additive registration only. Apply with the migration owner after review; runtime role has no DDL/INSERT on games.
INSERT INTO public.games(id) VALUES ('cockroach-survival') ON CONFLICT DO NOTHING;
