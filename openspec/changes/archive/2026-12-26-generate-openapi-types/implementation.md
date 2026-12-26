# Implementation and evidence

## Starting point

Isolated frontend and backend snapshot `21a89dd` captures the working source on `d2b461e` with frontend moves, Czech labels, migrations and corresponding checks. Proposal commit `b2c9a51` supplies the exact selected plan. The original checkout, unrelated deployment work, other proposals and protected references remain untouched. One integration branch owns shared HTTP, models and the task ledger. Tooling, architecture and live verification use separate branches. No Django source changes are part of this implementation.

The disposable Compose project `ttapi26base` on loopback port 8473 used compose.yaml and compose.test.yaml, PostgreSQL, migrated and seeded Django, mock provider responses and the actual gateway. GET ready returned HTTP 200 and a real current wheel returned revision 2. Vendor JSON from the development schema endpoint equalled the parsed output of `python manage.py spectacular --validate --fail-on-warn --format openapi-json` from that container. Relative to the reference, only Choice and CardChoice gained optional cs properties and the two PublishedWheel examples changed children. No operation changed.

Baseline Node 24 verification passed architecture (29 tests, 414 sources, 34 advisory warnings), typecheck and all 168 unit tests including client, private lists, submission and review. A first architecture scan reported empty old domain and shell directories left by copying the file moves. Removing the empty directories restored the clean checkout layout. A synthetic guest with required csrf and null user failed the original composition under the previously installed Ajv. A PublicWheel with a numeric root passed. Current and pinned wheels require the independent tree guard. Django test_replay, test_save, sharing test_lifecycle and test_contract demonstrate conflicts. The live gate below checks actual variants independently.

## Caller inventory

All paths below are relative to /api/v1/. Each JSON status uses application/json. A dash in the body column indicates no application body. Commands returning void still check JSON when present. The transport checks every response and the specific checks below apply after dispatch. The four sharing and save conflicts are coverage gaps, never validated JSON.

| Owner | Operation | Input | Status | Domain check and test scope |
| --- | --- | --- | --- | --- |
| account, tasting | GET session/ | – | 200 | Required user key, nullable value, role, owner and refresh ordering |
| account | POST logout/ | {} selector | 204 empty | Logout cleanup |
| tea-collection, history, tasting | GET tea-types/ | – | 200 | Bare choices and concurrent loads |
| tea-collection, tasting | GET teas/ | archive flag, cursor | 200, 400 | Every page, IDs, obsolete reads |
| tea-collection | POST teas/ | tea fields | 201 | Form producer and ignored result |
| tea-collection | PATCH teas/{id}/ | partial fields | 200 | Year omission, archive and ignored result |
| history | GET tastings/ | dates, zone, filters, page | 200 | Numbered timeline, choices and totals |
| history | GET trash/ | cursor | 200, 400 | Private pages, cancellation |
| history | POST tastings/{id}/restore/ | {} selector | 204 empty | Selected record |
| history | POST trash/empty/ | confirmed IDs | 204 empty, 400 map | Fixed batches, generic error map |
| shell, tasting | GET wheels/current/ | – | 200 | Preview, draft tree and cancellation |
| tasting | GET wheels/{id}/ | pinned ID | 200 | Publication identity and label completeness |
| tasting | POST tastings/ | original pending submission | 201, 200 replay, undocumented 409 | Choice, picks, strengths, receipt identity and retry |
| review | GET tastings/{id}/ | ID | 200 | Pinned review and unavailable wheel |
| review | PATCH tastings/{id}/ | metadata only | 200 | Original observations unchanged |
| review | POST tastings/{id}/trash/ | {} selector | 204 empty | Trash and revocation |
| sharing | GET tastings/{id}/share/ | ID | 200 | Refresh on focus |
| sharing | POST tastings/{id}/share/ | optional revision | 200, 409 gap | Create and stale revision |
| sharing | PATCH tastings/{id}/share/ | revision and boolean consent | 200, 409 gap | Consent and stale revision |
| sharing | DELETE tastings/{id}/share/ | revision | 200, 409 gap | Link state and stale revision |
| sharing | GET public/tastings/{token}/ | encoded token | 200 | Public allowlist, consent and wheel |
| verification only | GET teas/{id}/ | ID | 200 | Read created fields |
| verification only | GET ready/ | – | 200, 503 | Readiness, offline negative readiness fixture |

## Gates before caller migration

