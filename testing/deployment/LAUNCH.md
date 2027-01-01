# Public launch verification

Run the following checks from a clean checkout with Python 3.12, Node 24 and a
disposable Docker engine. Keep all evidence and credentials outside the checkout.
The local commands create no approval, send no alerts and open no public traffic.

```sh
python3 -m pip install pip-audit==2.10.1
python3 -B testing/deployment/audit.py
python3 -B -m unittest discover -s testing/deployment -v
python3 -B testing/deployment/rehearse.py
python3 testing/backend/verify.py
```

The audit checks pinned Python dependencies and the public npm lock, including
development packages. Missing scanners, unavailable advisory data and incomplete
results block the audit. The secret scan examines tracked and nonignored new
files for credential patterns. It cannot certify every possible secret format
or historical commit. Security owns the single exception in `audit.py` for one
reviewed localhost example in the OWASP lesson. It matches one file and line
digest. Remove that exception when the lesson changes.

The rehearsal exercises generated credentials on local listeners, historical
route denials, policy headers, limited database roles, isolated restore, throttling
and log checks. The [scope test](test_launch_scope.py) maps the 154 original scope
decisions to evidence rows and exclusions. Keep real host results separate from
the local fixtures, including simulated staff verification and provider exchanges.

## Prepare a protected record

Use the [existing private deployment procedure](../../deployment/README.md).
The Compose template and check commands now also require the following inputs.

1. Place `launch.json` alongside the protected `config.json`. Its only properties
   are `documents` and `rollback`. Use lowercase SHA-256 digests of the verified
   document manifest and tested rollback target manifest. Replace this file
   after a manifest change. Independently compare both to the deployed versions.
2. Run the existing `template` command with the actual version labels. It
   checks the running Compose identity, clean source and generated input pair.
   Keep the full template in protected storage. The candidate fingerprint is
   the `candidate` string inside any individual check row.
3. Collect the required observations per row. Use opaque reviewer identifiers,
   a `ref-` prefix followed by an opaque receipt identifier, and zoned ISO 8601
   `timestamp` and `expires` values set by the approved evidence policy. Record
   `pass` only for an observed success. Each listed observation is mandatory.
   A denial observation passes only when the protected action was denied.
   Preserve the template's scope for each row.
4. Conditional rows require an independent determination and a `basis` reference.
   Set `applicability` to `applicable` and verify the feature, or use
   `inapplicable` for both the applicability and result with a verified basis.
   An unresolved condition prevents launch.
5. The strict API reviewer verifies the actual report against the same source,
   revision and generated input. Require all 26 product operations plus internal
   readiness, including the account and terms resources. Verify every variant
   and retirement case. A health check cannot supply the missing evidence.
6. Have the authorized evidence system export the verified checks dictionary
   to `evidence/<fingerprint>/checks.json` under the protected input directory.
   Obtain the operator's separate decision only after all checks pass. That
   authority alone supplies `evidence/<fingerprint>/approval.json` containing
   the approved row. Record an explicit later timestamp and current expiry.
   Use private regular files with mode 0600. Keep writer authorization, identity
   verification and immutable audit history in the independent approval system.
   Never populate these records from the submitted checklist.
7. Run the existing `check` command with the full submitted record on stdin.
   Missing, expired or changed evidence blocks the gate. Repeat verification on
   any drift. Preserve report-only rehearsals during CSP promotion. Public
   launch requires the reviewed enforced policy.

For cloud integration supply independently inspected data through
`release.launch_identity` and independently load the protected checks and
approval into `release.decision(identity, submitted, verified=trusted)`. The
trusted object contains the same candidate, verified checks and separate
approval. The authority of that storage is essential. The checker does not
authenticate a signer itself. Keep cloud performance, backup and gate controls
in the hosting adapter. Only the owner can initiate publication. A successful
check performs no deployment or routing change.

## Restricted alert evidence

Trigger a controlled security event and a separate readiness failure in the
authorized private environment. Inspect the restricted receiver and its access
policy. Export two redacted delivery receipts from that destination. Each object
has exactly `candidate` (fingerprint), `event` (`security` or `availability`),
`destination` (opaque reference), `restricted` (true), `evidence` (distinct
receipt reference) and `received` (the corresponding observation timestamp).
Use the independently verified destination identifier. Do not copy alert bodies.

```sh
python3 -B testing/deployment/alert_receipts.py "$RECORD" "$DESTINATION_REF" "$RECEIPTS"
```

Verify both receipts before recording the restricted alert checks. The verifier
only reads the protected files. It installs no monitoring or rotation service.

## Local privacy recovery check

Run `python3 -B testing/deployment/restore_privacy.py` from the repository root.
This test generates two local projects, synthetic identities and fresh secrets.
Neither project starts an HTTP listener. The test restores a pre-erasure dump
to the empty second database. It verifies refusal of an interrupted import,
a populated target and a missing journal event. After complete replay it
checks the erased account, expired tasting, grants, retry receipt and all
restored sessions. A second replay must be safe. A stale watermark must fail.
The source database and its independent journal must remain unchanged.

