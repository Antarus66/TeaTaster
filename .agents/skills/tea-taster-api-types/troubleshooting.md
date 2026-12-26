# Diagnose drf-spectacular differences

Use the [refresh procedure](SKILL.md) and [runtime walkthrough](runtime.md).
Compare a synthetic request with the served document, generated alias and
validator, then the owning Django serializer and view. Identify the first
difference before choosing a repair.

## Find the failing layer

| Symptom | Investigation and action |
| --- | --- |
| Missing or stale document | Confirm checkout, Compose project, port, gateway, readiness, network or VPN and DEBUG. Check access on 401/403, routing or environment on 404 and the JSON Accept header on HTML or parse errors. Gunicorn reload can lag behind a save. Retry after readiness and verify the edited field itself. |
| Operation absent | Follow Django URL inclusion, version, prefix, verb, trailing slash and actual view entry point. Inspect exclusions, converter names and ambiguous regex routes. Use a simple compatible `path()` or explicitly describe a parameter. Use the generated `{id}` even when Python calls it `pk`. |
| `content?: never` | Read the status and test the response. A 204 has no data. If a body actually arrives, review the status-to-serializer mapping in `@extend_schema(responses=...)`. |
| `requestBody?: never` or no JSON key | Check for a removed body and delete obsolete aliases and payloads. An optional container may still have required members. For multipart select the published key and an encoder that sends files. The shared JSON transport cannot do that. |
| Missing write fields | Inspect split request components, read-only and write-only fields, optional PATCH fields and single versus bulk inputs. Correct the serializer or the view's request annotation after review. |
| Array or envelope mismatch | Check `many=True`, inherited action filters and pagination. Disable inherited pagination only for truly bare lists. Specify custom cursor and numbered envelopes explicitly. |
| Computed value or nullability wrong | Inspect `SerializerMethodField` and custom fields. Supply an accurate return hint or `@extend_schema_field` for the primitive or nested serializer. For `nullable` next to `allOf`, test null and missing separately. |
| Multiple representations | Verify cardinality, optionality, nullability and discriminator values. Describe alternatives with `PolymorphicProxySerializer` and an accurate discriminator when available. Narrow before reading branch-specific properties. |
| Invalid data passes | Check the selected key, permissive empty schemas, maps, additional properties, unsupported formats and actual validator execution. Never turn off all formats. Require independent domain and privacy checks. |
| Surprising status | Compare creation with replay, discarded JSON with empty responses and documented errors with observed bodies. A valid 503 readiness body still means unavailable. Investigate 500/503 operationally before changing annotations. |
| Typecheck passes but the service fails | Verify URL substitution and encoding, method, query, revision header, media and status. Compare the service generic and explicit return alias with the actual operation and subsequent conversion. Add a focused test of the precise request. |

## Tea Taster evidence and retirement tests

Paths below are relative to `backend/tea/features/`. Check real serializers,
views and tests there. Tooling owns the narrow generator rules in
`frontend/verification/openapi/`. Record the exact source pointer and shape,
owner, evidence and removal test for each exception. Reject broad or stale
rules. Keep independent business safeguards when a description improves.

- **Accounts** — `accounts/serializers.py`. The required Session user is a
  nullable `allOf` reference without a local type. Translate only that exact
  node to null or the original account in both outputs. A guest with CSRF
  and a complete member must pass. Omitted user, string user, incomplete
  account and missing CSRF must fail. Retire the translation when the source
  or tools pass these cases unaided. Leave other compositions untouched.
- **Wheels and sharing** — `wheels/serializers.py`, `sharing/serializers.py`.
  `Wheel.root` and `PublicWheel.root` accept arbitrary JSON and revision is
  optional. A numeric root may pass generation. Reject it in the wheel guard.
  Verify current and pinned revisions 1 and 2, required private ID, children,
  colors, unique node IDs and legacy or complete Czech labels. Reject absent
  or unsupported revisions and partially translated trees. Use
  `publishedWheel` for private data. Preserve review's missing-tree fallback.
  Public wheels omit ID and publication time. Never invent them. Retire the
  partial-coverage rules when generated checks reject malformed trees.
