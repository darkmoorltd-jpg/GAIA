-- GAIA v1.5.5M — catalog regression contract (expected to FAIL on current production)
-- Read-only assertions. No DDL/DML is performed.
DO $$
DECLARE
  v_count integer;
  v_bad text;
BEGIN
  -- Evidence and container relations must not retain PUBLIC/anon SELECT policies.
  SELECT string_agg(format('%s.%s policy=%s roles=%s using=%s',
      schemaname, tablename, policyname, roles, coalesce(qual,'<null>')), E'\n')
    INTO v_bad
  FROM pg_policies
  WHERE schemaname='public'
    AND tablename IN ('batch_samples','batch_seals','container_batches','containers')
    AND cmd IN ('SELECT','ALL')
    AND ('public' = ANY(roles) OR 'anon' = ANY(roles))
    AND coalesce(qual,'true') IN ('true','(true)');
  IF v_bad IS NOT NULL THEN
    RAISE EXCEPTION 'FAIL: unconditional PUBLIC/anon read policy remains:%', E'\n'||v_bad;
  END IF;

  -- anon must not have relation-level privileges on protected tables.
  SELECT count(*) INTO v_count
  FROM information_schema.role_table_grants
  WHERE table_schema='public'
    AND table_name IN ('batch_samples','batch_seals','container_batches','containers')
    AND grantee='anon';
  IF v_count > 0 THEN
    RAISE EXCEPTION 'FAIL: anon retains % table privilege grant rows on protected relations', v_count;
  END IF;

  -- No authenticated-only presence check is acceptable for association writes.
  SELECT string_agg(format('%s policy=%s roles=%s check=%s',
      tablename, policyname, roles, coalesce(with_check,'<null>')), E'\n')
    INTO v_bad
  FROM pg_policies
  WHERE schemaname='public'
    AND tablename='container_batches'
    AND cmd IN ('INSERT','ALL')
    AND coalesce(with_check,'') ~* 'auth\.uid\(\) IS NOT NULL';
  IF v_bad IS NOT NULL THEN
    RAISE EXCEPTION 'FAIL: container association insert lacks ownership/authorization predicate:%', E'\n'||v_bad;
  END IF;

  -- Storage must not expose batch evidence publicly unless explicitly reclassified.
  SELECT string_agg(format('bucket=%s public=%s', id, public), E'\n')
    INTO v_bad
  FROM storage.buckets
  WHERE id='batch-photos' AND public;
  IF v_bad IS NOT NULL THEN
    RAISE EXCEPTION 'FAIL: batch evidence bucket remains public:%', E'\n'||v_bad;
  END IF;

  RAISE NOTICE 'PASS: v1.5.5M catalog security contract';
END $$;
