# Czech implementation and release checks

The approved [B revision 1](design.md#1-keep-the-approved-picker-compact) opens a right-aligned native-name menu under the globe. Each 44 px row identifies its language. A check and aria-current mark the current row. Dismissal returns focus.

| Key | Menu | HTML | Formatting |
| --- | --- | --- | --- |
| en | English | en | en-GB |
| ua | Українська | uk | uk-UA |
| cs | Čeština | cs | cs-CZ |

## Language parity · 26 December 2026

The owner requested one path for English, Ukrainian and Czech. New seed and admin publications now freeze all names in the same tree. A version that predates a language can carry one reviewed addition for that missing language. The original tree remains immutable. Extension work consists of registering the locale on both sides, adding the editable catalog field and migration, supplying reviewed translations and regenerating the API contract. The original v1 fields stay required so older clients and bilingual drafts remain readable.

### Design review

| Decision | Owner and evidence |
| --- | --- |
| Responsibility | Wheels owns publication and historical projection. Tastings selects versions and sharing controls disclosure. The browser test for publication checks a rename and retirement across these boundaries. |
| Extension | The registry in `wheels/types.py` drives publication, admin, review and API choices. A test restores each of the three languages in turn. A disposable fourth label, Zitrone, also passed snapshot construction, projection, card and filter serialization, client lookup and offline recovery without changing feature code. This was an in-memory exercise with a sample field, without a fourth database column or a shipped locale. |
| Substitution | A full tree and an older tree with matching reviewed labels give equal responses. The populated rollback also exercised the original reader on candidate writes. |
| Interfaces | History reads only published names. Boundary tests reject dependencies on review or import services. The public allowlist keeps the wheel limited to revision and root with and without consent. |
| Independence | Admin and `wheel_translations` use the same domain checks outside HTTP. Publication tests cover concurrent edits and an import racing a changed head. The older command remains an alias. |
| One source | Source identity covers the exact tree, version ID, publication and revision. Card names come from that version. A filter uses the newest applicable saved name for its ID. The expanded browser test preserves the selection and both intensities through all three languages. |
| Simplicity | New publications need zero supplemental rows. Historical names load with their versions, preserving query counts and avoiding per-pick lookups. |

The frontend registry owns the codes, resources and formatting. For readability the retry notice names the affected wheel. For predictability the browser checks every original name and the ordered tree before accepting an addition. Validation and missing-language detection stay together in the wheel model. Draft recovery owns the bounded public cache and leaves sharing independent. The existing picker, Alert and Button cover the UI without new controls or tokens. The TypeScript review checked the derived language union, resource completeness, the v1 minimum, narrowing of unknown data and effect cleanup on draft or owner changes. No locale casts or suppression were needed in these paths.

### Verification

- Both backend modes passed 102 harness tests, 145 Django tests, 181 HTTP requests and 23 operations across 11 migrations. The populated upgrade from 0009 imported two versions and 170 rows, then wrote zero on repeat. Upgrading an existing 0010 database to 0011 preserved the entire review export byte for byte. A rollback to 0007 initially exposed a mismatch when an editable label column disappeared. Recovery now restores only missing values from the exact published head. The regression test checks a 170-row dry run and import, zero changes on repeat and rejection of a conflicting rename. The full local deployment rehearsal then passed fresh setup, rollback, repeated setup, role separation, interrupted import, backup restore, rotation and HTTPS checks.
- All 103 gateway journeys passed. Versions 1 and 2 used existing reviewed additions (146 and 170 names). New publications 3, 4 and 5 stored 170, 169 and 170 names directly. The historical card, selected filter, private review and public link retained Lemon, Лимон and Citron after retirement. The public view made no private request. The same browser test passed again starting on a full publication, creating versions 6 through 8.
- I repeated the two-infusion Czech walkthrough against version 5 at 1440 × 900 and 390 × 844 with Chromium touch emulation on the phone. Each run saved once and checked the selected names, filter, both profile views, private result, note consent and revocation. In five states at both sizes the accessible tree contained all 142 choices and 26 displayed headings.
- Live Storybook covered 14 stories at 1440, 390 and 320 px, including Czech Phone, Czech History, Czech Sensory Filter, Czech Review, Czech Public, Czech Ceremony, Czech Assignment and [Czech Offline](evidence/ceremony/320-recovery.png). No horizontal overflow or unresolved placeholders appeared. The [review sheet](evidence/czech-review.md) matches all 244 interface examples and both ordered editions.
- The shared checkout's architecture check flagged inline callbacks in an unrelated, untracked LaunchPrototype story. Verification used a temporary copy excluding only that story and its private folder. The 542 remaining frontend files matched the workspace. Architecture, format, lint, type checks, 216 unit tests, 301 Storybook checks, 19 boards, production build and continuity passed. A full repeat of `npm run verify:frontend` passed. The first board 18 capture differed by 917 pixels in a six-pixel strip at the left of the panel. I inspected the images and reran all boards with unchanged references.

### API evidence

The development gateway returned an unchanged generated pair. The 31 response cases, 24 JSON validators, 10 transport checks and 37 focused client tests passed. Strict runs on fresh databases each exercised 41 requests. Current per-operation evidence is generated locally in `frontend/test-results/api-contract.json`. The first two runs used revision `e1c6671d3b4fdc8233c21e0c62e1c964d6c56d31` and working sources `e5dd0e776fd3a3ef77b9b43f35e892910827b960b819019a30a177537896dda0` and `45d4af4aa385323a53bb81327005545f7abc483a481a8019eaa719d5500120f2`. After the restore fix the strict suite passed with source `6a6737efbbf1009ad145dbf801d131089cc65b134d44f1bd4ebc7d1d53c2a4fe`. The final run fingerprints the completed record and task list as well.

| SHA-256 | Value |
| --- | --- |
| Generated input | `f3d28921f5658c919b5611b87e062af650e64f2bbb2528ee42b8a2ae7b1fd94d` |
| schema.ts | `4c938de0adb784569a037364a0bdf1ccc0fe7cc191d805ee5efc6d4085fb4200` |
| validators.mjs | `d4445d476b82e7b4e2dde835f64cabc27712b49ccd270b60ff6c75218c653e82` |

Under `/api/v1/`, GET `wheels/current/`, `wheels/{id}/`, `tastings/` and GET/PATCH `tastings/{id}/` returned 200 with matching names. POST `tastings/` returned 201 then 200 for identical input. GET `public/tastings/{token}/` returned 200 with the exact consent-dependent fields. Tree guards supplement the JSON root schema. Totals were 32 validated bodies, five empty responses and the [four known 409 exceptions](../../../../frontend/verification/README.md#api-completion-gate). Save conflict is undocumented and the three sharing conflicts return JSON despite bodyless descriptions. The existing session compatibility rule and independent purge-error check remain in place.

The following sections retain the initial implementation evidence. The publication and upgrade details above supersede the earlier storage design. Deployment requires separate approval and target-specific [catalog checks](../../../../backend/CZECH.md).

## Publication examples

The following are extracts from synthetic responses. All three publications have format revision 2. A schema 4 draft started on ID 7 has the original root without cs and keeps its own publication timestamp. A lookup of wheels/7/ must match all of it before displaying the additional names.

| Publication ID | Format revision | Path or role | UUID | en / ua | cs |
| --- | --- | --- | --- | --- | --- |
| 7 | 2 | Fruits / Sour | 6378393b-aaa4-42a8-93c0-020c49f57962 | Lemon / Лимон | Citron |
| 8 | 2 | Fruits / Sour | 6378393b-aaa4-42a8-93c0-020c49f57962 | Lemon peel / Лимонна цедра | Citronová kůra |
| 8 | 2 | Custom category | 6378393b-aaa4-42a8-93c0-020c49f57963 | Herbs / Трави | Byliny |
| 8 | 2 | Herbs / custom leaf | 6378393b-aaa4-42a8-93c0-020c49f57964 | Thyme / Чебрець | Tymián |
| 9 | 2 | Retired Herbs and Lemon peel | Same catalog IDs | Absent from root | Kept for restoration |

History cards from 7 and 8 retain their own names and inherited color. When both picks belong to the same active owner, the filter uses Citronová kůra. A public response includes only revision and enriched root for the wheel.

## Owners

Wheels owns migrations 0010 and 0011, atomic publication, source export and mapping checks. The catalog editor reviews custom and changed entries with the Czech tea reviewer. Tastings loads pinned choices. Sharing controls consent and the public allowlist. The frontend integrator checks picker, stories, recovery and browser behavior. The release operator checks coverage and review evidence for the actual versions on each target and obtains separate approval before deploying the client.

## Czech wording and release status

[Read the complete review sheet](evidence/czech-review.md) with populated examples, the SHA-256 resource revisions and both ordered trees. [Terminology decisions](terminology.md) cover the sensory distinctions. The implementation review compared every key to its role, English and Ukrainian sources and surrounding text. The catalog owner confirmed nutmeg and requested a shared berry term. The two Lime choices occur separately and together in the same cup. Limetka is a fruit impression. Vápno belongs to the earthy family. A drying sensation is Svíravý, a bitter taste is Hořký, and the written record is Poznámky.

**Task 5.7** — The owner accepted the [documented AI review by Codex](evidence/ceremony-walkthrough.md) on 26 December 2026. It covers the 244 interface strings and both standard editions on a local gateway. The recorded corrections include 19 revised Czech messages, two new context-specific keys and accessible rating and profile text. There was no independent human review. Keep the candidate private until the operator verifies the target mappings, including custom history, and obtains separate approval. Follow the [catalog procedure](../../../../backend/CZECH.md) and [production runbook](../../../../deployment/README.md).

## Initial backend verification and design review

The local checkout was main at d2b461e with working tree changes. All database exercises used disposable projects. There is one Django app. Model discovery and admin registration retain existing owners. No baseline exception or legacy allowance was added.

| Design question | Caller, boundary and evidence |
| --- | --- |
| Single responsibility | The wheel GET and result serializers read WheelVersion.display_root. The wheels service alone commits mappings. The wheel read tests compare each original root after projection and ensure the nameless root stays nameless. |
| Configurable behavior | The seed command and review exporter read the same Czech seed file. CzechTests checks every original and expanded node against the frozen source signatures and rejects a reordered tree. |
| Substitution | A bilingual publication remains readable before import. The populated upgrade loads the same sessions, cursor, results, grants and draft before and after enrichment. Original code reads the candidate writes on a cloned database. |
| Consumer interfaces | The owner history query batches versions before paging. Saved details use the caller's scope. PublicWheelSerializer exposes revision and root only. PublicResponseTests checks the anonymous projection in three queries, alongside signed-in, consent and revocation tests. |
| Independence | Django admin and wheel_czech call the same feature services without passing HTTP requests to publication or import. PublicationTests exercises the row lock with two database connections. The waiting importer rejects a changed head. |
| One source for shared decisions | Version identity binds publication ID, format revision, time and original tree. The import validator compares ordered source entries. A failed bulk write rolls back both rows and approvals. An admin move invalidates the old review. |
| Simplicity | One immutable mapping per publication covers categories and all leaves. No per-pick translation table or extra public lookup is needed. The timeline returns separate UUIDs for equal Czech labels. Query counts agree for one result and a full page of twenty across versions. |

The migration adds nullable current names and an immutable version mapping. The [compatibility harness](../../../../testing/backend/compatibility.md) checks the declared additive schema, HTTP, command and model changes against the original reference. It still rejects unrelated status, permission, field, route and historical label drift. Save, retry, correction, grant and error paths retain the original protocol. The new importer requires approved nonblank entries and checks the current visible source against the head. Original-only installations with missing names wait for review before adding print branches.

### Rehearsal results

On a populated upgrade from 0009, dry-run and import each reported two versions and 170 current rows. The next import reported zero and zero. The first version had 146/146 and the second 170/170. The original database and response comparisons passed, including original IDs, head, published times and roots. The rollback clone retained sessions, public links and saved content.

| Disposable gateway ID | Format revision | Complete names | Lemon reading |
| --- | --- | --- | --- |
| 1 | 1 | 146/146 | Citron |
| 2 | 2 | 170/170 | Citron |
| 3 | 2 | 170/170 | Citronová kůra |
| 4 | 2 | 169/169 | Retired |
| 5 | 2 | 170/170 | Citron |

The current catalog had 170/170. Removing one entry from version 1 made the import fail. A valid dry-run and retry each reported zero writes. Equality checks covered the head, every catalog field, approvals and each complete version before and after. On the mock OAuth gateway, a draft started before the rename saved with its original wheel, both strengths and temperatures. The owner and visitor saw Citron. Taste again used the new wheel without the retired leaf. The local deployment fixture also exercises migration recovery, repeated setup, role separation, interrupted import, backup, restore, rollback, rotation and HTTPS checks.

## Frontend review

The source locations below use the reorganized frontend paths present in the checkout. The shell owns the picker adapter and browser preference. Shared i18n and wheel models provide language, calendar, plural, sort and label decisions. Design system owns LanguagePicker, typography, announcements and the phone summary layout. Tasting owns assignment, draft recovery and public label caching. History owns filters and dated cards. Review and sharing consume the same saved profile, with sharing restricted to the public result.

| Decision | Implementation and verification |
| --- | --- |
| Readability | The registry in shared/i18n/format.ts names the persisted key, visible name, HTML language and formatting locale. The Czech examples test whole accessible names with a number, rating and intensity. |
| Predictability | The controlled picker emits one selection. Its caller changes the locale. The modal returns focus. Switching during a rejected save keeps the entered tea and sends one request. The 3D journey preserves traced ID, angle, zoom and intensity. |
| Cohesion | The hook in features/tasting/hooks/useWheelLabels.ts owns retry, reconnect and stale response cleanup. The service verifies the ordered public source and keeps at most four publications. A denied cache write still permits an in-memory result. |
| Coupling | The shared picker never writes storage. The Storybook provider uses an isolated instance. The draft lookup stays out of saved and public flows. Legacy recovery keeps the draft bytes, edit time and locked submission unchanged. |
| TypeScript | The option tuple derives the language union. Resource shape is checked against English and runtime tests compare placeholders recursively. Optional Czech fields cover bilingual inputs. Validation rejects partial trees. Fixture key casts are bounded by seed parity. No new type suppression is required. |

The two-infusion case uses the live production workspace, saved projection and public result. Its sample text is intentionally constant as the visitor changes language. Offline recovery now puts the message and retry action above the phone wheel so automatic scrolling to the current infusion cannot hide them. The 320 px gateway test verifies visibility, a successful reconnect and reuse with the pinned endpoint unavailable.

### Task 5.7 corrections

Shared i18n owns the distinction between all sensory impressions and traceable aromas. The design system supplies the accessible name of an empty Rating and the word break in ProfilePanel. The tasting grid and history filter consume the new mixed-selection keys. No catalog, query parameter, ID, persistence or submission contract changed.

| Check | Decision |
| --- | --- |
| Readability | Vjem identifies a mixed selection. Vůně identifies a traceable aroma. Complete Czech prompts include the relevant action. |
| Predictability | The empty rating has the same accessible name and live announcement. The supplied names also stand alone in English and Ukrainian. |
| Cohesion | The filter and assignment grid share the mixed selection terminology. Profile-specific guidance stays with the aroma table. |
| Coupling | The history form keeps the existing aroma parameter. The typed criteria map chooses the localized name without translating data or branching on Czech. |
| TypeScript | Existing component props and query types suffice. The typed fixtures exercise both inner and outer choices. No casts or suppression were added for these corrections. |

I checked the following exact stories with `npm run storybook` at 1440 × 900, 390 × 844 and 320 × 568. The [walkthrough](evidence/ceremony-walkthrough.md) includes additional states and screenshots.

- `molecules-language-picker--czech-phone`, `molecules--rating` and `organisms-historyfilters--czech-sensory-filter`
- `pages-history--czech-guest`, `pages-history--czech-history` and `pages-history--czech-empty`
- `pages-live-tasting--czech-ceremony`, `pages-live-tasting--czech-assignment`, `pages-live-tasting--czech-offline`, `pages-live-tasting--pending` and `pages-live-tasting--pending-profile`
- `pages-review--czech-review`, `pages-review--czech-public` and `pages-review--public-unavailable`

I cleared and restored the rating and inspected the mixed history filter in all three languages. The empty ratings read Unrated, Без оцінки and Bez hodnocení. The filled state kept its score in all three. The new mixed-filter resources preserve the English and Ukrainian control labels. The 19 existing board references passed unchanged during this review.

The first integrated rerun timed out opening the language menu while the owner view was loading. The publication journey now asserts the original Lemon selection in the owner view before switching to Czech, as it already does for the visitor. The stronger check passed three consecutive isolated runs and the full gateway rerun. The browser test edit passed Prettier and ESLint.

### Storybook and visual review before task 5.7

Run Storybook from frontend. The permanent IDs include the following.

- `molecules-language-picker--native-names` and `molecules-language-picker--czech-phone` show the controlled menu.
- `pages-history--desktop`, `pages-history--czech-guest`, `pages-history--czech-history` and `pages-history--czech-empty` cover entry and browsing. The mixed timeline has 20 cards then four, both names on each page and one filter identity.
- `pages-live-tasting--czech-ceremony`, `pages-live-tasting--czech-assignment`, `pages-live-tasting--czech-offline` and `pages-live-tasting--wheel-typography` cover two infusions, the matrix, fallback and all 142 choices.
- `pages-review--czech-review`, `pages-review--czech-public`, `pages-review--public-loading` and `pages-review--public-unavailable` cover owner and visitor states. `pages-privacy--active` and `pages-privacy--notes-visible` exercise consent.
- `organisms-ink-landscapes--closing-wash` covers the ten scenes and scroll overflow. The last group is explicitly centered to avoid Chromium rounding a partially clipped edge. Dialog contrast is checked after the entrance fade.

The live comparison covered English, Ukrainian and Czech at 1440 × 900, 390 × 844 and 320 × 568. The focused menu item, check mark, language tags, 44 px targets and row bounds agreed with B at each size. Escape, arrows, Enter, Space and touch all retained focus or returned it to the globe as appropriate. The production header sits above real history cards. Reviewed [header crops and reference hashes](evidence/headers.md) account for the 270 changed pixels per visible globe. No wheel geometry, palette or unrelated board was changed.

| Desktop | Phone | Narrow phone |
| --- | --- | --- |
| [B revision 1](evidence/B-r1-1440.png) | [B revision 1](evidence/B-r1-390.png) | Stress case |
| [Permanent picker](evidence/permanent-cs-1440.png) | [Permanent picker](evidence/permanent-cs-390.png) | [Permanent picker](evidence/permanent-cs-320.png) |
| [3D profile](evidence/profile-1440.png) | [Ceremony](evidence/ceremony-390.png) | [Assignment](evidence/assignment-320.png) and [offline recovery](evidence/offline-320.png) |

After cleanup 32 permanent examples were opened in Czech at each of the three sizes. The separately pinned Ukrainian sign-in story retained HTML uk at all three sizes. The live and rebuilt indexes exclude the Czech prototype and retain six Aroma Atlas examples. Offline font checks cover Lora 500, Source Sans 3 at 400, 450, 525 and 700, the wheel SVG, fallbacks and the profile rendering checks.

## Initial integrated checks

| Local check | Result after cleanup |
| --- | --- |
| `npm run verify:frontend` including `npm run verify:design` | Passed architecture (29), formatting, lint, type checking, 168 unit tests, 301 static catalog checks, 19 boards, Next build and continuity. The index contains 242 stories. |
| `npm run verify:journeys` | All 103 passed with mock OAuth and a disposable administrator. No skips. The isolated gateway, database and local images were removed. |
| `python3 testing/backend/verify.py` and `python3 testing/backend/verify.py --strict` | Both passed with 101 harness and 142 Django tests, zero skips, 181 HTTP requests, 112 routes, 23 schema operations and 10 migrations. The latest inventory tracked 396 original and 79 additional scenarios, up from 73 additional scenarios at initial implementation. The scenario count alone does not demonstrate behavior. |
| `python3 testing/backend/upgrade.py` | Populated upgrade, repeat import, original-data checks and rollback clone passed. |
| `python3 -B testing/deployment/rehearse.py` | Passed private candidate, catalog edits, recovery, repeat setup, role separation, interrupted import, restore, rollback, rotation, HTTPS and staff checks. |
| `openspec validate add-czech-language --strict` | Passed. The owner accepted the documented AI walkthrough for task 5.7. |

The initial comparison flagged 16 header changes. The review retained the original hashes and recorded the exact crops before changing those 16 identities. The assignment contrast check now waits for the open state. The live preview and headless runs verified the short-screen retry, including blocked requests. Real OAuth providers, customer databases, outside reviewers and public deployment were not used.