The original browser run passed 103/103 journeys on port 8473. Branches generator, architecture and contract supplied separate checks. The architecture suite passed 36 fixtures and deliberately identified 18 API errors in the unchanged callers, including both inferred injected reads in saveTasting. No exceptions were added. Two generations on the candidate followed by read-only comparison produced identical bytes. The paired input fingerprint is `f3d28921f5658c919b5611b87e062af650e64f2bbb2528ee42b8a2ae7b1fd94d`. All 31 documented keys have examples and all 24 JSON validators have negative controls. Four 204s are empty. Three documented sharing conflicts and one undocumented save conflict remain separate.

The integrated gate on `c793968` passed 41 strict real cases including the 503 from deliberately stopping only the disposable database. A separate disposable checkout returned an integer instead of a string for guest csrf without changing the schema. The same gate passed freshness, failed the real guest case, emitted no passing evidence and removed the temporary stack. The original source remained unchanged. The ten client tests include successful and malformed 200 and 201 receipts, 204, discarded writes, paging and error controls. Dispatch tests cover redaction and all three modes. Strict rejection of a null required wheel is tested separately from permitted missing tree data. The browser retry fixture uses the latter so the review can retain readings. Public reviews need no publication timestamp or ID. Historical reviews retain inherited colors, and persisted drafts are never normalized in place.

## Parallel migration and final checkout

The gate was in place before the service migrations. Tooling, architecture and
live checks were reviewed separately at `a8dee4c`, `bff81dd` and `08b0bd9`.
The integrator owned the HTTP adapter, shared models, CI, common fixtures and
this record. Independent invocation checks in `e357b62` also detect a dispatcher
that reports success without calling its validator.

The three feature branches each ran validator unit checks and the strict gateway
gate after migration. Each covered 23 operations in 41 requests with the same
input fingerprint as the pre-migration run. The table gives the requesting
services in `frontend/src/features/<owner>/services/`. Each named JSON result
is an alias from the owner's `types/` used for both the HTTP generic and the
explicit `Promise` result. Commands exposing no data return `Promise<void>`.

| Owner and tested revision | Service and result | Caller, conversion and focused evidence |
| --- | --- | --- |
| account · `977a0af` | `session.ts` reads Session and ends the session with void | Refresh ordering, guest, member, error and cleanup tests |
| tea-collection · `977a0af` | `teaService.ts` reads TeaPageResponse and TeaTypesResponse, writes void | Each cursor page goes through teaDetails. Tests cover filters, update and archive, year omission and ignored JSON |
| history · `977a0af` | `historyService.ts` reads HistoryResponse, TeaTypesResponse and TrashPageResponse. Restore and purge return void | Combine after typed reads, normalize tea and rating for summaries. Test filters, totals, obsolete loads and fixed purge batches |
| shell · `459e6c0` | `wheel.ts` reads CurrentWheelResponse | Home checks a published wheel before guest preview. Tests cover malformed trees and unmount |
| tasting · `459e6c0` | `api.ts` reads CurrentWheelResponse, PinnedWheelResponse, TeaTypesResponse, TeaPageResponse, SessionResponse and ReceiptResponse | Check tree and draft ownership, convert tea options, preserve the original save bytes. Tests cover replay, invalid success retaining pending work and distinct errors |
| review · `6e56e71` | `tastings.ts` reads DetailResponse, returns CorrectionResponse from PATCH and void from trash | Project metadata explicitly, retain original observations and check private or absent trees. Tests cover nulls and dropped edits to observations |
| sharing · `6e56e71` | `grants.ts` reads Grant and returns IssueResponse, ConsentResponse and RevokeResponse. `publicTasting.ts` reads PublicResponse | Validate revision and consent before dispatch, encode the public token and project display fields. Tests cover conflict refresh, omissions and consent |

After the first integration at `1e33c71`, the main branch had advanced to
`a9f7f4b` with the frontend moves committed. The final checkout starts there.
Commit `2bd2af9` isolates the concurrent Czech prerequisite, including its
browser synchronization fix. Commit `85c822f` carries the approved proposal.
Only the implementation diff was transferred to `8e1345f`. Unrelated prototypes
and other uncommitted plans are excluded. The API change leaves Django code,
migrations, protected fixtures, reference responses and visual baselines intact.

## Integrated evidence

