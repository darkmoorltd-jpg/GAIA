# GAIA v1.5.5M — Batch Evidence RLS Remediation Design & Container Ownership Enforcement

**Status: DESIGN COMPLETE / SECURITY GATE BLOCKED**  
**Production project inspected:** `pxvtvuwlpzwlkdoxjrep`  
**Mutation status:** Read-only inspection only. No production SQL, grants, policies, storage settings, or data were changed.

## Executive finding

The v1.5.5L cross-account isolation failure is broader than the three table policies first identified. The production catalog confirms:

1. `batch_samples` and `batch_seals` have unconditional SELECT policies for `PUBLIC`.
2. `container_batches` has two unconditional PUBLIC SELECT policies and two duplicate INSERT policies whose only condition is `auth.uid() IS NOT NULL`.
3. The `containers` table itself has a PUBLIC SELECT policy with `USING (true)`; its owner write/update/delete policies also target PUBLIC rather than explicitly `authenticated`.
4. `batch-photos` is configured as a **public Storage bucket**. Its Storage policies allow PUBLIC SELECT and authenticated-presence-only upload. A public bucket means object retrieval is not protected by the table RLS policy in the same way as a private bucket.
5. The three evidence tables and `containers` grant broad CRUD/administrative table privileges to both `anon` and `authenticated`, including SELECT, INSERT, UPDATE, DELETE, TRUNCATE, TRIGGER and REFERENCES. RLS does not replace least-privilege SQL grants.

Therefore, remediation limited to the three tables in v1.5.5L would leave material exposure in the container parent table and batch photo object path.

## Confirmed schema and ownership relationships

- `batch_samples.batch_id` references `batches.id`; `sealed_by` references `auth.users.id`.
- `batch_seals.batch_id` references `batches.id`; `applied_by` and `broken_by` reference `auth.users.id`.
- `container_batches.container_id` references `containers.id`; `batch_id` references `batches.id`.
- `containers.exporter_id` references `auth.users.id`.
- `batches.farmer_id` references `auth.users.id`.
- `gaia_batch_participants` links a batch to a `gaia_supply_chain_partners` row; the partner row has `user_id` and `partner_type`.
- `gaia_batch_participants` currently has a SELECT policy allowing the farmer or the user attached to the partner record to read the participant row.

## Existing helper assessment

`gaia_private.gaia_batch_access_authorized(uuid)` is a STABLE SECURITY DEFINER function with an empty search_path. It returns true for:
- the batch's farmer;
- a user recorded as a driver on a batch movement;
- the owner of a warehouse company associated with a batch movement;
- an active warehouse receiver membership associated with a batch movement;
- an administrator.

**Critical limitation:** this helper does not currently include the farmer-authorized supply-chain partner relationship represented by `gaia_batch_participants`. Simply reusing it for sample/seal access would deny some legitimate processor, transporter, retailer, or other partner users unless the helper is deliberately extended and its semantics are reviewed. Conversely, granting every participant access without role/purpose filtering may disclose evidence beyond their operational need.

## Remediation design — do not apply without client-call-path review

### A. Batch samples and seals

- Remove PUBLIC read access and all anon access.
- Replace the unconditional SELECT policies with `TO authenticated` policies that check a single reviewed batch-evidence authorization predicate.
- The predicate must include the farmer, active authorized participants whose `access_role` and `purpose` permit sample/seal access, the currently assigned custody actors where operationally necessary, and designated compliance administrators.
- Do not assume every participant can read all evidence. Define an explicit access matrix by participant role and evidence class.
- Review INSERT/UPDATE/DELETE paths separately. The current report confirms broad grants; this inspection did not establish the intended mutation workflow for each table. Prefer writes through reviewed RPCs where those enforce actor, state, and evidence ownership invariants.

### B. Container associations

An insert must prove **both sides** of the association:
1. The caller owns the target container (`containers.exporter_id = auth.uid()`) or has a separately documented, verified container-management permission.
2. The caller is authorized to associate the batch (farmer-authorized partner/role or an approved administrative operation), and the batch is in a state that permits container assignment.

A condition equivalent to `auth.uid() IS NOT NULL` is not authorization. Do not permit an arbitrary authenticated user to attach another farmer's batch to their own container.

For SELECT, require authorization to the container and to the associated batch; avoid leaking a batch/container relationship merely because one side is visible. Consider a narrow RPC that performs association after checking both sides and enforces uniqueness/state/quantity invariants.

### C. Containers

- Remove the PUBLIC unconditional SELECT policy.
- Make owner/authorized-party policies explicitly `TO authenticated`.
- Container SELECT should be owner-scoped or exposed through a purpose-built minimal view/RPC for other parties. Do not make the full container row public; it contains shipment and destination metadata.
- Keep UPDATE `USING` and `WITH CHECK` aligned so ownership cannot be transferred by modifying `exporter_id`.
- Remove anon CRUD grants and narrow authenticated grants to the actual client operations after source-call-site review.

### D. Batch photo Storage

- Treat `batch-photos` as potentially sensitive because batch imagery can reveal location, farm activity, identity, or commercial evidence.
- Before switching the bucket from public to private, inventory every app and QR/public-page consumer of its URLs. Public-bucket URLs may be embedded in batch rows and external documents.
- If photos are private, use authenticated Storage policies backed by the same batch-evidence authorization model and signed URLs with short expirations. Do not put sensitive objects in a public bucket and expect a table RLS policy to protect direct object delivery.
- The current `batch_photos_write` policy only checks that a user is authenticated; it does not establish batch ownership or partner authorization.

## Regression acceptance criteria

1. No PUBLIC or anon SELECT policy on `batch_samples`, `batch_seals`, `container_batches`, or `containers`.
2. No anon table privileges on those relations; authenticated grants are least-privilege.
3. Every sample/seal SELECT policy checks the reviewed batch authorization predicate.
4. Container association INSERT verifies both container ownership/permission and batch authorization.
5. Container association SELECT does not expose rows unless both sides are authorized.
6. No public Storage bucket/policy exposes confidential batch evidence unless a separately approved public-media classification explicitly permits it.
7. Positive and negative tests run under independent farmer, processor, transporter, retailer, unrelated authenticated, and anon identities. Cross-account runtime acceptance remains unproven until those sessions and fixtures are provisioned.
8. Test the actual app flows and QR/public-consumer experience before changing Storage visibility or removing grants.

## Evidence and limitations

- Production catalog inspection confirmed table columns, foreign keys, RLS policies, selected helper definition, table grants, Storage policies, and bucket public/private flags.
- The selected helper definition and policies are source/catalog observations, not runtime cross-account proofs.
- App repositories were not reliably searchable for all call sites in prior work. Absence of search results is not evidence that no call sites exist.
- The Data API exposed-schema configuration remains unverified. Broad SQL grants and PUBLIC policies establish database-level exposure conditions, but do not alone prove that each relation is reachable over PostgREST in this project's current API configuration.
- No independent account sessions were used; no positive or negative runtime data-access tests were executed.
- The historical migration baseline and staging schema parity remain blocked by the separate v1.5.5A–F export recovery issue.

## Gate decision

**FAIL / BLOCKED — no production remediation applied.**

The safe next step is to inspect all client and server call paths that touch these relations and the `batch-photos` bucket, then approve an explicit role-by-evidence access matrix. Only after that should the team prepare a reviewed migration, run it in a schema-faithful staging environment, and execute independent-account positive/negative tests. Do not apply guessed predicates directly to production.
