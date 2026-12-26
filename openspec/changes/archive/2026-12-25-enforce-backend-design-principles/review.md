# Backend review

The [verification record](verification.md) identifies the baseline, harness and combined revision. Paths below are relative to backend/ unless marked testing/. The [source inventory](inventory.md) lists the reviewed files. Each row covers its implementation, tests, imports and framework registration.

## Findings on the unchanged application

| ID | Owner and location | Reproduction and reason | Corrective tasks and acceptance |
| --- | --- | --- | --- |
| V1 | Verification, testing/backend/boundaries.py definitions | C901 12 combines traversal, class recognition and view decorators | 10.1 preserve local base resolution, lines and rule identities |
| V2 | Verification, boundaries.forbidden | C901 11 mixes registry and feature policy with transport access | 10.2 preserve multiple rules per edge and nested cycles |
| V3 | Verification, compatibility.changed_path | C901 11 interleaves mapping and sequence decisions | 10.3 same first difference, anonymous operation index |
| C1 | Infrastructure, config/production.py | Import either job, then mutate nested values. The shared settings change across modules. | 11.4–5 independent configuration with identical effective credentials, middleware, cookies and logging |
| C2 | Infrastructure, config/deployment.py and settings.py PROVIDERS | PROVIDER_INVENTORY reports both declarations. Editing one changes only part of the credential and route policy. | 11.1 independent expectations for all three providers and jobs |
| C3 | Accounts, views.login and urls callback selection | GITHUB_SELECTION reports duplicate conditions. A change to one would split the two OAuth steps. | 11.3 same redirect URI at both steps including local host exception |
| C4 | Accounts and ingress, retry destination | The failure adapter, missing credentials and outcome classifier must agree on the exact redirect. Search production for signin=retry. | 11.2 one destination, same bounded event and unauthenticated result |
| D1 | Infrastructure, config/database.py | Walk the launch module from provision through migrate and API dispatch. Role creation, grant application, effective authority and process launch have separate callers and failure conditions. | 12.1–5 preserve advisory locks, role limits, verification and the public module interface |
| W1 | Wheels, seeding.print_edition | Two reads of aroma-schema in one expansion. Conditional edits, insertion and position reversal change independently. | 13.1–6 one expansion read, preserve sentinel, head lock, atomic publication and edited nodes |
| T1 | Tastings, serializers/detail.py ObservationGroupSerializer | OUTPUT_INPUT reports dependency on submission validation for both private detail and public output. | 14.1–6 neutral fields with independent validation and representation, identical schema |
| T2 | Tastings, queries.tasting_details and sharing/queries.get_shared_tasting | Compare related selection and group prefetch in both functions. Each needs the same related graph under different authorization. | 15.1–3 one loader on scoped rows, grant selection remains public only |
| T3 | Tastings, views.TastingDetailView PATCH | Count SQL on 1, 5 and 20 groups. Lazy reads grow from 6 to 10 to 25. | 15.4–7 narrow lock, reload and serialize inside the transaction, four reads or fewer |
| S1 | Sharing, services.revoke_locked_link and _rotate_revision | SHARE_REVISION reports two fresh revision assignments. Compare issue, consent, remove and trash. | 16.1–3 one generator, caller controls persistence and exact rotation count |
| S2 | Trash, services.locked_move_candidates | Compare the active branch with locked_tastings. Both define the same owner/state lock. | 16.4–8 reuse active lock and retain separate deleted-only restore and confirmed purge |

## Seven questions by area

Each row records the single responsibility and its extension point, substitute contract and narrow interface, dependency direction, and the duplication and simplicity decision. The findings above identify the parts that need correction.

