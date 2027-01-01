# Tasks

## 1. Establish the baseline and contracts

Read-only review can start independently. Changes to shared files wait for the four prerequisites in the [design](design.md).

- [x] 1.1 Verify the integrated results of `deduplicate-wheel-compositions`, `consolidate-wheel-frontend-architecture`, `unify-wheel-editions` and `organize-wheel-design-catalog` in order. Record the two trees, nine stock assignments, exact registry versions, preserved examples and passing prior checks. Confirm every modified requirement exists in this combined baseline.
- [x] 1.2 Verify the selected revision with `shasum -c openspec/changes/manage-named-wheels/evidence/prototype.sha256`. Compare the four linked captures and record the existing admin shortcut, return path, picker, defaults, access matrix, data counts and draft behavior.
- [x] 1.3 Agree and document versioned descriptor, pairing, admin input, confirmation and conflict examples. Add independent controls for identical pairs with different IDs, the same design with both compositions, old publications, malformed data and rejected permissions. Verify server and client owners interpret each fixture identically.
- [x] 1.4 Establish regression guards before moving shared UI. Demonstrate failures for forbidden shell or router imports, hard-coded design limits, duplicate design entries and a switch accepted by style alone. Record the baseline from `npm run verify:architecture` and the approved frontend write boundaries.

## 2. Persist named wheels and publish safely

After group 1 the wheels owner has exclusive use of `backend/tea/features/wheels/`, its admin template and the migration sequence. Group 3 can proceed on the agreed fixtures.

- [x] 2.1 Add protected bindings, unique normalized names, immutable generated keys, publication provenance and operation records. Replace the room-key constraint. Test blank, oversized, case-equivalent and canonically equivalent names, duplicate pairs, invalid bindings and concurrent collisions. Verify model discovery, admin registration and populated upgrades.
- [x] 2.2 Update initialization and migration checks. Prove an empty installation has eight `TeaWheel` bindings and one `TeaRoom`, an ambiguous upgrade aborts unchanged and two subsequent setup runs preserve edited and additional wheels, frozen versions, grants, defaults and order.
- [x] 2.3 Implement the server design and collection policy. Check all nine initial assignments, both Ink currents collections, each additional supported pairing, restricted aliases, a stale policy, unsupported artwork and invalid overrides. Document allowed pairs and rejection reasons.
- [x] 2.4 Implement transactional create and edit services with common lock order, expected publication and collection versions, scoped operation replay and atomic response recovery. Test same-name races, independent same-pair creation, stale edits, unchanged values, interrupted commits and lost acknowledgments.
- [x] 2.5 Connect the reference editor directly to its composition and republish every currently bound wheel atomically. Test reassignment, hidden members, explicit publication of the other collection, rollback on one incompatible consumer and one shared frozen tree per revision.
- [x] 2.6 Derive access from the issued design, keep one enabled free default and preserve each wheel's availability and section position. Test tier changes, default rejection, independent reordering of identical pairs, production exclusions, concurrent management and stable query counts.
- [x] 2.7 Extend the protected Django document with validated create and edit forms, safe embedded state and a static return link. Separate the mount from POST forms. Test GET and POST permissions, CSRF, redirects, duplicate parameters, field errors, 409 conflicts, escaped names and existing administration actions. Document management and recovery.
- [x] 2.8 Update wheel, tasting, history and sharing reads and submission checks for issued publications. Verify exact retries before new authorization, rejection of lookalikes, owner isolation, query counts, old names, frozen revisions, consent and anonymous field filtering. Review schema and OPTIONS. Run `python3 testing/backend/verify.py` and `python3 testing/backend/upgrade.py` from the root and record rollback evidence.

## 3. Prepare the shared frontend

One frontend writer owns the registry adapters, common controls, shell, account adapters, stories and frontend checks. Complete these foundations before group 5. Coordinate Cloudy Mountains preview edits with `add-sea-of-mist-profiles`.