- **Sharing privacy** — `sharing/serializers.py`. Test a public result without
  notes and one with consent. Handle absent, null and present fields separately.
  Reject private fields or unconsented text in privacy tests even when the
  document permits extras. Preserve the display allowlist and public omissions
  until a reviewed privacy contract and disclosure tests change together.
- **Consent and revisions** — `sharing/views.py` and `sharing/serializers.py`.
  PATCH allows omission on paper but expects a literal boolean. Require
  `include_notes: false` or `true` locally. Test absent and string values as
  failures. Keep `X-Share-Revision` optional for POST and required for PATCH
  and DELETE. DELETE returns link JSON. Remove the local consent refinement
  when the generated request excludes omission and the negative tests still fail.
- **Conflicts** — `sharing/views.py` and `tastings/views.py`. A stale share
  POST, PATCH or DELETE can return JSON detail on a documented bodyless 409.
  A conflicting save can return an undocumented 409. Reproduce stale and
  current revisions, then identical and conflicting submissions. Require
  `Failure(409)` and separate gap evidence. Never parse an unknown error as
  success. Retire each gap only after the backend documents that body and
  generated validators accept correct detail and reject malformed detail.
- **Empty and ignored output** — inspect `accounts/views.py`,
  `tastings/trash/views.py` and `collection/views.py`. Logout, trash and
  restore use `{}` to select POST in the transport. They declare no request
  data. Purge sends confirmed IDs in batches of at most 100. Verify each
  204 without JSON decoding. A discarded tea write still needs a valid 201
  or 200 JSON body. Reject a malformed one. Remove the placeholder only
  when the client explicitly selects the same method and request tests agree.
- **Tasting** — `tastings/serializers/submission.py` and `tastings/validators.py`.
  Keep one of tea and inline. Reject both or neither. Keep intensity at 1–5
  and limited to eligible picks. Preserve tracking, owner and pending bytes.
  Verify 201 creation and 200 replay with the same receipt. Reject a wrong
  draft even when the UUID is valid. Keep metadata correction separate from
  observations. Revisit local narrowing only when generated constraints and
  these negative controls cover the same invariant.
- **Collection and history** — `collection/serializers.py` and
  `tastings/serializers/history.py`. Map optional producer, year, nullable
  rating and optional Czech choice labels into the consumer's model. Preserve
  omitted edit years and editable measurement strings. Test tea types as a
  bare array, teas and trash as cursor pages and history as numbered results
  with totals. Reject duplicate IDs, repeated cursors and obsolete loads.
  Remove conversions only after both source and consumer contracts agree.
- **Trash errors** — inspect `tastings/trash/views.py`. A generic error map
  may constrain the envelope without explaining individual entries. Test a
  rejected purge and preserve 400. Never log dynamic keys. Retire that gap
  once typed errors accept the expected response and reject incorrect entries.

## Repair and recheck

Correct caller drift in the feature. Regenerate stale files from the verified
candidate. For a tool limitation, add a scoped rule with positive and negative
fixtures and a test that an upstream correction makes the rule fail as obsolete.
For a backend defect, request a separate contract review by the owning feature.
Verify the route, serializer, actual output and Django tests after the correction.
From the root, using the disposable project in the refresh procedure, run:

```sh
PORT=$TEA_SCHEMA_PORT docker compose -p tea-contract -f compose.yaml -f compose.test.yaml exec -T api \
  python manage.py spectacular --validate --fail-on-warn --format openapi-json > /dev/null
python3 testing/backend/verify.py
python3 testing/backend/verify.py --strict
```

Regenerate and compare both outputs, rerun typechecking, focused transport and
domain tests, the [feature completion gate](SKILL.md) and affected gateway journeys.