| Area | Responsibility and extension | Substitution and caller needs | Dependencies and review decision |
| --- | --- | --- | --- |
| Configuration, accounts and database jobs | C1–C4 and D1. The preflight entry point must run before shared settings. The adapter alone applies the exact host condition. | Check ordinary, callback, mock and production exchange URI and identity. Preflight sees mount names. Each job receives its own credentials. | Keep job policy independent of Django loading. Verify effective authority independently from grant generation. Explicit provider callback imports name real integrations. |
| Health, ingress, cache and redaction | The database predicate checks the migration plan. The internal probe and view adapt it for separate callers. | A missing database or pending migration returns unavailable. Check denied admin, retry event, CSRF, redirects and no-store errors. | HTTP code stays at ingress. Preserve separate private API, public result and session caching rules. C4 concerns the shared destination only. |
| App, admin, management, templates | Registries preserve identity and order. The seed command delegates to wheels. | Check model labels, callable from migration 0007, role gates, permissions and native command discovery. | String references and app discovery require manual review. Moving exports would risk permission IDs and migration imports. Retain the small admin adapters. |
| Common | InspectionAdmin serves tastings and wheels. page and page_schema serve collection and trash. filter_by_owner serves collection, tastings and trash. StrictFieldsMixin serves collection, sharing and tastings. | Private lists keep owner and filter salt, equal-key tie breaks and invalid continuation errors. Pagination has its own 100-row response limit. | No feature import needed. Transport helpers belong to API callers. Purge size has independent validation before deduplication. Keep the two limits separate. |
| Collection | Generic views restrict methods and set the creator. TeaUpdateSerializer keeps updates distinct from inline create. | Check foreign access, exact archived=true, server-owned fields and retained year. Current tea corrections propagate to saved results. | The scoped queryset is adequate for these single-row writes. Extra services would duplicate framework behavior. |
| Wheels and frozen inputs | W1. Catalog editing and publishing use the locked head. Snapshot readers consume supplied data. | Compare original seed IDs and versions, historical reads, edited labels and order. | Eligibility propagates selectable ancestry. Color traversal inherits colors. Combining those decisions could change historical results. Preserve independent readers. |
| Save, input validation and metadata | T1–T3. The service owns the user lock, compact fingerprint, replay, active tea lock and observation transaction. | Draft parsing precedes full validation. Replay returns 200, changed content 409, creation 201. Owner-only metadata excludes picks, wheel and tracking. | Parsing callbacks avoid HTTP imports in services. Moving validation before replay would reject archived or trashed retries. Keep these steps explicit. |
| Timeline | Build choices on active owner rows before narrowing cards. Retain latest labels by stable ID and pinned colors by version. | Test inclusive local days, ties, distinct IDs, retired labels, five queries and 20-row pages. | Exists avoids duplicate cards. Keep page length distinct from the 20-infusion bound. This read path needs no write service. |
| Sharing and trash | T2, S1 and S2. Token and grant filtering belong to sharing. Trash owns the deletion time and purge. | Explicit public fields protect future additions. Stale revision precedes consent parsing. Absent withdrawal, trash without a grant and restore have different effects. | Keep locks and deferred parsing explicit. Avoid deriving public fields by subtraction or merging restore and purge into a generic write. Test competing operations on independent connections. |
| Verification and tests | V1–V3. Stages own distinct observations. The integrator checks completeness and reports failures. | Compare started IDs, negative controls, actual HTTP bytes and database snapshots. Preserve the upgrade and independent deployment callers. | Share import resolution, result collection and test comparisons. Keep independent expected fields, constants and credential lists. Fixed probe ordering controls elapsed time, entropy and replay identity. |

The manual review also covers dynamic relationships and imports, framework registration, short repeated code and equivalent decisions expressed with different syntax. The AST checks alone cannot establish those properties.

## Follow-up from the combined review

At 81b46fd the application changes covered all registered production findings. A malformed runner record exposed a separate verifier issue under task 17.8.

**V4, verification owner, corrective task.** Validate suite counters and outcome list types in testing/backend/inventory.py before formatting either suite's diagnostic. A direct compare_tests call with a string count echoed a private marker. A false boolean failure total or empty list in place of a skip count could pass. Require failure with no payload for both suites. Add a negative control and retain ordinary per-test diagnostics, real counts and the existing relocation behavior.

## Dispositions

At `aa306b1a4be0803e8a34424b1800b1bd7ee3b86d` the full verifier passed. V4 first produced eight failed subcases and two errors on malformed data. Both suites now reject invalid totals and list elements without showing inputs. All eight inventory controls pass. The [run record](verification.md) gives the measured corrections for V1–V3, C1–C4, D1, W1, T1–T3 and S1–S2. All fifteen findings are closed.

| Remaining review | Evidence and decision |
| --- | --- |
| Collection and common | TeaTests, CollectionAccessTests, TeaSerializerTests and CollectionReferenceTests check ownership, methods, exact archive input, inline restrictions, retained years and current tea details. PrivateAPI checks signed cursor scope, invalid continuation and tied rows. The five common helpers have the distinct production consumers listed above. Leave these implementations intact. |
| Submission and history | ReplayTests, ConcurrentReplayTests, ServiceTests and ContentionTests check user locks, raw fingerprint ordering, archived and deleted retries, rollback and error precedence. QueryTests and TimelineTests check active owner scope, complete choices before filters, retired and equal labels, local midnight, ties and query counts. No read or write policy needs another owner. |
| Discovery and infrastructure | DiscoveryTests and AdministrationTests verify permissions, historical defaults, registration and inspection. RoutingTests and ReadinessTests cover routes and pending, unavailable and ready databases. PrivateAPI, CallbackTests and session tests protect denied requests, no-store, bounded failure, CSRF and logout. The local deployment checks cover the actual gateway and redaction. |
| Tests and fixtures | Compared the AST of each of the 149 baseline methods with the candidate. 144 are identical. Two wheel methods retain all prior statements in order with additional assertions. Two cycle fixtures now use approved public symbols and assert extra diagnostics. The CLI test keeps its original assertions and exercises the new required stage. No expectations, original maps or independent constants were replaced by production calculations. |

The pre-existing compatibility directives retain the scopes, owners and removal conditions in the [verification guide](../../../../testing/backend/README.md#compatibility-exceptions). This work adds no exception. The checkers and review identified no remaining confirmed design violation.
