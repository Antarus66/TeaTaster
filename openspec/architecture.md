# Tea Taster architecture

Proposed system for the [implementation roadmap](roadmap.md). The change specs define acceptance criteria. This document ties together decisions that affect more than one change.

## What survives a change

| Information | Authority | What the viewer sees later |
| --- | --- | --- |
| Wheel hierarchy, sibling order, colors, availability and versioned labels | Last immutable wheel version chosen before save | Everything offered at that time, including unselected and subsequently retired aromas |
| Wheel artwork and interaction | Versioned renderer on the saved edition | Private review uses the saved drawing across all three views. Public review uses the shared tree and public drawing. |
| Selected leaves and optional infusion assignments | Saved observation groups | Original picks, with All infusions and individual filters when tracked |
| Tea name, type, producer and harvest year | Live personal tea record | Corrections propagate to all sessions, including shared results |
| Time | Local Start instant plus separate server save time | History uses the immutable Start instant |
| Rating, notes and brewing values | Editable session metadata | Most recent corrections |
| Unfinished work | Local browser draft | Last locally persisted state for the matching owner |

For example, a guest starts on wheel 7 and picks Honey in infusions 1 and 3. An administrator renames Honey in wheel 8, then retires it in wheel 9. The guest signs in and saves against wheel 7. A visitor following a shared link sees the wheel 7 name and both assignments, even after the chart is redesigned. Taste again starts on wheel 9 with the same active tea and empty selections.

## Runtime boundaries

```mermaid
flowchart LR
    Browser[Browser] <--> Local[(localStorage)]
    Browser --> Gateway[Same-origin gateway]
    Gateway --> Web[Next.js frontend]
    Gateway --> API[Django and DRF]
    API <--> OAuth[GitHub, Google, Facebook]
    API --> DB[(PostgreSQL)]
    Admin[Django Admin] --> DB
    Gateway --> Admin
```

The proposed monorepo has frontend/, backend/, openspec/ and root Compose configuration. Compose runs development services and migrations. PostgreSQL serves development, integration tests and production. Keep production hosting portable. Route browser requests through one origin. Django manages social identity, cookie sessions, CSRF, administrator permissions and all database writes. Publish OpenAPI with Swagger UI and ReDoc for development.

Follow the [frontend architecture guide](../frontend/ARCHITECTURE.md) for source ownership, public entry points and verification.

The browser offers English, Ukrainian and Czech through the same language registry. The API keys are en, ua and cs. The document tag for ua is uk. Keep entered values and stored tea types verbatim. Each publication freezes every configured label alongside the ID, hierarchy and color. The two original seed editions remain unchanged.

A version that predates a language may have an immutable WheelTranslation for the exact version and language. The wheel reader merges these additions without replacing any published name. Tastings uses wheels.queries.published_wheels for the timeline and wheels.queries.translation_rows for the scoped detail query. Only labels leave that boundary. The owner and public result use their own field allowlists. The history serializer uses wheels.serializers.AromaChoiceSerializer to emit the same language fields for filters and cards. See [the upgrade procedure](../backend/CZECH.md).

## Relational model