On `8e1345fd00e6bed4ce25cae9d141881b0787c70a`, the working-source fingerprint was
`9bc0faf924bb385ac1a3f497aef8ab03e60f2b4311b2cc31c2be0c9a4132b085`.
The paired input fingerprint remained unchanged. The final development gateway
on port 8483, its validated drf-spectacular JSON export and the baseline document
were equal after parsing. Regeneration left both files unchanged and
`npm run api:check` passed. No raw schema is committed.

- **Live contract.** `npm run api:verify` created its own loopback project with
  migrated, seeded PostgreSQL, Django and the real gateway. Only the identity
  providers were simulated. All 41 named checks passed, covering all 23
  operations. The independent spy proved exactly one successful validator call
  on each of 32 JSON responses, including documented 400s and a real 503.
  Five responses were empty 204s across four operations. Four 409s had the
  expected status and detail but lack a usable published body contract.
  There were no skipped required cases or unexplained gaps. The sanitized
  per-case record is regenerated at `frontend/test-results/api-contract.json`
  and includes the revision, source digest, input digest and mode.
- **Business checks.** Real 201 creation and 200 replay returned the same
  receipt for the same draft. A changed draft returned 409. Metadata correction
  preserved the picks and intensities. Issuing, consenting and revoking with a
  stale revision each returned 409. The anonymous object matched the exact
  public fields before and after consent. The gate also checked archive, trash,
  restore, purge and logout state. A generic purge error map and the two
  unrestricted wheel roots need the separate behavioral assertions. See the
  [exceptions and retirement tests](../../../../.agents/skills/tea-taster-api-types/troubleshooting.md).
- **Browser comparison.** `npm run verify:journeys` passed 103/103 before and
  after migration against equivalent Django code. The final strict run used
  the isolated gateway, mock OAuth and synthetic admin. An intermediate run
  passed 102/103 when a publication test opened the language menu before
  hydration. The current Czech prerequisite waits for the selected Lemon
  option. The rerun passed the full suite. Browser fixtures exercise additional
  outage and recovery behavior. They cannot substitute for the live gate.
- **Frontend.** A clean Node 24 installation and `npm run verify:frontend`
  passed with strict validation and an unavailable schema port. This includes
  12 generator and coverage tests, all 31 documented response cases with
  independent good and bad inputs for all 24 JSON validators, 10 strict
  transport tests, 36 architecture tests, formatting, lint, typecheck,
  215 unit tests in 57 files, 295 Storybook tests, 19 visual boards, production
  build and continuity. The live gate also ran four tests of its failure controls.
- **Design system.** No new UI or prototype was needed. With `npm run storybook`
  the existing History Desktop, Phone, Library and Bin, Live tasting InlineTea
  and Pending, and Review Public, MissingWheel and CorrectionFailure stories
  were checked at desktop and phone sizes in English, Ukrainian and Czech.
  All 54 combinations rendered without page errors or horizontal overflow.
  Strict checking exposed a malformed trash fixture. Correcting its wire data
  restored the saved row. The Bin story now asserts the restore control.
- **Build modes.** A browser with a self-only script policy tested three
  production images with a malformed synthetic session. The default issued
  one warning and continued, explicit off continued silently and strict
  stopped at session recovery. No CSP violation, browser schema fetch or
  dynamic validator compilation was needed. The standalone validation module
  measured 167,301 bytes, 14,842 gzip before Next bundling. Local Node 24 means
  after 2,000 warmups and 10,000 calls were about 0.30 µs for a real wheel
  envelope and 7.66 µs for a 25-row synthetic history page. These measurements
  exclude network, parsing and the separate tree guard.

## Failure rehearsals and CI

The pull request workflow runs offline checks, strict tests, a strict build and
`npm run api:verify` with a job timeout. The gate rejects non-strict settings,
clears old evidence, bounds startup and requests, checks freshness without
writing and runs the required cases through shared HTTP. Its isolated Compose
environment excludes the developer dotenv and provider credentials. Cleanup runs
on error and signal as well as success. The gate checks source consistency and
only publishes the report after cleanup. Local runs exercised these commands.
No hosted Actions or production run is claimed.

