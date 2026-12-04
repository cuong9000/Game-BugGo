-- Additive registration only. Apply with the migration owner after review.
INSERT INTO public.games(id) VALUES ('mosquito-mission') ON CONFLICT DO NOTHING;
