# Integrated wheel verification

## Dependency order

The integration checkout started at `e08f7720d8d1c0e8c05e08b02a5944ef6ab7a602` with local work in progress. To check the five deltas without archiving, I applied each requirement block by its exact heading to a temporary copy of the preceding specifications. All five changes passed strict validation against their respective inputs. Every modified heading existed exactly once. All seven resulting capability files passed strict validation. Validating the final delta against the original baseline alone still reports missing predecessor requirements. Keep this order for a future archive.

1. [Shared compositions](../2027-01-01-deduplicate-wheel-compositions/backend-evidence.md) introduces one shared tree per composition revision. TeaWheel contains 136 aromas. TeaRoom has 120 aromas plus 22 reference choices. Historical inline publications remain readable. The recovery record includes the migration, runtime and backup roles and comparison hashes.
2. [Frontend consolidation](../2027-01-01-consolidate-wheel-frontend-architecture/frontend-evidence.md) records the renderer moves, ownership and lazy boundaries. Start at the [design registry](../../../../frontend/src/design-system/wheels/README.md).
3. [Illustrated editions](../2027-01-01-unify-wheel-editions/frontend-evidence.md) promotes Ink currents, Ripple pools and Mountain fan. The [compatibility table](../../../../backend/PRIVATE_API.md#named-wheel-administration) lists all 13 design, collection, wire revision, artwork and tier combinations. The nine stock names have eight TeaWheel assignments and Tea Room on TeaRoom. Reusing the reference collection with eligible drawings preserves the production exclusion for the classic drawing.
4. [Design library](../2027-01-01-organize-wheel-design-catalog/story-evidence.md) preserves 21 alphabetized rows, 47 view pairs, 44 byte-verified prints and the original links. This catalog is independent of the number and order of wheel names in the database.
5. [Named wheels](backend-evidence.md) adds reusable pairings, stable identities and operation receipts. The [Storybook comparisons](story-evidence.md) cover the approved creation form and editing table. The [picker review](frontend-evidence.md) covers publication identity.

## Website administration

Use **Profile → Administration** or `/admin/tea/wheel/availability/` as an active staff superuser. Select a name to edit its design and collection, or use **New wheel** to create a hidden wheel from the selected pairing. Enable and order a confirmed wheel in the availability section. A cross-tier change appends it to the new section. Assign a different free default before changing the current default to premium. On a conflict, cancel the affected edit to read the current row. On an uncertain save, use **Check save** to retry the same operation.

The shell owns the protected document, Vite mount and transport. Django authorizes and serializes writes. The shared header provides site navigation. Account owns session effects and the tasting feature owns draft cleanup.

- **Readability.** The list, selectors, fields and sample share the design system and semantic tokens. A label identifies the wheel that each control edits. The regular site and the protected page share one navigation presentation.
- **Predictability.** A separate creation draft and per-ID edits retain original publication and composition versions. Explicit saves carry an operation ID and require confirmation. Session changes remove the protected workspace, abort reads and writes and invalidate late confirmations.
- **Cohesion.** Localized controls, preview and state belong to NamedWheels. Each new folder respects the seven-direct-source-file budget. The availability adapter retains default, visibility and ordering operations.
- **Coupling.** The Vite page uses ordinary links and an injected session. The Next adapter keeps the router. No production module imports the Storybook library. No new tokens or visual reference replacements were needed.
- **TypeScript.** Readonly assignments and discriminated request results separate intent from confirmation. Unknown embedded data is checked for compatible metadata, unique IDs, valid fields, current publication and consistent status before use. Feature services retain explicit operation-derived results including SessionResponseV2, CurrentWheelV2Response, PinnedWheelV2Response, ReceiptResponse, TimelineResponseV2, DetailResponse and PublicResponse.

## Local gateway evidence

On an isolated gateway, Chromium created eleven more Ink currents wheels with TeaWheel. It deliberately lost a confirmation after commit and reconciled the same operation. After a second login, two seeds and an API and gateway restart, the database had 20 wheels, 12 using that pair, nine designs and two shared trees. Changing only Named ink 01 to TeaRoom left eleven original pairs. A second tab's stale edit returned 409. A separate unsaved edit survived save, enable and reorder. The enabled publication appeared among ten current offers.

I then assigned the same name to Shino, saved a tasting with intensity 4 and opened an anonymous link. After returning that name to Ink currents on TeaRoom, the stable key matched and publication IDs differed. The exact retry returned 200 and the original receipt. Changing just the publication gave 409. Private review retained the original groups and wheel. The anonymous share matched its earlier result, contained only wheel revision 14 and root for the drawing and excluded private notes and the custom name. Revocation succeeded.

A pending Lemon selection at intensity 3 survived the Profile shortcut and Back to tastings. Keyboard tests covered the drawer, language menu, account links, focus restoration and sign-out. The brand and static return link both reached the site, including a failed mount. An expired session during reorder removed the editor and left the return link. A late prior-session response cannot confirm an order.

## API evidence

Node 24 ran `api:generate` and `api:check` against the mounted development API. All 27 operations passed inventory review. The schema types, validators and browser flags share input SHA-256 `d2172ae2152bd9b7706f8622bc4072e2234c002cbe8425f195dcf79ab6eb5da5`. The modern edition includes composition and premium together. The grouped tree may supply a stable family key. Legacy data still decodes. Public wheel responses expose revision and root.

Strict runs include `api:test`, negative controls, pair freshness and live requests. The implementation runs passed 465 cases with flags enabled at source `585a205aa38aafbfb208705fbf95e46269d553ab876122aead8ea712fc9a2674` and 393 disabled at `1493a6f7d92a358810f6c584c1486409f7925c0bc9936dd6830321310183a34d`, each with 210 retired-route denials. The generated report at `frontend/test-results/api-contract.json` contains the exact revision, current working-source hash, input hash, UTC time, methods, path templates, statuses, media and individual validator outcomes for the last successful candidate. The source hash includes tracked evidence and task lists, so the final report stays outside its own input.

| V2 operation | Enabled | Disabled | Verified statuses |
| --- | ---: | ---: | --- |
| GET session/ | 25 | 25 | 200, 406, 503 |
| DELETE session/ | 9 | 9 | 204, 400, 403, 406 |
| GET wheels/current/ | 34 | 34 | 200, 404, 406 |
| GET wheels/{id}/ | 36 | 36 | 200, 404, 406 |
| POST tastings/ | 57 | 39 | 200, 201, 400, 403, 406, 409, 415 |
| GET tastings/ | 5 | 5 | 200, 400, 403, 406 |
| GET tastings/{id}/ | 23 | 14 | 200, 403, 404, 406 |
| GET public/tastings/{token}/ | 34 | 16 | 200, 404, 406 |

The checks distinguish JSON, negotiated envelopes, problem responses, protocol responses and empty bodies. The anonymous checks compare a field allowlist. Freshly seeded fixtures exercise all current designs, four alternate reference pairings, duplicate identities, hidden offers, old publications, mismatched versions, owner isolation, access decisions, grant changes, exact retries, conflicts and revoked links.

## Verification scope

The initial combined frontend gate completed lint, formatting, TypeScript, 45 architecture tests, 705 unit cases, 699 offline Storybook checks, 19 visual boards and the production build. Continuity retained all 15 routes, 22 reviewed board hashes, 70 component exports and 10 overlay exports. The full gateway run passed 170 journeys, including the 100 required identities. The enabled run exercised the release, profile and parity paths with real grants. The Shino regression reproduced moving untracked marks. Stable texture seeds fixed the coordinates and the visual rerun passed. The administration session follow-up added a thirteenth transport case.

The architecture report includes advisory component and function lengths and the nine sibling design directories. The design system owner keeps the directories aligned with the registry. Splitting the editor by responsibility already separates language, state, preview and transport. Further extraction belongs with the next independent behavior in those controls. Vite reports a large admin entry (about 387 kB compressed) for the shared controls, thumbnails and wheel preview. It is delivered only on the protected administration page. The shell owner can revisit splitting the preview if the entry grows. These warnings do not exempt code from any architecture or visual checks.

All database writes used disposable local projects. No hosted database, deployment, live release flags or external backups were changed.

The final root `python3 testing/backend/verify.py` run passed 415 tests, 33 tests without historical adapters, 112 harness tests, 181 historical HTTP requests and both seed runs with 341 stable IDs. The repeated catalog fixture now selects the original parent in the target composition. An explicit wrong-collection test verifies rollback. `python3 testing/backend/upgrade.py` passed both populated upgrade paths, the destructive rollback refusal and the read-only recovery checks. See the [backend design review](../2027-01-01-deduplicate-wheel-compositions/backend-evidence.md#design-review) for the manual assessment.

## Final checks after cleanup

The development and offline catalogs contain 616 IDs. Comparing the complete before and after inventories removed exactly the two approved temporary wrappers. All 116 destinations and 44 print digests passed. See the [catalog record](../2027-01-01-organize-wheel-design-catalog/story-evidence.md#final-verification-after-prototype-retirement). Both `npm run verify:design` on an isolated source copy and `npm run verify:frontend` in the workspace passed, including 706 unit cases, 697 Storybook checks and 19 visual boards. The production build and all continuity checks passed. The architecture suite passed 45 tests with 193 nonblocking advisories across 925 sources. The final Vite administration build passed. Its minified entry measured 1,703.54 kB or 386.60 kB compressed.

The post-cleanup enabled API check passed 465 live cases and 210 retired denials at working-source SHA-256 `1b35b5db5be8ccf2fbdc9a338feda176f14a2ee8b5488a2103ef609b3bd27720`. Both release settings use 152 offline response examples including 148 JSON validators, 22 strict transport tests and 15 evidence controls.

The final gateway run passed all 170 journeys with the flags off and all 13 release, review and parity checks with the flags on. Both JSON reports have zero skipped, flaky or unexpected cases. The full run includes the 100 continuity identities. Earlier interrupted runs included two HTTP 500 responses during Czech fixture reads and one navigation timeout. The exact cause was not established. All three passed on clean runs. The Cloudy Mountains test now verifies the pressed taste and the committed second-infusion selection before opening the idle picker. It passed three consecutive checks and the entire suite. The frontend build and gates passed again after this synchronization. See `frontend/test-results/wheel-gateway/{disabled,enabled}.json` for the final reports.

The review was local. The developer's existing database, hosted environments, production exclusions and feature flag settings were outside these disposable test installations. For an existing installation, use the [backup and migration procedure](../../../../testing/backend/README.md#minimalist-publications) before serving these readers against the new schema.
