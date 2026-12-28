-- GAIA v1.5.5L — cross-account isolation catalog contract
-- Diagnostic acceptance contract. Expected to FAIL on current production until policies are remediated.
do $$
declare
  t text;
  p record;
  v_bad integer;
begin
  foreach t in array array['batch_samples','batch_seals','container_batches'] loop
    select count(*) into v_bad
    from pg_policy p
    where p.polrelid = format('public.%I',t)::regclass
      and p.polcmd in ('r','*')
      and coalesce(pg_get_expr(p.polqual,p.polrelid),'true') = 'true'
      and (0 = any(p.polroles)); -- PUBLIC policy
    if v_bad > 0 then
      raise exception 'FAIL: public. has unconditional PUBLIC read policy on %, count=%',t,v_bad;
    end if;
    if has_table_privilege('anon',format('public.%I',t)::regclass,'SELECT') then
      raise exception 'FAIL: anon retains SELECT on public.%',t;
    end if;
  end loop;
end $$;

-- Additional review query (not an assertion): inspect duplicate INSERT policies
-- on container_batches and verify future policies bind both container ownership
-- and batch authorization, rather than merely checking auth.uid() IS NOT NULL.
select p.polname,p.polcmd,p.polroles::regrole[] as roles,
       pg_get_expr(p.polqual,p.polrelid) as using_expr,
       pg_get_expr(p.polwithcheck,p.polrelid) as check_expr
from pg_policy p
where p.polrelid='public.container_batches'::regclass
order by p.polname;
