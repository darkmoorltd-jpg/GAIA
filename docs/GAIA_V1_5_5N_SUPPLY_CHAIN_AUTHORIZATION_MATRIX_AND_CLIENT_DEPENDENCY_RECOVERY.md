# GAIA v1.5.5N — Supply-Chain Participant Authorization Matrix & Client Dependency Recovery

**Status: DEPENDENCY RECOVERY COMPLETE / REMEDIATION BLOCKED**  
**Production project:** `pxvtvuwlpzwlkdoxjrep`  
**Repository inspected:** `darkmoorltd-jpg/gaia-mobile` (main) and production catalog  
**Production mutation:** None. This gate is read-only and records current compatibility requirements.

## 1. Executive decision

The earlier v1.5.5M design must not be implemented as a simple policy replacement. The current application still has a legacy exporter workflow that directly reads and writes `containers` and `container_batches`, while newer processor/transporter/retailer flows use farmer-authorized participant records and privileged RPCs.

The inspection recovered enough real client dependencies to define an access matrix, but it also exposed a high-risk legacy workflow that must be migrated or explicitly retired before safe RLS tightening.

## 2. Recovered client call paths

### Farmer harvest and batch evidence

File: `app/farm-batches.tsx`

- Uploads harvest photos to the `batch-photos` bucket.
- Calls `getPublicUrl(path)` and stores public URLs in the batch photo list.
- Creates batches through `gaia_create_harvest_batch`.
- Also inserts a legacy `batch_events` harvest row directly.
- Displays stored photo URLs directly in the batch screen.

**Compatibility consequence:** making `batch-photos` private immediately will break existing image rendering unless the app changes to authenticated downloads or short-lived signed URLs. The current app's public URL contract must be migrated first. Existing URLs stored in rows and external copies must be inventoried.

### Farmer-granted partner access

File: `app/farmer-batch-access.tsx`

Uses RPCs:
- `gaia_list_farmer_batch_access`
- `gaia_list_eligible_processors`
- `gaia_list_eligible_transporters`
- `gaia_list_eligible_retailers`
- `gaia_farmer_grant_processor_access`
- `gaia_farmer_grant_retailer_access`
- `gaia_farmer_revoke_processor_access`

The farmer can grant:
- `operator` to a verified processor;
- `custodian` to a verified processor or transporter;
- `retailer` to a verified retailer.

The grant functions check that the caller owns the batch, the batch is active, the partner is verified, and a reason/purpose is supplied. Revocation records `revoked_at` and an audit event. Downstream distribution candidate selection requires active, non-revoked participant rows.

Production's `gaia_batch_participants.access_role` check constraint permits `viewer`, `operator`, `custodian`, and `retailer`.

### Processor packaging

File: `app/processor-packaging.tsx`

- Reads eligible batches through `gaia_list_packaging_batches`.
- Serializes product units through `gaia_serialize_product_unit`.
- The queue RPC checks for a verified processor profile and active approved farm-origin batches.
- The packaging workflow does not directly read `batch_samples` or `batch_seals` in this screen.

### Distribution and custody

File: `app/distribution-shipments.tsx`

Uses:
- `gaia_list_distribution_shipments`
- `gaia_list_packaging_batches`
- `gaia_list_distribution_candidates`
- `gaia_create_product_distribution_shipment`
- `gaia_transporter_accept_distribution_shipment`
- `gaia_processor_dispatch_distribution_shipment`
- `gaia_retailer_receive_distribution_shipment`
- `gaia_cancel_product_distribution_shipment`

Uploads evidence to the separate `gaia-product-lifecycle-evidence` bucket. That bucket is private in production. The screen passes evidence object paths to server RPCs; it does not rely on the public `batch-photos` bucket for new custody actions.

### Legacy exporter/container workflow — critical dependency

Files:
- `app/exporter-dashboard.tsx`
- `app/container-tracking.tsx`

The exporter dashboard currently:
1. Selects `batches` with `status='in_storage'` and does not add a client-side owner predicate.
2. Directly inserts a row into `containers` with `exporter_id = auth.uid()`.
3. Directly inserts links into `container_batches`.
4. Directly updates linked `batches.status` to `exported`.

Container tracking:
- Reads `containers` and nested `container_batches(..., batches(...))`.
- Calls `container_mark_shipped(uuid)` and `container_mark_arrived(uuid)`.

Production currently has unconditional PUBLIC SELECT policies on `containers` and `container_batches`, which are not safe. However, removing them without migrating this direct client workflow would break current exporter screens.

More seriously, the inspected SECURITY DEFINER definitions of `container_mark_shipped(uuid)` and `container_mark_arrived(uuid)` update a container by ID without an `auth.uid()` owner check, verified exporter/partner check, or state-transition validation in the function body. These are separate authorization defects that must be fixed before treating container status as trustworthy. Their actual EXECUTE grants and all caller paths need a dedicated RPC grant review.

