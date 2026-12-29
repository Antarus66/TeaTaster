# Verification of wheel picker order

## Scope and review

The approved interaction was A, inline handles that save on drop. During Apply the user specified two groups. All five premium choices share the same list, continuous numbering and drag targets. The original study is historical evidence for the controls. Its third heading is superseded.

The checkout is `tea-taster` on `main` at `427b721ec68466c3a3882138bd43ead071f999f8` with local edits. No release flag or account permission changed. The Docker gateway journeys and contract probes use separate disposable databases.

### Backend decisions

| Question | Caller and evidence |
| --- | --- |
| Responsibility | The admin view reads the form, `reorder_choices` validates and commits, and the query functions present the menu. `test_private_post_csrf_and_no_op` covers the HTTP boundary and unchanged writes. |
| Configuration | Both admin and current GETs use `eligible_editions` and `section_ids`. The seed fallback still uses the original eligibility and default policy. The production exclusion and seed tests keep Tea Room out and Shino as fallback. |
| Substitution | A replacement publication keeps the same wheel ID. The republication test observes the new version at the old position. The rollback test raises after the write and checks the old preference survives. |
| Consumer scope | Only the private form receives stable administration IDs. Current readers use the two existing arrays plus optional public premium keys. Pinned responses omit all three menu fields. Both media and query budgets are asserted. |
| Independence | The service accepts a section and two ID sequences and uses the catalog lock. Direct transaction tests cover five competing writes without HTTP. One same-section move wins while the other section, visibility and default edits survive. |
| One ordering rule | Management rows and the public menu use the same complete section IDs, retaining disabled entries, skipping obsolete and duplicate IDs and appending new choices. The two-group browser case moves disabled Ripple pools ahead of Lotus folio and re-enables it. |
| Simplicity | One non-editable field on the existing head holds both groups. The POST reuses the active staff superuser check, CSRF, private response policy and lock. No new public endpoint, per-account preference, cache, revision or publication is needed. |

`test_order.py` covers fresh data, reseeding, new offerings, historical reads, access denial, missing CSRF, malformed lists, a stale write, a failed transaction, simultaneous writers and one-query pinned and three-query current reads. Model discovery still exports Head via `tea.models`, and the same admin registrations handle wheels. Migration `0025_picker_order` adds one column. The upgrade harness checks both merge histories, empty initial preferences and populated data, including the rollback guard in 0024. The only inventory extensions are the additive migration and optional schema property. The original references remain intact.

### Frontend decisions

- **Readability** — The handle owns gestures and insertion. Wheel rows own the existing visibility and default controls. Section membership and visible rank are separate from physical position.
- **Predictability** — Arrow keys, tapping a pair of handles and dragging all use the same insertion function. No-op and cancelled moves produce no POST. Only an empty 204 confirms success. A stale page reads the protected URL again. A lost response locks edits until refresh.
- **Cohesion** — The design system owns the grip, row state, translations and menu layout. The shell owns the same-origin form submission. The tasting hook refreshes the menu without editing the draft.
- **Coupling** — Only public wheel keys cross the current endpoint for premium ordering. The picker supplies one continuous sequence for all premium cards. Access decisions still govern the effect of selecting a card. Sample navigation follows the enabled subset.
- **TypeScript** — Readonly before and order lists, a two-value section type and explicit save results guard each boundary. Generated validators check array items. The domain guard rejects unknown, missing, repeated or inconsistent keys. The existing session and service types remain in use. The longer view functions keep each list, dialog and its local handlers together. The pointer hook keeps event capture and cleanup together. Architecture reports advisory size warnings.

### API evidence

`npm run api:generate` and `npm run api:check` ran against updated development. The generated schema adds `premium_order?: string[]` to Wheel. The generated validators cover that field. Only the fingerprint changed in the generated flag constants. The OpenAPI examples check ordered data and an invalid array item independently of the server. The strict live suite checks both `application/json` and `application/vnd.tea-taster+json` using real services and validated responses.