| Independent control | Observed result |
| --- | --- |
| Edited either generated file in a disposable checkout | Typecheck still passed. Read-only freshness failed and left the edited bytes intact |
| Unavailable port, warning mode or off | Comparison failed on connection. The gate rejected both non-strict modes at preflight |
| Changed the session serializer to integer CSRF | Comparison failed before regeneration and passed after it. A string consumer failed with TS2322 and the independently authored valid guest failed the unit suite |
| Returned numeric CSRF without changing the schema | Freshness passed but the real guest request failed. The failed run left no passing report |
| Bypassed the readiness validator while reporting success | The independent invocation check failed. The unchanged dispatcher passed after restoring the isolated fault |
| Missing case, wrong status, missing validator, skipped test, accepted wrong ID, rejected correct receipt, stale or broader exception | Automated failure controls detected each fault. All unmodified controls passed |

## Backend review at 8e1345f

Both `python3 testing/backend/verify.py` and its `--strict` form passed. Each
covered 101 harness tests, 142 Django tests, 181 HTTP checks across 23 operations,
112 routes, ten migrations and two seeds with 170 stable IDs. No failed,
skipped, missing or duplicate test IDs. The 396 original and 79 additional
inventory entries are an index, not independent proof of 475 executions.
There are no new backend findings or allowances. The following review records
why the API owners need no Django change here. Paths refer to
`backend/tea/features/` unless stated otherwise.

| Question | Caller, boundary and evidence |
| --- | --- |
| One reason to change? | TastingListCreateView delegates owner reads to get_timeline and writes to save_tasting. History filters and constant query counts are covered by tastings/tests/test_queries.py. The new history service only encodes filters and maps the returned page |
| One policy owner? | ShareManagementView holds the active owner's tasting lock in locked_tastings. sharing/services.py checks revision before consent. test_contract.py and all three real stale requests confirm rejection. Client enforcement modes are centralized in shared/http/validation/policy.ts |
| Preserved substitutes and effects? | saveTasting reaches save_tasting under an atomic owner lock with a selected tea locked on resolution. test_replay.py and test_services.py cover retries and isolation. The real 201, 200 and 409 cases demonstrate that validating responses adds no second write |
| Minimum interface? | PublicTastingView and the anonymous reader expose the public subset. sharing/tests/test_public.py and the two exact-object comparisons check privacy and consent. The review correction service sends only mutable metadata under the existing owner lock, covered by test_detail.py |
| Independent domain logic? | HTTP views still adapt Django services and queries. Account logout and collection views keep CSRF and owner filtering. accounts/tests/test_access.py, collection/tests/test_api.py and the sign-in journeys cover access. The shared transport keeps no-store, cookie and revision behavior |
| One source for related decisions? | The same document generates both artifacts. The browser shares one dispatcher. The server retains ownership of transactional trash and link revocation. tastings/trash/tests/test_moves.py proves rollback preserves a grant. Real restore and purge verify state transitions |
| Simpler equivalent? | A generic type alone cannot detect the unchanged-schema guest fault. The two artifacts, a shared transport and explicit service aliases avoid per-feature parsers. Wheel tree checks and public projection stay because the published schemas alone accept invalid or extra information |

## Frontend review

- **Readability.** Requesting functions name the operation result locally.
  Keep page aggregation, save outcomes and rendered models separate from the
  JSON types. Of 60 advisory architecture warnings across 452 sources, 34 were
  present at baseline, 25 concern generated validators and one concerns the
  55-line shared request. The single ordered read, dispatch and failure path
  keeps the body single-use. Revisit if the transport gains another responsibility.
- **Predictability.** Dispatch by method, route template, status and media
  before returning data. Preserve HTTP failures. Strict invalid successes
  reject before acknowledgement. Tests check retry bytes, cancellation and
  redacted diagnostics without coercion or response mutation.
- **Cohesion.** Each feature owns its aliases, endpoint calls and conversion
  tests. Shared HTTP owns the runtime import. Shared model code handles tea
  display defaults and wheel validation for multiple features. The generator,
  independent cases and live scenarios have separate responsibilities.
- **Coupling and TypeScript.** Type-only imports stop in feature types.
  Readers and injected callbacks use the same local alias as the service
  result. Requests use generated parameters, checked bodies or explicit
  projections. A single generic assertion remains in the HTTP adapter after
  policy dispatch. A caller-supplied generic cannot establish URL identity.
  Architecture checks, compiler fixtures, service tests and real dispatch
  checks cover that limitation. No new import exemptions or generated edits.
- **Scope.** Keep known gaps visible until upstream descriptions and their
  positive and negative checks agree. The [reviewed differences](../../../../frontend/verification/openapi/README.md)
  name each owner, evidence and removal condition. Production rollout,
  hosted CI and external OAuth credentials are outside this local verification.