- [x] 3.1 Apply Frontend Fundamentals and then Google TypeScript Style. Define readonly identities, publication guards, rendering and sample lookup under existing public entry points. Test old and new descriptors, absent or partial fields, unsupported tuples and multiple IDs for one drawing without a second registry.
- [x] 3.2 Verify Full wheel, 2D and 3D rendering, selection, measurements, labels, fixed samples and historical resolution for each proposed pairing. Include Ink currents on both collections. Check the additional Lotus folio, Ripple pools and Mountain fan examples against the reference rings. Record results and enforce exact server and registry agreement before enabling choices.
- [x] 3.3 Extract reusable header presentation and shared controls using the component API, theme and semantic tokens. Cover the normal site and administration adapters with typed production stories and keyboard, focus, drawer and responsive tests. Update Components.md. If tokens change, run `npm run tokens`, include generated CSS and verify Foundations.
- [x] 3.4 Compose the named row selectors, form fields, preview, status and error controls with typed stories and tests before page integration. Verify scrolling, focus, touch, accessible labels, long names and language changes at desktop and phone sizes. Document ownership, effects, seven-file compliance and the four frontend quality decisions.

## 4. Generate the contract and check each feature

After group 2 the integration owner reserves the updated development API, schema, generated pair and verification evidence. Use the group 3 guards when checking consumers. Serialize shared authentication, release and deployment files with the owners in the proposal.

- [x] 4.1 Verify the isolated candidate and mounted source. From `frontend/` run `npm run api:generate` and `npm run api:check`. Review both fingerprints, changed operations, required fields and runtime validator coverage. Add operation-derived aliases and explicit service outputs at each feature boundary.
- [x] 4.2 Cover account and shell GET and DELETE `session/` with independent examples and real session, error and empty response cases. Run `npm run api:test` and strict `npm run api:verify` and record discovery, expiry and sign-out behavior.
- [x] 4.3 Cover tasting GET `wheels/current/` and `wheels/{id}/` with independent examples and real current, pinned, hidden, unauthorized-use, missing, legacy and mismatched-version controls. Run `npm run api:test` and strict `npm run api:verify` and verify distinct IDs, order and both collection shapes.
- [x] 4.4 Cover POST `tastings/` with examples and real new, retry, denied, invalid and conflicting cases. Run `npm run api:test` and strict `npm run api:verify`. Prove 201 then 200 with the same receipt and a conflict if only the publication changes under one draft ID.
- [x] 4.5 Cover history and review GET `tastings/` and `tastings/{id}/` with examples and real mixed-version, reassigned, missing and foreign-owner cases. Run `npm run api:test` and strict `npm run api:verify` and check original names, labels and observations.
- [x] 4.6 Cover sharing GET `public/tastings/{token}/` with examples and real active, invalid and revoked links. Run `npm run api:test` and strict `npm run api:verify` and verify both historical drawings and the absence of private fields and account requests.
- [x] 4.7 Check minimal invalid controls and unchanged valid examples in `verification/openapi/cases/`. Verify real method, template, status, declared media, field values, validator execution and domain guards for every variant. Run `npm run typecheck`, `npm run verify:architecture` and targeted service tests. Record candidate, source and pair fingerprints and results from `test-results/api-contract.json`.

## 5. Integrate the selected workflow and tasting consumers

The frontend writer integrates groups 2 through 4 after the stable controls, service contracts and pair checks pass. Keep the approved design library and its owner independent of the administration list.

