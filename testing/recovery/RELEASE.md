# Protected recovery release

## Identity and evidence

Candidate A serves corrected v1 and v2. Its normal browser uses v2. The dual
source used to develop this rehearsal is
`5afc4509ce8bec6cc6361fdb63396784f5de8ba4`. Its OpenAPI input SHA-256 is
`e376acf6f5d804ee6efa3ccebd3829c6d515e9da02b798e1a48dbbb031aef025`.
This identifies the baseline only. Record the final integrated revision and
repeat the gates after any change. Candidate B is the proposed v2-only
release and remains gated by the [transition plan](../../openspec/changes/retire-v1-product-api/design.md).

Before testing removal, the release owner must retain A in protected release
storage. Keep a restorable copy of the source, locked dependencies, built
images by digest, migration state, gateway configuration and browser selector.
Keep the combined schema, generated pair, matching strict API and browser
results, and this [rehearsal](README.md) with that release. Retain the
credential references separately in the established private configuration.
Exclude secrets and browser state from the bundle. Verify the restored
checkout and compare these identities with the release record.

~~~sh
git status --porcelain
git rev-parse HEAD HEAD^{tree}
head -1 frontend/src/shared/http/validation/validators.mjs
shasum -a 256 frontend/src/shared/types/schema.ts frontend/src/shared/http/validation/validators.mjs
~~~

Require a clean checkout and the [production release record](../../deployment/README.md#monitoring-and-release-decision)
for the actual environment, including image identities, configuration
fingerprint, time, reviewer and protected evidence references. Local synthetic
traffic cannot prove the absence of deployed clients or authorize release.

## When to stop or revert

Keep A available whenever consumer evidence is incomplete. Stop a cutover on
unexpected v1 demand, a broken callback or bookmark, unavailable discovery,
a changed receipt, stale proof acceptance, lost draft, unintended write or
privacy failure. For a safety failure, contain affected traffic and involve
the release owner before reopening it.

1. Preserve current data, signing configuration, receipt records and applied
   additive migrations. Verify the backup and the recorded compatible release.
   Restoring an old database can revive withdrawals or lose later submissions.
2. On A, switch the browser selector to protected v1 only when needed. For a
   later B rollback, restore A's matching API, web, generated pair and gateway
   against the populated database. Start with A's v2 browser. Verify readiness,
   reserved route concealment, provider callbacks and browser bookmarks.
3. Reload each affected document. Re-establish the owner through session
   discovery. Keep local draft IDs, revisions and pending bytes. Only the
   same owner may explicitly retry. Never forward a failed write across
   versions. Refresh grants and edits before a deliberate action. Reload the
   complete bin and reconfirm current versions after any uncertainty.
4. Verify the [rehearsal outcomes](README.md) and strict checks on a private
   candidate before a release decision. A future B-to-A test must populate
   data under B, restore A on that same data, and exercise the old tab and
   protected retry. The A selector test alone covers browser rollback only.
   Repeat the consumer and observation gates before another removal attempt.

## Authentication assessment

Richardson Level 3 describes the browser's use of links and actions. Django
still keeps session state. Keep the existing provider POST forms, allowed
return destinations, callback state, browser cookies, CSRF and origin checks,
logout invalidation and server-side authorization. Scope actions to the
current session and item. Public reads omit credentials. Never persist
discovery controls, CSRF or validators with drafts.

Retain this model for the migration. A separate stateless design would need
explicit decisions about credential lifetime, secure storage, rotation,
immediate revocation, provider logout and migration of existing sessions.
A signed token alone cannot resolve these tradeoffs. Reassess the benefits
against the need for server-side revocation and stale-account protection
before proposing any authentication change.