```mermaid
erDiagram
    ACCOUNT ||--o{ TEA : owns
    TEA_TYPE ||--o{ TEA : classifies
    ACCOUNT ||--o{ TASTING : saves
    TEA ||--o{ TASTING : describes
    COMPOSITION ||--o{ WHEEL : supplies
    WHEEL o|--o{ WHEEL_VERSION : issues
    COMPOSITION ||--o{ COMPOSITION_VERSION : freezes
    COMPOSITION_VERSION o|--o{ WHEEL_VERSION : shares
    COMPOSITION o|--o{ PLACEMENT : scopes
    FAMILY o|--o{ PLACEMENT : identifies
    PLACEMENT o|--o{ PLACEMENT : parents
    PLACEMENT ||--o{ FAMILY_MEMBERSHIP : orders
    SENSORY_DESCRIPTOR ||--o{ FAMILY_MEMBERSHIP : describes
    SENSORY_DESCRIPTOR o|--o{ FAMILY_MEMBERSHIP : original
    SENSORY_DESCRIPTOR o|--o{ SENSORY_DESCRIPTOR : canonical
    DESCRIPTOR_DECISION {
        uuid id PK
        uuid batch_id
        jsonb evidence
        jsonb changes
    }
    MEMBERSHIP_ARCHIVE {
        string key UK
        jsonb payload
        string digest
    }
    WHEEL_VERSION ||--o{ TASTING : pins
    TASTING ||--|{ OBSERVATION_GROUP : contains
    OBSERVATION_GROUP ||--|{ PICK : includes
    SENSORY_DESCRIPTOR ||--o{ PICK : identifies
    TASTING ||--o| SHARE_LINK : exposes
```

