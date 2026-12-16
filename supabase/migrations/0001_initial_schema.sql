select
  t.tablename as table_name,
  t.rowsecurity as rls_enabled,
  count(p.policyname) as policy_count
from pg_tables t
left join pg_policies p
  on t.schemaname = p.schemaname
  and t.tablename = p.tablename
where t.schemaname = 'public'
  and t.tablename in ('profiles', 'tasks', 'study_logs', 'ai_advices')
group by t.tablename, t.rowsecurity
order by t.tablename;
select trigger_name, event_object_table
from information_schema.triggers
where trigger_name in ('on_auth_user_created', 'trg_profiles_updated_at', 'trg_tasks_updated_at')
order by trigger_name;