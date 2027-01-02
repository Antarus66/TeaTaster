# Tasks

The Apply coordinator owns packet dispatch, canonical task updates, integration and lifecycle actions. Assign one writer to each packet. The coordinator records the commit, commands, results and any gaps.

## 1. Shared controls

- [ ] 1.1 Add the read-only NumberStepper variant. Use the existing button and accessibility styles.
- [ ] 1.2 Reuse or extend the ruled group for a centered secondary action. Check the 44 CSS pixel target and 12 CSS pixel spacing.

**Packet.** Tasks 1.1–1.2 can start immediately. Own the NumberStepper and InfusionGroup files, their contracts, shared styles and their component stories. Read the selected reference in `design.md` and the design system component API. Publish the props for a read-only value, optional actions, and a ruled action. Record component story links, focus and disabled-state evidence.

## 2. New draft default

- [ ] 2.1 Update the new draft default to tracking on with infusion 1 current.
- [ ] 2.2 Check a new draft and recover an older draft with tracking off.

**Packet.** Tasks 2.1–2.2 can start with packet 1. Own `frontend/src/features/tasting/services/drafts.ts` and its colocated tests. Read the tasting-drafts delta and the `fresh()` caller in `components/Drafts.tsx`. Keep the existing Draft type and recent draft storage behavior. Record the new default and recovery test results.

## 3. Live navigation and panels

- [ ] 3.1 Derive recorded targets and one empty target from the latest draft. Check gaps, removal, recovery and the limit at 20.
- [ ] 3.2 Use the same guarded transition for the stepper, group selection and Next infusion. Check wheel highlights, brewing fields, focus and scroll.
- [ ] 3.3 Add the localized empty state and next action. Put the stepper in Selections. Add the spaced divider below the left checkbox.

**Packet.** Tasks 3.1–3.3 follow the shared control contract in packet 1. Own tasting models under `models/infusions/`, the live workspace, tracking, Counter, AromaList and SelectionTray. Own their colocated tests and the affected locale entries. Read `design.md`, the infusion-selection delta and the draft edit contract. Keep the model and its callers in one packet because both panel actions share the same policy. Record assignment, pending, recovery and navigation test results.

## 4. Production stories and verification

- [ ] 4.1 Add production Live tasting stories for the empty, populated and next-empty states. Include phone and desktop views in English and Ukrainian.
- [ ] 4.2 Compare the production controls with the approved captures, including the full details panel. Check the phone width at 320 and 390 CSS pixels and the desktop at 1920 × 1080.
- [ ] 4.3 Run `npm run verify:design` and `npm run verify:frontend` from `frontend/`. Run affected gateway journeys for tracking, draft start and recovery, save, intensity and phone layout.
- [ ] 4.4 Remove the temporary prototype after the permanent stories pass. Check references and local edits before removal. Reopen the permanent story and check the catalog.

**Integration packet.** Tasks 4.1–4.4 follow packets 1–3. Own `frontend/stories/tasting/`, the affected browser files under `frontend/browser/` and the prototype cleanup. Read all three deltas and the approved references. Record story IDs, comparison captures, scenario results, the four quality decisions, TypeScript review, and any verification gaps. The coordinator checks the full diff and keeps the approved evidence with the change.

After Apply, archive the verified change. Run the required local pull request checks on the final commit. Follow the repository rules for required checks, approvals, merge and local `main` synchronization.
