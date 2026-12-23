# Tea Taster architecture

Proposed system for the [implementation roadmap](roadmap.md). The change specs define acceptance criteria. This document ties together decisions that affect more than one change.

## What survives a change

| Information | Authority | What the viewer sees later |
| --- | --- | --- |
| Wheel hierarchy, sibling order, colors, availability and bilingual labels | Immutable wheel version chosen at Start | Everything offered at that time, including unselected and subsequently retired aromas |
| Wheel markup and interaction | Current frontend renderer | The latest visualization of the pinned tree |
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

Use the current English and Ukrainian interface resources. Import both aroma translations from i18n/locales/en.json and ua.json. Every named wheel node requires both. The localization commitment covers the existing interface and aroma catalog. It does not impose a bilingual requirement on tea types, new validation messages or every public page.

## Relational model

```mermaid
erDiagram
    ACCOUNT ||--o{ TEA : owns
    TEA_TYPE ||--o{ TEA : classifies
    ACCOUNT ||--o{ TASTING : saves
    TEA ||--o{ TASTING : describes
    WHEEL_VERSION ||--o{ TASTING : pins
    TASTING ||--|{ OBSERVATION_GROUP : contains
    OBSERVATION_GROUP ||--|{ PICK : includes
    CATALOG_NODE ||--o{ PICK : identifies
    TASTING ||--o| SHARE_LINK : exposes
```

- **Catalog.** Administrators edit a relational tree with stable IDs. A transaction checks the expected head, validates the edit, writes the complete ordered active tree as an immutable JSONB snapshot and advances the head. Restore an existing identity for the same aroma. Allocate a new identity for a different aroma. Keep historical versions available for drafts that have never contacted the save API.
- **Version format.** Each version has an ID, publication time, data schema revision and nested root. A node carries its ID, category or leaf kind, both labels, color and ordered children where applicable. The synthetic root has no display name. An adapter translates older data revisions into the latest renderer. Stored content contains no markup or executable code.
- **Tea.** Enforce matching owners between tea and tasting. Required fields are name and predefined type. Archiving hides a tea from active choices while preserving its historical references.
- **Session.** Each tasting has a unique owner and draft ID pair, one tea, one wheel version and one tracking mode. A group holds a unique set of leaf IDs plus optional temperature (°C), water volume (ml), tea weight (g) and steeping duration (seconds). Tracked sessions have one group per used number from 1 through 20, allowing gaps. Untracked sessions have one unnumbered group. Scope aroma search by stable identity and resolve labels from each version.
- **Sharing.** One optional current token per active tasting grants read-only access to the result. Revoke and trash permanently invalidate it. Restore leaves the tasting private. Reissue creates a fresh link with notes hidden by default.

## Draft and save protocol

1. **Start.** Capture the click instant and request the current wheel. Persist the complete response, UTC start time and a new client draft ID together. Use the version returned for this Start request even if publication races with it. Resume automatically on ordinary return. An explicit second Start offers Resume or Discard and start new.
2. **Pick.** Write every edit locally. The active page can continue offline with its cached wheel. Keep one active draft per browser identity. Use a schema revision for local format migration and a separate write revision to detect stale tabs. Preserve work and report failed storage writes.
3. **Track.** Start disabled. Keep a map of leaf IDs to infusion numbers, current number and separate session and per-infusion measurement fields. Re-enable restores assignments and prompts for every unassigned pick in the matrix. Explicit removal clears that selection. Group tracked chips by number, then sort by the current language.
4. **Authenticate.** A guest starts sign-in by choosing a provider in tasting Details or from the header chooser. Bind the draft immediately on success, even if the form is cancelled. Only display an account draft to its verified owner. Logout hides it and optionally clears ordinary drafts for the departing account. Schema 4 expires ordinary drafts after 30 days since the last local edit. Cleanup preserves unconfirmed saves. Browser storage remains accessible through local browser tools. A fresh offline launch and cross-device draft sync are outside the scope.
5. **Confirm.** Pick an active personal tea or create one inline. Collect optional brewing values, notes and a 1–5 star rating here. Send the original timestamp, pinned version ID, draft ID, tea choice, metadata and visible groups. Exclude hidden values and all infusion numbers when disabled.
6. **Commit.** Derive owner from the session. Validate at least one picked leaf against the server's pinned snapshot, the tea, ranges and mode. Atomically persist the inline tea if needed, session, groups and picks. Replaying a confirmed draft with the same request returns its result. A differing retry is a conflict. After an uncertain response retain the submitted payload for retry. Clear local state only after matching acknowledgment.
7. **Review.** Fetch the saved session and its pinned tree. A missing version is a recoverable display error. Substituting today's catalog would misrepresent the tasting. Only metadata edits are allowed. The historical wheel supports zoom, highlighting and filters.

## Proposed HTTP surface

Paths below share /api/v1/. Generate documentation from the backend contract as each operation lands.

| Route | Access and behavior |
| --- | --- |
| GET session/, POST logout/ | Resolve current identity and end an authenticated session |
| GET wheels/current/, GET wheels/{id}/ | Read current or historical published tree |
| GET tea-types/, GET or POST teas/, GET or PATCH teas/{id}/ | Registered user reads types and manages personal teas, including archiving |
| GET or POST tastings/ | Owner timeline with filters or explicit idempotent save |
| GET or PATCH tastings/{id}/ | Owner detail or allowed metadata edits |
| POST tastings/{id}/trash/, POST tastings/{id}/restore/ | Owner lifecycle transitions |
| GET trash/, POST trash/empty/ | Review and permanently remove confirmed trashed sessions |
| GET, POST, PATCH, DELETE tastings/{id}/share/ | Owner inspects, issues, changes note consent or revokes the grant |
| GET public/tastings/{token}/ | Public allowlisted result with the original tree |

Administrators use Django Admin for user, catalog and tea type management and inspection of all private records. Ordinary collection and tasting API operations always use owner scope. Public output excludes owner identity and omits notes unless the owner explicitly includes them for the current link. Display the shared fields before link creation.

## Design assumptions to verify during review

- A guest signing in with an existing account draft chooses which draft to keep. Both are protected by that account until the choice is resolved.
- An aroma needs at least one assignment for a tracked save. Removing its last occurrence removes the pick. Deleting an aroma while tracking is off clears its hidden assignments.
- Taste again is available for active teas. Archived teas remain visible in past results.
- Metadata corrections cover notes, rating and brewing measurements. Tea corrections go through the collection. Updating a tea also changes existing public results.
- A revocable link omits notes until the owner opts in for that grant. The public page omits personal profile data.
