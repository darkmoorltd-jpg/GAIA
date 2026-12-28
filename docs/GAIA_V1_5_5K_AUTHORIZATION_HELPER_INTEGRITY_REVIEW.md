# GAIA v1.5.5K — Authorization Helper Integrity & Admin Role Escalation Review

Date: 2026-12-28
Project: `pxvtvuwlpzwlkdoxjrep`
Scope: Read-only production catalog/function-definition review. No DDL, grants, role changes, or data changes were applied.

## Executive result

**Authorization helper integrity: PASS WITH HARDENING FINDINGS.**
**Production adversarial RPC acceptance: NOT RUN.**
**Client call-site compatibility: NOT VERIFIED.**

### 1. Authorization helper chain

Production definitions:

- `public.has_warehouse_role(text[])` is SECURITY DEFINER, fixed `search_path = ''`, and checks `public.user_roles` for `auth.uid()`, active status, non-expired role, and membership in the requested role array.
- `public.is_admin()` is SECURITY DEFINER, fixed `search_path = ''`, and delegates to `public.has_warehouse_role()` with the allowlist `super_admin`, `admin`, `warehouse_admin`, `compliance_officer`, and `finance_admin`.
- Neither helper reads `raw_user_meta_data` nor `auth.jwt()`. Authorization is database-role-table-backed, not based on user-editable JWT metadata.
- Both helpers are owned by `postgres`; authenticated can execute them, anon cannot.

This is a sounder basis than trusting user-editable profile metadata. Role freshness is database-backed on each call rather than dependent on stale JWT role claims.

### 2. user_roles table controls

Observed production catalog:

- RLS enabled; FORCE RLS disabled.
- Two policies:
  - `user_roles_self_read`: authenticated SELECT limited to `auth.uid() = user_id OR is_admin()`.
  - `user_roles_admin_manage`: authenticated ALL operations require `is_admin()` in both USING and WITH CHECK.
- anon and authenticated have broad table ACL grants (including CRUD, REFERENCES, TRIGGER, TRUNCATE), but RLS has no anon policy and authenticated writes are gated by the admin policy.

**Hardening finding:** The table ACL is materially broader than necessary. RLS currently supplies the row-level barrier, but broad ACLs increase the blast radius if RLS is disabled, bypassed, or altered. Revoke unnecessary privileges only after checking all clients, triggers, views, and administrative workflows. Do not confuse broad grants with demonstrated unauthenticated data access: the catalog shows RLS enabled and no anon policy.

### 3. Role-grant RPCs

- `public.admin_grant_role(text,text,integer,text)` requires `public.is_admin()`; its allowlist is limited to `boa`, `ministry`, `marketplace_admin`, `input_provider_admin`, `verifier`, and `extension_officer`. It cannot directly grant the roles that satisfy `is_admin()`.
- `public.admin_revoke_role(text,text)` requires `public.is_admin()`.
- `public.warehouse_grant_inspector_role(uuid,text)` and revoke counterpart require active `super_admin`.
- All four are SECURITY DEFINER with fixed search_path settings and authenticated EXECUTE; anon EXECUTE is false.
- Role grant/revoke functions write audit records. The inspector grant function prevents self-grant and validates target user existence and reason.

No direct user-metadata escalation path was found in the reviewed helper/grant definitions.

### 4. Important limits / open questions

- GitHub code search for the mobile/ministry repositories returned no matches in this run. These repositories were reported as not indexed, so this is not evidence that call sites do not exist.
- We did not execute cross-account negative tests using independent authenticated sessions.
- We did not inspect every RLS policy and every SECURITY DEFINER function in the full project; this gate focused on role helpers and role-management entry points.
- We did not verify the Supabase Data API exposed-schema allowlist.
- The previous v1.5.5I finding remains: authenticated has USAGE on `gaia_private` and EXECUTE on 23 SECURITY DEFINER functions. API reachability is still conditional on Data API exposure configuration.

## Required remediation sequence

1. Obtain and record the Data API exposed-schema configuration.
2. Review the full migration history and application call sites for `user_roles` and role RPCs.
3. Design a least-privilege table ACL migration, retaining RLS and necessary server-side operations.
4. Run authenticated cross-account negative tests for role reads, role grants, and protected GAIA RPCs.
5. Only then consider revoking stale/disabled RPC grants or reducing schema access.

No production changes were made in this gate.
