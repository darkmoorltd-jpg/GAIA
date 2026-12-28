-- GAIA v1.5.5N — read-only dependency/authorization contract
-- This is a catalog contract, not a multi-account runtime test.
-- Expected to FAIL on the current production catalog.

DO $$
DECLARE
  v text;
BEGIN
  -- Legacy direct container association must not remain authenticated-presence-only.
  SELECT string_agg(policyname || ' roles=' || roles::text || ' check=' || coalesce(with_check,'<null>'), E'\n')
    INTO v
  FROM pg_policies
  WHERE schemaname='public' AND tablename='container_batches'
    AND cmd IN ('INSERT','ALL')
    AND coalesce(with_check,'') ~* 'auth\.uid\(\) IS NOT NULL';
  IF v IS NOT NULL THEN
    RAISE EXCEPTION 'FAIL: container_batches still permits authentication-only association:%', E'\n'||v;
  END IF;

  -- Public container reads must be removed before this relation is considered isolated.
  SELECT string_agg(policyname || ' roles=' || roles::text || ' using=' || coalesce(qual,'<null>'), E'\n')
    INTO v
  FROM pg_policies
  WHERE schemaname='public' AND tablename='containers'
    AND cmd IN ('SELECT','ALL')
    AND ('public'=ANY(roles) OR 'anon'=ANY(roles))
    AND coalesce(qual,'true') IN ('true','(true)');
  IF v IS NOT NULL THEN
    RAISE EXCEPTION 'FAIL: unconditional public container read remains:%', E'\n'||v;
  END IF;

  -- The public photo bucket must not be declared secure until the client URL contract is migrated.
  IF EXISTS (SELECT 1 FROM storage.buckets WHERE id='batch-photos' AND public) THEN
    RAISE EXCEPTION 'FAIL: batch-photos is public; app still depends on getPublicUrl()';
  END IF;

  -- Participant role model must preserve all supported roles used by the current farmer grant UI.
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid='public.gaia_batch_participants'::regclass
      AND conname='gaia_batch_participants_access_role_check'
      AND pg_get_constraintdef(oid) ILIKE '%operator%'
      AND pg_get_constraintdef(oid) ILIKE '%custodian%'
      AND pg_get_constraintdef(oid) ILIKE '%retailer%'
  ) THEN
    RAISE EXCEPTION 'FAIL: participant role constraint no longer matches client access model';
  END IF;

  RAISE NOTICE 'PASS: v1.5.5N catalog contract';
END $$;
