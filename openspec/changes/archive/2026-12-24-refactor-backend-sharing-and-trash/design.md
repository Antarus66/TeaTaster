# Design

## Context

The [share API (original `tea/sharing.py`)](../../../../backend/tea/features/sharing) and [trash API (original `tea/trash.py`)](../../../../backend/tea/features/tastings/trash) lock the same tasting. The [private API guide](../../../../backend/PRIVATE_API.md) defines link revisions, consent and bounded deletion.

## Goals / Non-Goals

**Goals**

Keep link state consistent across concurrent issue, revoke, trash, restore and purge operations. Keep anonymous reads independent of session data.

**Non-goals**

Keep all existing URLs, permission classes, token lifetime, status codes, response fields and database relationships. Do not introduce expiration or a new privacy policy.

## Decisions

### 1. Lock first and share one revocation operation

Use `tea/features/sharing/` and `tea/features/tastings/trash/`. Both depend on the tasting query and output contracts. Trash can call `sharing.services`. The tasting core must never depend on either package. Keep URL aggregation at app level.

For link writes, acquire the active owner's tasting lock before reading or mutating a grant. For trash, lock the owner's row in its expected state. Use one transaction per operation. Define a shared revocation function for an already locked tasting. Delete the grant. Rotate the revision once. Leave the caller responsible for committing the whole operation.

| Action | Preserve this outcome |
| --- | --- |
| Owner GET | Return path or null, revision and consent. Create nothing. |
| POST | Allow the existing missing-header case. Reuse an active link without changing consent or revision. Start a new link with notes hidden. |
| PATCH | Require the current revision and active grant. Require a literal boolean. Preserve the existing order of conflict and validation checks. |
| DELETE | Return current state if the grant is already absent. Require the current revision for a live grant. |
| Stale mutation | Return 409 without changing the current grant. |
| Move to trash | Delete any grant. Rotate the revision even when no grant exists. Keep the deletion timestamp in the same transaction. |
| Restore | Clear deletion only. Never reactivate an old path. |

Map HTTP methods and `X-Share-Revision` in views. Use serializers for input and response shapes. Keep services free of request and response objects. Preserve stale revision priority over malformed consent through deferred parsing. Keep private errors and bodyless successes under the current cache policy.

### 2. Use a public allowlist

Use a separate anonymous read query for a current token and active tasting. Load tea type, pinned wheel, grant, groups and picks together. Keep authentication disabled on this public read. Preserve no-store and the same unavailable 404 for invalid, revoked, trashed and deleted links.

Expose tea name, type name, producer, year, start time, rating, tracking, observation groups and historical wheel revision and root. Omit notes entirely unless consent is true for that grant. Never expose user, draft, internal record IDs, token or revision of the grant. Keep legitimate picked leaf IDs, measurements, infusion numbers and optional intensities. Test exact key sets against private output and the original anonymous response.

### 3. Preserve bounded trash operations

Use the shared pager on the owner's deleted rows. Retain the trash scope, newest deletion first, descending ID ties and summary-only output. Keep the existing private page envelope.

Check for 1 through 100 positive integers before deduplication. Retain the signed 64-bit upper bound. Reject invalid batches before deletion. Lock matching rows in ascending primary key order. Delete only the owner's requested IDs that remain in trash. Preserve restored, newly trashed but unrequested, foreign and missing rows. Retain related tea and wheel data. Return 204 on valid retries.

## Risks / Trade-offs

- Opposite lock order can deadlock concurrent writes. Test issue versus trash and restore versus purge with separate PostgreSQL connections.
- Private serializer reuse can expose notes or account metadata. Test both consent states and the response after revocation.
- Changing validation order can change error status. Exercise malformed stale requests and repeated deletion.

## Migration Plan

Move grant logic and its public interface first. Switch both URL modules together after the trash service uses that interface. Retire both original modules. Revert the combined code if a lifecycle assertion fails. Never use live grants or real deletions for tests.