| Method and template | Response | Verified variants in both media |
| --- | --- | --- |
| GET `/api/v2/wheels/current/` · `v2_current_wheel` | 200 | Shell and tasting each check initial, mixed, hidden, empty styles and restored states. Shino remains the default. Free order starts with Citrus. Premium order is Ripple pools, Lotus folio, Ink currents, Glazed Cup and Mountain fan. Hidden items disappear and return to position. |
| GET `/api/v2/wheels/{id}/` · `v2_pinned_wheel` | 200 | Tasting compares both pinned representations to the original Shino data while entries are hidden. The original tree, publication and edition are unchanged and menu fields are absent. |

The ordering matrix has 20 current reads, two pinned reads and a negotiated discovery request. Each records one successful generated validator execution. The live assertions check exact arrays, default identity, empty versus absent lists and invalid variants. The suite restores the initial catalog in a finally block.

The first strict run used source `3dfbe45593ad622359088242be29d50a11975e40e2daf398b9147b24f5719a08` and pair `f40f10616b3e12183fbab9f2c50115d789eff786bbeea51c297adc183dff1bfc`. The final Apply run at `2026-12-29T00:06:49.570Z` used source `7449fa1f5b5f478c1e858902f9524a5080003aedefd4e09b327da092da59990a` with the same pair. It passed all 365 cases, including 23 ordering checks, and 210 retired route probes. The local [strict verification report](../../../../frontend/test-results/api-contract.json) contains the latest run and is regenerated outside version control.

The integrated run before prototype removal used source `52d6b3a24666333602ca060fdff2b47f4456f66aba09a7f03a3e62914fef49f8` with the same pair. Both strict runs passed all 365 cases and 210 retired route probes. The API tests passed 152 response cases with 148 JSON validators and 22 strict transport tests. The additional history and shared HTTP run passed 91 tests.

## Interaction evidence

The [English desktop](evidence/admin-desktop.png) and [Ukrainian phone](evidence/admin-phone.png) captures show Citrus first with Shino still the default. The two premium item types share one list, and disabled Ripple pools has a dash. The original [desktop](evidence/desktop.png) and [phone](evidence/phone.png) captures remain for comparison.

At 1440 × 900 and 390 × 844 in English, Ukrainian and Czech, the production free rows matched revision 1 for handle width, name and switch positions and row heights. Checked pointer and simulated touch drags, cross-group cancellation, two taps, focus, arrows, Escape and reduced motion. The permanent gallery and Tasting wheels stories put Citrus first and keep Cloudy Mountains active. Keyboard traversal followed the complete order in all six configurations.

The gateway ran 19 cases covering availability, order, Citrus, profile styles and the release decision. Four additional release checks passed with the flags enabled. The order journey used a separate Cloudy Mountains draft, a new Shino tasting, a conflicting administrator and a saved and shared result. It verified a single write per drag, recovery from 409, a denied request, a login redirect, default independence, hidden movement and restored ranks. Draft storage was byte-identical across dismissal and the saved and shared responses stayed equal. The denied response and redirect were simulated in the browser. The Django tests separately cover real authorization and CSRF enforcement. Touch was simulated in Chromium. No physical phone or production deployment was used.

Both `python3 testing/backend/verify.py` and the explicit `--strict` run passed. Each covered 112 harness tests, 399 backend tests, 33 tests without historical adapters, 181 historical HTTP requests and 27 schema operations. `python3 testing/backend/upgrade.py` passed the populated upgrade and read-only rollback, including both histories through 0025. The local development instance applied the single additive migration. Its gateway served the rebuilt administration bundle and the generated pair matched its schema. All reorder mutations were confined to test databases.

After cleanup the live and both rebuilt Storybook indexes matched the previous 562 entries minus the single temporary story. All three Ink wheel examples and all 561 remaining stories were present. The permanent administration, style gallery and tasting page examples passed the six reduced-motion keyboard and order checks again.
