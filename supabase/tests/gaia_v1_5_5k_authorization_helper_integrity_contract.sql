-- GAIA v1.5.5K: authorization helper integrity catalog contract
-- Read-only. Run against the intended GAIA project.
do $$
declare
  v_count integer;
  v_def text;
  v_rls boolean;
  v_policy_count integer;
begin
  select count(*) into v_count
  from pg_proc p join pg_namespace n on n.oid=p.pronamespace
  where n.nspname='public' and p.proname in ('has_warehouse_role','is_admin')
    and p.prosecdef
    and coalesce(array_to_string(p.proconfig,','),'') like '%search_path=%';
  if v_count <> 2 then
    raise exception 'Expected both SECURITY DEFINER authorization helpers with fixed search_path; found %',v_count;
  end if;

  select pg_get_functiondef(p.oid) into v_def
  from pg_proc p join pg_namespace n on n.oid=p.pronamespace
  where n.nspname='public' and p.proname='has_warehouse_role';
  if v_def is null or position('auth.uid()' in v_def)=0 or position('user_roles' in v_def)=0 then
    raise exception 'has_warehouse_role is not anchored to auth.uid() and public.user_roles';
  end if;
  if position('raw_user_meta_data' in v_def)>0 or position('auth.jwt' in v_def)>0 then
    raise exception 'Unsafe user metadata/JWT authorization dependency detected in has_warehouse_role';
  end if;

  select relrowsecurity into v_rls from pg_class where oid='public.user_roles'::regclass;
  if v_rls is distinct from true then
    raise exception 'RLS must remain enabled on public.user_roles';
  end if;
  select count(*) into v_policy_count from pg_policy where polrelid='public.user_roles'::regclass;
  if v_policy_count < 2 then
    raise exception 'Expected self-read and admin-manage policies on public.user_roles; found %',v_policy_count;
  end if;

  if has_function_privilege('anon','public.has_warehouse_role(text[])','EXECUTE')
     or has_function_privilege('anon','public.is_admin()','EXECUTE') then
    raise exception 'Anonymous execution detected on authorization helpers';
  end if;
end $$;