This is a compatibility check with the same local build. The drill cannot
establish the provenance, retention or encryption of a remote copy, approve
an earlier image or authorize opening a listener. Repeat the checks against
the protected backup and approved rollback manifest in the private environment.

## Local free journey

From `frontend/` with Node 24, the installed Chromium and Docker Compose, run
`node ../testing/deployment/free-journey.cjs`. The command provisions a new
loopback gateway with simulated OAuth and removes its own volumes afterward.
It never uses an existing server or a real provider account.

The twelve cases combine English with GitHub, Ukrainian with Google and Czech
with Facebook at two widths and both sign-in entry points. Each case registers
from a guest draft, saves a tasting, opens history, checks the public view and
exports the owner's data. A second verification and explicit confirmation
erase the account. The same visitor must then receive 404. The command checks
for unexpected origins, payment and tracking requests, common tracking keys,
private visitor calls and server errors. It reports counts and the failed step
without printing account or link data. Run the separate restore check above
to verify erasure after database recovery.

## Provider evidence

Keep `staging-github`, `staging-facebook` and `staging-google` in every
candidate record. These identifiers refer to private checks on production.
Use the checks generated by the reviewed release package. Report only
the result and a restricted evidence reference. Keep tokens, request
bodies, callback parameters and personal data out of evidence.

For each **enabled** provider verify authorization, token exchange, the
registered callback, cancellation, retry, rejection of invalid state,
repeat login, safe return and logout. Verify the actual privacy and
deletion instructions and same-identity confirmation separately. A test
account with privileged developer access cannot prove ordinary user access.

For each **disabled** provider inspect the API input names and the credential
mounts. Require no provider credential. Verify absence of the sign-in form
in discovery, the header and tasting Details. Use a valid CSRF token to test
the disabled login POST. Both the POST and a direct callback GET must return
404 without contacting the provider. Confirm no token exchange through
independent restricted observations. A CSRF failure alone proves nothing
about the provider switch.

For the first production release expect live GitHub evidence and disabled
Facebook and Google evidence. Require the exact observations in
[release.py](../../deployment/release.py). Reject missing or stale results,
the wrong combination of checks, and records from another candidate.
The local three-provider journey still tests the full integration with
simulated exchanges. Its results cannot replace production evidence.

## Transactional email evidence

Update the independent inspection supervisor before deploying the first
mail-enabled candidate. Follow the [independent writer contract](../../deployment/PROVIDER-BINDINGS.md#waiting-for-independent-writers).
Reconstruct the serving identity from the reviewed manifest and the active
private service. Compare the actual API environment with the reviewed
configuration. When both password flags are `1`, confirm
`AWS_DEFAULT_REGION=eu-central-1` and
`TEA_SMTP_FROM=accounts@notify.teawheel.com`, then add this exact field to
the serving identity:

```json
{"account_mail":{"region":"eu-central-1","sender":"accounts@notify.teawheel.com"}}
```

For disabled or login-only deployments, omit `account_mail` entirely to
use the legacy identity shape. Reject a mismatch with the reviewed state.
The serving identity uses the three running image digests. The candidate
identity includes the same fields and adds the `provision` and `migrate`
image digests to `images`. Use the canonical JSON SHA-256 from
`release.digest` for both. Compare both digests with the controller's
inspection request after reconstructing the identities. The request supplies
correlation only. The supervisor must observe the service and setup results
independently. Key the provision and migrate setup receipts by the serving
digest and readiness, recovery and compatibility evidence by the candidate
digest. A rehearsal on the closed service must prove that both readers
resolve the new identity and that the previous shape still works for
mail-off deployments.

Once the candidate is private, derive the two checklists from
`release.template` using the independently verified candidate identity.
Include `staging-transactional-email` only for email delivery. Write each
checklist through its designated principal to
`releases/<service>/submitted/<candidate>.json` or
`releases/<service>/verified/<candidate>.json`. Use the existing versioned
S3 store with SSE-S3, its SHA-256 checksum and conditional writes. The
envelope has `scope` set to `host`, the candidate digest in `candidate`,
zoned ISO 8601 `observed` and `expires`, and `data` containing the
candidate identity and checks. The controller adds approval from the
existing owner dispatch. Each mail row contains `scope` set to `staging`,
the candidate digest, `owner`, `timestamp`, `expires`, an opaque
`ref-…` evidence reference, `result` and the template's exact observation
keys. Keep both checklists current, matching and collected during the
private verification window. Preserve independent review and record the
actual observations before assigning `pass`.

Verify the effective à la carte plan, shared pool, signing identity, Frankfurt
production access, alerts and suppression. Visit the closed production
candidate to exercise verification and password reset with a controlled inbox.
Check the canonical HTTPS origin, aligned DKIM and DMARC, required verification,
login after the reset and continuity of human mail. Sandbox or simulator results
can rehearse provider behavior. The inbox checks require actual receipt with
production access. Store only opaque references and the template's pass states
in the receipts. Keep full message bodies, URLs, credentials and recipient
addresses out of deployment evidence.

Publish only while both checklists agree and their evidence remains current.
Reissue both after a candidate or credential change. A login-only deployment
has no mail row.