## 3. Evidence access matrix — proposed, not yet implemented

The following is the recommended least-privilege baseline. It is a design decision for review, not a statement that these permissions are already enforced.

| Principal | Batch samples | Batch seals | Container metadata | Container-batch association |
|---|---|---|---|---|
| Batch-owning farmer | Read; manage only through approved workflow | Read; manage only through approved workflow | Read only when owner/authorized exporter | Read; associate only through approved exporter/owner workflow |
| Verified processor, active `operator` grant | Read only if purpose permits quality/processing evidence | No general access; only a specific approved seal operation | Minimal shipment view via RPC | No direct association write |
| Verified processor, active `custodian` grant | No general access unless purpose explicitly includes sampling | Read/write only through custody RPC and permitted state | Minimal shipment view via RPC | No direct association write |
| Verified transporter, active `custodian` grant | No | Read/write only through custody RPC and assigned movement | Minimal assigned-shipment view via RPC | No direct association write |
| Verified retailer, active `retailer` grant | No | No raw seal evidence; receive status through shipment RPC | Minimal assigned-shipment view via RPC | No direct association write |
| Assigned warehouse receiver / driver | No general sample access | Only assigned custody evidence, subject to movement and membership checks | Minimal assigned movement view | No direct association write |
| Compliance administrator | Read under explicit administrative role and audit | Read under explicit administrative role and audit | Read under explicit administrative role and audit | No unlogged direct mutation |
| Unrelated authenticated / anon | Deny | Deny | Deny | Deny |

**Important:** participant grants are role-specific and revocable. Any evidence policy using participant rows must check:
- partner profile belongs to `auth.uid()`;
- `verification_status='verified'` and `verified_at IS NOT NULL`;
- participant `revoked_at IS NULL`;
- permitted `access_role`;
- evidence-specific purpose where required.

The existing `gaia_batch_participants_select_related` policy does not filter revoked rows. That is acceptable only for viewing access history; it must not be treated as an active authorization predicate.

## 4. Container remediation decision

Do not authorize direct `container_batches` INSERT merely because a caller is authenticated.

A safe association command must atomically verify:
1. Container exists and is owned by the caller or by a verified exporter identity delegated to that caller.
2. Batch exists and is in an allowed state.
3. Caller has an explicit business authorization to export/associate that batch. Farmer ownership alone does not automatically imply exporter authority, and container ownership alone does not imply batch authority.
4. The batch is not already assigned incompatibly; uniqueness and shipment-state rules hold.
5. Any status change is performed atomically with association and audit evidence.

Recommended direction: replace the current three-step client sequence (container insert, link insert, batch update) with a single SECURITY DEFINER RPC in a non-exposed schema, with strict caller/ownership checks, explicit state validation, idempotency, quantity conservation, and append-only audit. The public wrapper should be SECURITY INVOKER, explicitly granted to authenticated only, and must not expose direct table mutation privileges.

Before retiring the old path, product owners must decide whether this exporter/container feature remains supported alongside the newer processor → transporter → retailer distribution shipment system, or is being replaced by it.

## 5. Storage migration decision

- `batch-photos`: currently public; legacy farmer app stores public URLs. Do not flip it private until the app and stored URL contract are migrated.
- `gaia-product-lifecycle-evidence`: currently private; newer distribution workflow uploads object paths and submits those paths to protected RPCs. Keep it private. Confirm its Storage policies enforce shipment/participant authorization and not merely path-prefix ownership.
- Do not merge these buckets or reuse the public batch-photo policy for custody evidence.

## 6. Open engineering blockers

1. **Legacy container path:** migrate to an atomic authorization-checked RPC or formally retire the workflow.
2. **Container status RPCs:** add ownership/assignment and state-transition authorization; inspect EXECUTE grants and all callers.
3. **Batch photo URL contract:** migrate away from public URLs before bucket privatization.
4. **Evidence access semantics:** confirm whether samples and seals have active UI/API consumers outside the inspected screens. No current references to those tables were found in the inspected target screens; this is not proof that no other consumers exist.
5. **Storage policies:** audit every policy on both buckets, including UPDATE/DELETE and signed URL behavior.
6. **Independent-account acceptance:** still not executed. Provision isolated farmer, processor, transporter, retailer, unrelated authenticated and anon sessions.
7. **Staging parity:** still blocked by missing authoritative production schema export in v1.5.5A–F.
8. **Data API exposed-schema settings:** still unverified.

## 7. Gate result

**v1.5.5N: PASS for dependency discovery and access-matrix design; FAIL/BLOCKED for remediation readiness.**

The client dependencies are now concrete enough to prevent a blind policy migration. They are not yet safe enough to apply the policy changes. The next gate should isolate the legacy container/exporter workflow and repair its RPC authorization contract before altering its underlying RLS policies.
