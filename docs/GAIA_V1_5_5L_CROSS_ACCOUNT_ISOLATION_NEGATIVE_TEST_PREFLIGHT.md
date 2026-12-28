# GAIA v1.5.5L — Cross-Account Isolation & Multi-Party RPC Negative-Test Preflight

Date: 2026-12-28
Project: `pxvtvuwlpzwlkdoxjrep`
Scope: Read-only production RLS/policy/ACL catalog inspection and selected SECURITY DEFINER function-body review. No production mutation. No independent user sessions were available, so no authenticated adversarial RPC calls were executed.

## Executive result

**SECURITY GATE FAILED — public batch evidence policies expose cross-account records at the database authorization layer.**

Three public-schema tables have unconditional SELECT policies (`USING (true)`) applying to PUBLIC, and both anon and authenticated have SELECT privilege:

- `public.batch_samples`
- `public.batch_seals`
- `public.container_batches`

Because these are in `public`, and the catalog confirms anon/authenticated SELECT grants plus PUBLIC policies, the database role-level policy model does not enforce account isolation for these rows. Whether an external HTTP route is currently enabled still depends on the project's Data API configuration, but this is a real database authorization defect and must not be treated as harmless.

## 1. Confirmed cross-account exposure

### batch_samples
Columns include batch_id, sample_code, weight_grams, location, retained_until, photo_url, sealed_by and created_at.
Policy: `bsample_read FOR SELECT TO PUBLIC USING (true)`.
anon SELECT: YES. authenticated SELECT: YES.

### batch_seals
Columns include batch_id, seal_number, applied_by, applied_at, applied_photo_url, broken_at, broken_by, broken_photo_url, break_reason and is_intact.
Policy: `seal_read FOR SELECT TO PUBLIC USING (true)`.
anon SELECT: YES. authenticated SELECT: YES.

### container_batches
Columns: container_id and batch_id.
Two duplicate unconditional SELECT policies:
- `container_batches_public_read USING (true)`
- `read_container_batches USING (true)`
Two duplicate INSERT policies check only `auth.uid() IS NOT NULL`.
anon SELECT: YES. authenticated SELECT: YES.

**Impact:** These policies defeat row-level account isolation for the affected tables. They can expose batch relationships, sample locations, evidence URLs, seal identifiers and custody-related metadata to any database role with SELECT. Do not assume the referenced photo objects are public; Storage policies were not assessed in this gate.

## 2. Relevant positive controls observed

- `batches` has RLS and a SELECT policy delegating to `gaia_private.gaia_batch_access_authorized(id)`.
- `batch_events` SELECT delegates to the same batch-access helper; farmer event insertion checks actor identity and batch ownership.
- `gaia_batch_evidence` has insert/read predicates tied to uploader, farmer ownership or event actor.
- `gaia_batch_participants` SELECT is tied to farmer ownership or the authenticated partner identity.

These controls do not compensate for the three unconditional public policies above.

## 3. Selected privileged RPC review

The inspected distribution/serialization functions show useful checks:
- transporter acceptance checks authenticated identity, verified transporter profile, assigned transporter partner ID, current shipment state, active custody authorization, evidence ownership and idempotency;
- processor dispatch checks verified processor profile, originating processor assignment, active operator/custodian permission, state and idempotency;
- retailer receipt checks verified retailer identity, assigned retailer, dispatched state, active farmer-authorized retailer participation, evidence ownership and idempotency;
- product serialization checks verified processor identity, batch participant authorization, active source batch, verified farm origin and quantity conservation.

These are source-level observations, not runtime proofs. Cross-account attempts were not executed. The disabled direct retailer-receipt RPC still has authenticated EXECUTE, which remains a cleanup candidate after client dependency review.

## 4. Required remediation

1. Replace unconditional read policies with batch-participant/owner predicates consistent with `gaia_batch_access_authorized(batch_id)`, after reviewing whether that helper's semantics are suitable for each table.
2. Replace `container_batches` insert policies that only require a non-null UID with a precise container-owner / batch-authorized predicate.
3. Remove duplicate policies after checking historical migration provenance and intended access behavior.
4. Test both anon and authenticated role behavior using separate accounts and deliberately unrelated batch IDs.
5. Test storage object access separately; database row filtering does not prove file-object privacy.
6. Do not apply the policy changes directly to production until expected read/write workflows and app dependencies are confirmed.

## 5. Evidence limitations

- No independent farmer, processor, transporter, retailer, agent or administrator test sessions were available.
- GitHub call-site search was previously unproductive because relevant repositories were not indexed. App dependency compatibility is therefore not established.
- Supabase Data API exposed-schema allowlist remains unverified. The finding is a PostgreSQL policy/privilege defect regardless of that unresolved HTTP configuration.
- No production DDL, grants, policies or records were changed.

## Gate disposition

**Fail closed.** v1.5.5L cannot be accepted until the unconditional policies are corrected and cross-account negative tests prove denial for unrelated identities.
