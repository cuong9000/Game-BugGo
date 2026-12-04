-- Run as the migration owner. Reuses the existing protected score tables and RLS.
INSERT INTO public.games(id) VALUES ('ant-colony') ON CONFLICT DO NOTHING;