- **Catalog.** Administrators edit a relational tree with stable IDs. A transaction checks the expected head, validates the edit, writes the complete ordered active tree as an immutable JSONB snapshot and advances the head. Restore an existing identity for the same aroma. Allocate a new identity for a different aroma. Keep historical versions available for drafts that have never contacted the save API.
- **Composition.** `Composition` owns the current immutable `CompositionVersion` for TeaWheel or TeaRoom. Each `Placement` orders a family under a parent placement in one collection. An unassigned draft keeps its members. An internal TeaRoom root holder supports direct choices. Each `FamilyMembership` orders a descriptor in one placement. Each occurrence may specify local captions, color, ring and visibility. Family and descriptor UUIDs remain stable. Only verified historical groups go into `MembershipArchive`. The reference editor advances every TeaRoom consumer together. TeaWheel uses explicit publication. Each write locks the catalog head first. A failed consumer rolls back the complete publication.
- **Named wheel.** A stable wheel ID and slug identify a row independently of name, design or collection. `WheelName` reserves the trimmed, normalized and case-folded name. A `WheelOperation` records the actor, payload fingerprint and resulting publication for safe retries. `Head` serializes writes and stores hidden wheel IDs, section order and one enabled free default. A fresh seed starts on Shino. Production excludes both key `room` and the classic drawing under any name.
- **Publication.** `WheelVersion` pins the issuing wheel, descriptor, tier, renderer revision, sparse display overrides and shared revision. Legacy publications preserve the original inline tree. The reader projects local captions and colors and applies historical translations without changing stored data. The nine initial designs and verified pairings are listed in [the service contract](../backend/PRIVATE_API.md#named-wheel-administration). A new assignment reuses an existing rendering revision and shared tree. Earlier drafts, history and shares retain the exact publication.
- **Version format.** Each version has an ID, publication time, data schema revision, nested root, edition and access class. Edition records a stable key, display name, renderer and artwork version. A node carries its ID, category or leaf kind, localized labels, color and ordered children where applicable. The synthetic root has no display name. An adapter translates older data revisions into the latest renderer. Stored content contains no markup or executable code.
- **Tea.** Enforce matching owners between tea and tasting. Required fields are name and predefined type. Archiving hides a tea from active choices while preserving its historical references.
- **Session.** Each tasting has a unique owner and draft ID pair, one tea, one wheel version and one tracking mode. A group holds a unique set of leaf IDs plus optional temperature (°C), water volume (ml), tea weight (g) and steeping duration (seconds). Tracked sessions have one group per used number from 1 through 20, allowing gaps. Untracked sessions have one unnumbered group. Scope aroma search by stable identity and resolve labels from each version.
- **Sharing.** One optional current token per active tasting grants read-only access to the result. Revoke and trash permanently invalidate it. Restore leaves the tasting private. Reissue creates a fresh link with notes hidden by default.

### Vocabulary identity

SensoryDescriptor owns each selectable UUID, stable key, seed mapping, type,
localized labels and retirement state. Family owns grouping identities.
An approved equivalent points directly at a surviving descriptor. A
membership keeps its original UUID when its target changes under a
review. Existing picks, published IDs and access predicates keep using
that original UUID. New assignments resolve the canonical key. The
append-only DescriptorDecision ledger records the evidence and redirects.
The ledger and archive store frozen identities in JSON so that subsequent
edits to a placement cannot change the original evidence.
See the [review and correction procedure](../backend/DESCRIPTOR_REVIEW.md).

The admin and translation adapters read the same identities through a
read-only projection. A Pick references a descriptor directly. Eligibility,
wording and intensity still come from the pinned publication. See the
[upgrade procedure](../testing/backend/README.md#install-or-upgrade-the-wheel-catalog).

## Draft and save protocol

1. **Start.** Capture the click instant and request the current wheel. Persist the complete response, UTC start time and a new client draft ID together. Use the version returned for this Start request even if publication races with it. Resume automatically on ordinary return. An explicit second Start offers Resume or Discard and start new.
2. **Pick.** Write every edit locally. The Wheel action refreshes offers on open without writing to the draft. It fetches the selected publication by ID and keeps compatible observations by UUID. Persist the complete replacement in one draft edit. A passive list identifies removed choices and their infusions. Undo restores the previous draft until the next edit. A failed or stale read leaves the existing draft intact. The active page can continue offline with its cached wheel. Keep one active draft per browser identity. Use a schema revision for local format migration and a separate write revision to detect stale tabs. Preserve work and report failed storage writes.
3. **Track.** Start disabled. Keep a map of leaf IDs to infusion numbers, current number and separate session and per-infusion measurement fields. Re-enable restores assignments and prompts for every unassigned pick in the matrix. Explicit removal clears that selection. Group tracked chips by number, then sort by the current language.
4. **Authenticate.** A guest starts sign-in by choosing a provider in tasting Details or from the header chooser. Bind the draft immediately on success, even if the form is cancelled. Only display an account draft to its verified owner. Logout hides it and optionally clears ordinary drafts for the departing account. Schema 4 expires ordinary drafts after 30 days since the last local edit. Cleanup preserves unconfirmed saves. Browser storage remains accessible through local browser tools. A fresh offline launch and cross-device draft sync are outside the scope.
5. **Confirm.** Pick an active personal tea or create one inline. Collect optional brewing values, notes and a 1–5 star rating here. Send the original timestamp, pinned version ID, draft ID, tea choice, metadata and visible groups. Exclude hidden values and all infusion numbers when disabled.
6. **Commit.** Derive owner from the session. Validate at least one picked leaf against the server's pinned snapshot, the tea, ranges and mode. Atomically persist the inline tea if needed, session, groups and picks. Replaying a confirmed draft with the same request returns its result. A differing retry is a conflict. After an uncertain response retain the submitted payload for retry. Clear local state only after matching acknowledgment.
7. **Review.** Fetch the saved session, pinned tree and edition independently of current access. Legacy records use Tea Room. A missing version is a recoverable display error. Substituting today's catalog would misrepresent the tasting. Only metadata edits are allowed. The historical wheel supports zoom, highlighting and filters.

## HTTP surface

The product uses same-origin `/api/v2/` resources. The browser follows
typed links and actions in `application/vnd.tea-taster+json` responses.
This is Richardson Level 3 navigation. Django keeps server-side sessions.
Private writes require the session cookie and CSRF proof. A plain
`application/json` representation is also available. The [interface guide](../backend/PRIVATE_API.md)
defines the representations, conditional requests and recovery rules.

| Resource under `/api/v2/` | Access and behavior |
| --- | --- |
| `session/` | GET discovers the guest or member and available controls. DELETE signs out the member with 204. |
| `wheels/current/` and `wheels/{id}/` | GET reads the default with enabled free and premium publications or a pinned publication without choices. Modern catalogs return an empty preview list. |
| `tea-types/`, `teas/` and `teas/{id}/` | Members GET types, pages and individual teas. POST creates a tea. PATCH edits, archives or reactivates it. |
| `tastings/` and `tastings/{id}/` | Owners GET a filtered timeline or active detail. POST creates a result or replays its receipt. PATCH corrects metadata. |
| `tastings/{id}/state/` | Owners GET or PATCH lifecycle state. Moving to trash revokes sharing. |
| `tastings/{id}/sharing/` | Owners GET or PATCH a grant. Issuing a link and granting note consent are separate decisions. |
| `trash/` and `trash/purges/` | Owners GET the bin and POST confirmed occurrence IDs and versions in batches of at most 100. Success returns 204. |
| `public/tastings/{token}/` | Anonymous GET exposes the permitted result and original tree. |

Each PATCH requires `If-Match` from the reviewed target and representation.
It returns 200 with the new state and strong `ETag`. On a conflict, refresh
and request a new decision. Follow page links without changing the owner
or filters. Keep private responses out of caches and logs.

The [development OpenAPI document](../README.md#api-types-and-response-checks)
at `/api/v1/schema/?format=json` covers v2 and the retained
`/api/v1/ready/` probe. Production runs the probe internally and hides
the schema and both development readers. The [gateways](../deployment/README.md#api-version-matrix)
return 404 for retired v1 product requests without redirect or fallback.
The browser has no API selector. Earlier v1 contracts survive only in
historical comparisons and the [protected recovery release](../testing/recovery/RELEASE.md).

Administrators use Django Admin for user, catalog and tea type management and inspection of all private records. Ordinary collection and tasting API operations always use owner scope. Public output excludes owner identity and omits notes unless the owner explicitly includes them for the current link. Display the shared fields before link creation.

## Design assumptions to verify during review

- A guest signing in with an existing account draft chooses which draft to keep. Both are protected by that account until the choice is resolved.
- An aroma needs at least one assignment for a tracked save. Removing its last occurrence removes the pick. Deleting an aroma while tracking is off clears its hidden assignments.
- Taste again is available for active teas. Archived teas remain visible in past results.
- Metadata corrections cover notes, rating and brewing measurements. Tea corrections go through the collection. Updating a tea also changes existing public results.
- A revocable link omits notes until the owner opts in for that grant. The public page omits personal profile data.

## Backend architecture

Django installs one application named `tea`. A feature is a Python package inside this application.
Keep one migration history. Consider a separate Django app only for independent migrations, reuse or a separate lifecycle.

### Layout and ownership

The current layout implements the feature-first design.
Use `tea/models.py` for model discovery and historical imports. Define models in their features.
Use `tea/admin.py` to call the feature registration functions in the original order.
Each package also has an `__init__.py`.

```text
backend/
  manage.py  requirements.txt  Dockerfile  pyproject.toml  AGENTS.md
  config/
    settings.py  urls.py  health.py  views.py  serializers.py  probe.py
    database.py  deployment.py  ingress.py  private_cache.py
    production.py  redaction.py  retention.py  asgi.py  wsgi.py
  tea/
    apps.py  models.py  admin.py  site.py  urls.py
    features/
      accounts/    models.py  adapters.py  serializers.py  views.py  urls.py  tests/
        terms/     adapters.py  models.py  queries.py  serializers.py  services.py  snapshots.py  urls.py  views.py
        data/      queries.py  serializers.py  services.py  urls.py  views.py
      retention/   models.py  services/  tests/
      collection/  models.py  admin.py  serializers.py  views.py  urls.py  tests/
      wheels/      models.py  admin.py  serializers.py  views.py  urls.py  tests/
                   adapters.py  queries.py  services/  seeding/  snapshots.py
      tastings/    models.py  admin.py  views.py  urls.py  fields.py
                   services.py  queries.py  validators.py  exceptions.py  tests/
        serializers/  submission.py  metadata.py  detail.py  history.py
        trash/     serializers.py  views.py  urls.py  services.py  queries.py  tests/
      sharing/     models.py  serializers.py  views.py  urls.py
                   services.py  queries.py  tests/
    common/        admin.py  serializers.py  pagination.py  permissions.py  tests/
    tests/         fixtures.py  test_private_api.py  test_admin.py
                   test_registration.py  test_routes.py
    management/commands/seed_wheel.py, wheel_translations.py, wheel_czech.py (legacy command name)
                        audit_memberships.py, review_descriptors.py
    migrations/
    seed/
  templates/admin/
```

| Feature | Models | Responsibilities |
| --- | --- | --- |
| Accounts | Identity | OAuth, identity verification, session and logout |
| Accounts / terms | TermsReceipt, TermsNoticeDismissal | Registration, notice versions, dismissal, acceptance and receipts |
| Accounts / data | None | Private details, export snapshot and confirmed erasure |
| Retention | RecoveryPosition, RemovalEvent | Fixed lifetimes, removal journal and replay |
| Collection | Tea, TeaType | Owner access, edits and archiving |
| Wheels / vocabulary | SensoryDescriptor, Family, DescriptorDecision, CatalogNode (read projection), Aroma (admin proxy) | Stable identities, review and editor compatibility |
| Wheels / collections | Composition, CompositionVersion, Placement, FamilyMembership, MembershipArchive, FamilyAroma (proxy), WheelFamily (legacy adapter) | Ordered membership, reusable families, local labels and frozen source material |
| Wheels / editions | Wheel, WheelName, WheelOperation, Head, WheelVersion, WheelTranslation | Named assignments, availability, publication, seed data and pinned versions |
| Tastings | Tasting, ObservationGroup, Pick, PurgedReceipt | Submission, replay, history and corrections |
| Tastings / trash | None | Move, restore and bounded purge |
| Sharing | ShareLink | Consent, grant revisions, revocation and public reads |

### Responsibilities and dependencies

- Define paths in `urls.py`. Put access checks, OpenAPI annotations and HTTP responses in `views.py`.
- Parse fields in `serializers.py`. Define explicit output fields there. Use `fields.py` for custom fields.
- Use `validators.py` for business rules. Use `permissions.py` for access policies.
- Put workflows, locks and atomic writes in `services.py`. Pass explicit inputs. Return domain results.
- Put complex reads and related data loading in `queries.py`. Define entities, constraints and reusable querysets in `models.py`.
- Use `adapters.py` for providers and `admin.py` for administration. Add `types.py` or `exceptions.py` only for local domain types or errors.
- Use DRF generic views and the ORM for simple operations. Avoid empty layers, general utility modules and compulsory repository wrappers.
- Split a large module by responsibility. Use [tasting serializers](../backend/tea/features/tastings/serializers/) as the example. Keep the public imports stable.
- Keep feature tests in the feature. Put shared fixtures and integration tests in `tea/tests/`. Require two consumers before moving technical code to `common/`.

An arrow points to a dependency. Each arrow permits only the interfaces that the caller needs.

```text
accounts.data --> accounts --> accounts.terms
accounts.password --> accounts
accounts.data --> collection, tastings, sharing, accounts.terms, retention
tastings.trash --> retention
sharing --> retention
tastings.trash --> sharing --> tastings --> collection
tastings.trash --> tastings --> wheels
views --> serializers --> validators
views --> services --> queries --> models
```

Use direct imports of public operations, models, queries or representations. Never import another feature's views.
Keep common code independent of features. Keep HTTP objects outside services and queries. Keep API code outside models.
Treat trash as a separate node. The tasting core cannot depend on trash or sharing.

### Discovery and external callers

Keep project settings, readiness, middleware and deployment in `config/`. Keep the loopback probe separate from the readiness check.
Route project URLs through `tea.urls` to feature URL modules. Preserve route names, slash redirects and OAuth callbacks.
Keep `tea.site.TeaAdminConfig` and `tea.site.TeaAdmin`. Register feature administrators once through `tea.admin`.
Import feature models explicitly in `tea.models`. Use lazy relations when necessary.
Keep `tea.models.share_token` importable for [migration 0007](../backend/tea/migrations/0007_sharelink.py).
Keep the command and frozen seed files at their original paths. Resolve seed paths from the application package.
Update the configured social adapter with its implementation. Check the [browser fixture](../testing/mock_wsgi.py)
and [deployment fixture](../testing/deployment/application.py) with each move of a provider, payload or publication helper.

### Review a change

1. **Tea edit.** Follow the URL to the owner-scoped generic view. Check writable fields with the serializer. Check that the corrected tea appears in history and shared results.
2. **History.** Check the filter serializer, then the owner query. Exclude trash. Resolve choices and colors from the owner's pinned versions. Apply local dates and filters. Check ordering, page size, query count and the private response.
3. **Save.** Start one transaction. Lock the owner. Fingerprint the original request with sorted, compact JSON. Parse the draft ID. Check for an existing result or a purged receipt before full validation. Return the original receipt with 200 for a match. Return 409 for different content. Check each new draft against its pinned wheel. A new premium submission requires an issued premium publication, the member grant and an affirmative premium release decision. Lock the active tea or create the inline tea. Save the tasting, groups and picks together. Return the receipt with 201. Check concurrent retries and rollback. Preserve immutable observations during corrections.
4. **Trash.** Lock the owner's tasting. Call sharing to revoke the grant inside the same transaction. Keep a restored tasting private. On purge lock the owner first. Check each matched trash occurrence under row lock and store its minimal receipt in the same transaction. Check competing writes, grant revisions, note consent and the public field list.

The [verification requirements](specs/backend-architecture-verification/spec.md) apply to all backend changes.
Both verification modes require zero findings. Keep the legacy list empty.

Check CSRF, caching, signed cursors and administrator access manually where automation lacks evidence.
Follow the [backend instructions](../backend/AGENTS.md) and [verification procedure](../testing/backend/README.md).

### Backend design review

These are the permitted **direct** dependencies between features in production.
The diagram above summarizes the workflows. An edge grants access only to the listed interfaces.

| Caller | Direct dependencies |
| --- | --- |
| Accounts/password | Account session method and purpose-bound password proof |
| Wheels, collection, accounts/terms, retention | No other feature |
| Accounts | First password review query, registration adapters and notice snapshots |
| Accounts/data | Account identity, session expiry, provider, proof and confirmation operations. Terms receipt query and representation. Tea, tasting, observation group, pick, purge receipt and grant models. Save owner lock. Retention erasure event and recovery error. |
| Tastings | Collection tea model and serializer, wheel version model, snapshot readers and wheel serializer |
| Sharing | Tasting model, active scope, result loading, lock and observation output. Public serializers alone also use the tea and wheel version models. Retention records grant revocation and ensures delivery. |
| Tastings/trash | Tasting model, active scope, lock, owner lock, receipt writer and summary, sharing's locked revocation operation, retention cutoff and tasting removal events |

Keep Django discovery, admin and command paths stable. Review string references
and lazy relations alongside direct imports. Follow the [verification procedure](../testing/backend/README.md#design-review).

1. Single responsibility — which independent decisions can change here?
2. Open/closed — can one owner extend a supported policy without modifying unrelated flows?
3. Substitution — do alternatives preserve success, failure and side effects?
4. Interface segregation — are fields and operations limited to consumer needs?
5. Dependency inversion — can business logic run without the HTTP adapter?
6. DRY — is the same decision implemented in multiple places?
7. KISS — can a caller lose an indirection or unnecessary database read safely?
