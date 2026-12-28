# Tasks

## 1. Publish a stable manifest

Draft public content independently. Integrate after centralize-application-identity and verified add-czech-language resources. Own docs/legal and the document loader.

- [x] 1.1 Create versioned en, ua and cs sources for /legal, /privacy, /terms and /cookies. Verify all twelve combinations, document digests, effective dates, historic access and language mapping. Compare generated frontend and backend snapshots with the reviewed source in both build contexts.
- [x] 1.2 Populate approved contact, operator and applicable register details. Check source ownership wording and copyright attribution with protect-proprietary-source-code. Reject placeholders and unapproved personal fields.
- [x] 1.3 Describe actual data flows, transfers, purposes, rights, complaints, deletion and retention. Check notices against the inventory and fixed periods from implement-data-retention.
- [x] 1.4 Cover service rules, user content, IP restrictions, private defaults, copied links, account closure and changes. Verify the free terms require a separate future purchase and preserve rights access.
- [x] 1.5 Verify publication fails on incomplete translations, changed historical bytes or invalid content. Supply a fixture and manifest lookup test to the acceptance worker.

## 2. Storage and components

After the shared identity contract reserve the design system and legal translation keys. Group 1 text review may continue independently.

- [x] 2.1 Audit actual browser reads and writes for guests, providers, owners and public visitors. Compare purpose, expiry, access timing and shared-device behavior with every inventory row.
- [x] 2.2 Remove unnecessary browser operations. Test the necessary-only configuration without a banner. Block non-exempt operations until refusal, withdrawal and prior opt-in work.
- [x] 2.3 Verify manual draft removal, the 30-day recovery boundary, pending retry preservation and per-device logout preferences. Confirm no shared-device promise exceeds actual behavior.
- [x] 2.4 Compose the paper reader, shared link group and footer using existing theme controls. Update the component API and typed Storybook examples. Verify long content, keyboard close and focus return before route work.

## 3. Routes and entry points

After groups 1 and 2 own legal pages, public footer and document links in shell, sign-in options and public review. Release Header afterwards.

- [x] 3.1 Connect direct routes and in-context readers. Test anonymous access, deep links, locale changes, immutable versions and safe errors without a session.
- [x] 3.2 Place links before both OAuth entry points and on the guest, drawer, shared and account surfaces. Check sign-in order, current draft, referrer protection and keyboard navigation.
- [x] 3.3 Add the holder notice and shared-link explanation. Verify the new footer cannot cover tasting controls. Confirm no share token reaches the reader.

## 4. Integrated design checks

After group 3 coordinate the shared prototype with the acceptance and account workers.

- [x] 4.1 Verify the permanent stories in `npm run storybook` against the selected A revision 1 screenshots. Cover focus, errors, empty states and long labels at 1440 × 900 and 390 × 844 in English, Ukrainian and Czech.
- [x] 4.2 Run `npm run verify:design`, `npm run verify:frontend` and the affected gateway journeys from `frontend/`. Inspect visual differences and record reviewed outcomes. Never replace references only to clear a failure.
- [x] 4.3 Record owner, changed paths, boundaries, readability, predictability, cohesion, coupling, TypeScript decisions, command outcomes and gaps in the feature review. Check the seven-file rule and confirm unrelated resources remain unchanged.
- [x] 4.4 Give the permanent legal story IDs and comparison evidence to the coordinator. Confirm the shared [comparison and retention record](../2026-12-28-implement-account-data-management/tasks.md#prototype-ownership).

## Local verification and release boundary

See the [local review](verification.md#local-publication-review-at-f8adf79)
for profile checks, preservation of all twelve preview documents and the
three-language inventory comparison. The [privacy review](verification.md#privacy-notice-104-28-december-2026)
records the approved retention policy and processing arrangements. Recheck
the production candidate before launch under the separate readiness change.

## Combined retest

Both sign-in selectors, the guest and signed-in menus, anonymous share
and account surfaces passed the browser checks. Readers kept keyboard
focus, the draft and the selected language. See the
[combined evidence](../../verify-public-launch-readiness/verification.md)
and [story comparison](../2026-12-28-implement-account-data-management/tasks.md#prototype-ownership).
The preview remains unavailable for release.