- [x] 5.1 Connect the real header to the Vite shell and account services. Test the Profile shortcut and a bookmarked visit, the brand, drawer, language, account, settings, sign-out, session loss and Back to tastings with a pending draft. Verify the return link during a failed mount. Run `npm run admin:build` and check assets through the gateway.
- [x] 5.2 Implement the editing table, independent pending map, name editor and selected preview. Check two dirty rows with the same pair, save and cancel isolation, preserved selection, errors and refresh without losing pending work. Confirm availability, ordering and default controls remain reachable.
- [x] 5.3 Connect New wheel to a separate blank-name draft with the selected pairing. Test successful hidden creation, cancellation, incompatible choices, duplicate names, double submit, stale data and uncertain responses. Confirm that only server acknowledgment selects the new row.
- [x] 5.4 Resolve live offers and locked sample navigation by published identity. Test independent order, labels, focus and active state for repeated designs, both flags, absent decisions, grants and hidden rows. Verify explicit switching between identical pairs and across collections, preserved selections, removal notice, undo and stale response handling.
- [x] 5.5 Add permanent typed `Pages/Administration/Named wheels` stories with eleven initial rows, two collections, local navigation and simulated success and failures. Update the catalog guide. Verify offline operation, all localized states and interactions, and one name-sorted design row with its original views, studies and prints in the separate design library.
- [x] 5.6 Run `npm run storybook` and compare the permanent editing and creation screens against the selected revision and linked 1440 px and 390 px captures. Check English, Ukrainian and Czech, keyboard and touch, focus, wrapping and error recovery. Record story IDs, comparisons, differences and review results without refreshing baselines to conceal changes.

## 6. Verify the integrated result and retire the temporary story

The integration owner checks one candidate after group 5. Keep the selected prototype available through comparison and repository verification.

- [x] 6.1 Through the local gateway create eleven more names from the original nine using the same Ink currents pairing. Verify twenty rows, twelve sharing that pair, nine designs and two shared trees after another session, restart and reseed. Reassign only one, enable and reorder it, open a new tasting and replay an earlier result and share. Check denial, stale submissions, concurrent writes and navigation without draft loss.
- [x] 6.2 Rerun `python3 testing/backend/verify.py` and `python3 testing/backend/upgrade.py`. From `frontend/` rerun `npm run api:check`, `npm run api:test`, strict `npm run api:verify` for every group 4 feature, `npm run verify:design`, `npm run verify:frontend` and `npm run verify:journeys`. Record the current candidate, variant results, architecture and TypeScript review, checks and gaps. Stop sign-off on missing, stale or failed evidence.
- [x] 6.3 After verified parity, check the six files in [the temporary manifest](evidence/prototype.sha256) for new dependencies or edits. Remove only the confirmed disposable `frontend/stories/WheelBuilderPrototype/` sources. Preserve all unrelated studies and evidence. Recheck the permanent stories, design inventory and links, rerun the frontend, gateway and strict contract checks on the final source and record the results.

## Integrated evidence

See the [shared integration report](integration.md) for the dependency order, capability checks, database recovery, registry and renderer reviews, Storybook comparisons, strict API matrix and gateway results.

### Prototype retirement

At checkout `e08f7720` plus local work, [the comparison](story-evidence.md) verified the combined revision against both viewports and all three languages. The shared wordmark and published thumbnails explain the differences from the earlier captures. The design and frontend checks passed, including 699 Storybook cases and 19 boards. After a reference and ownership review, all [six manifest hashes](evidence/prototype.sha256) matched. Removed only `Controls.tsx`, `NamedWheels.tsx`, `WheelBuilderPrototype.stories.tsx`, `builder.module.css`, `labels.ts` and `model.ts` from `frontend/stories/WheelBuilderPrototype/`. Kept all approved captures and other studies.

The refreshed index contains `pages-administration-named-wheels--edit`, `--create`, `--conflict`, `--interrupted` and `organisms-named-wheels--table` and `--empty`. The prototype ID is absent. Reopening all four page stories passed 24 locale, viewport and state combinations. Post-cleanup `npm run verify:design` and `npm run verify:frontend` passed 706 unit cases, 697 Storybook checks, 19 visual boards and the build. Returning via the drawer after switching through all three languages retained the unsaved pairing and made no management writes. The gateway also passed session loss during reorder and the reassignment and replay sequence after removal.

The final gateway reports passed 170 journeys with the flags off and 13 with the flags on, including saves, sharing and administration. Both reports contain zero skipped, flaky or unexpected cases. The final build and continuity check passed again after synchronizing the Cloudy Mountains test.
