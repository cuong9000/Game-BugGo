SELECT current_user AS migration_user, current_database() AS database_name,
 (SELECT json_build_object('data_type',data_type,'is_nullable',is_nullable,'column_default',column_default)
  FROM information_schema.columns WHERE table_schema='public' AND table_name='scores' AND column_name='completed') AS completed_column,
 (SELECT c.relrowsecurity FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relname='scores') AS rls_enabled,
 (SELECT pg_get_userbyid(c.relowner) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relname='scores') AS table_owner,
 has_table_privilege('buggo_runtime','public.scores','INSERT') AS runtime_can_insert,
 has_table_privilege('buggo_runtime','public.scores','UPDATE') AS runtime_can_update,
 has_column_privilege('buggo_runtime','public.scores','score','UPDATE') AS runtime_can_update_score,
 (SELECT json_agg(json_build_object('name',policyname,'permissive',permissive,'command',cmd,'roles',roles,'using',qual,'with_check',with_check))
  FROM pg_policies WHERE schemaname='public' AND tablename='scores') AS score_policies,
 (SELECT count(*) FROM public.scores) AS total_scores,
 (SELECT array_agg(id ORDER BY id) FROM public.games) AS game_ids;
