# Tasting style design

## Context

The [proposal](proposal.md) combines the selected gallery with one account permission. Classic already separates a tasting's pinned wheel tree, its geometry and its displayed projections. The selected sketches demonstrate artwork and interaction. Their sample grouping differs from the production contract.

## Goals / Non-Goals

**Goals.** Let one person change appearance during tasting or private review without changing the meaning of any observation. Give everyone a safe, fixed example of the extra styles. Make the account grant explicit and reversible.

**Non-goals.** No new taxonomy, catalog publication, tasting migrations, customer data in sample images, public style transfer, independent mixing of wheels and towers, subscription, checkout or pricing. No persistent style setting in this first change. The account grant persists independently of the active view.

## Selected design

The owner selected **A · Gallery**, revision 1, story `pages-prototypes-tasting-styles--a`, and **2 · Petals**. Source checkout `main` at `d48bb5f693fe5c3a4cfe6f7b9e0415d40643406e` with local prototype files. The temporary entry was removed after comparison. Use [the permanent gallery](../../../frontend/src/design-system/organisms/StyleGallery/StyleGallery.stories.tsx), [the live workspace](../../../frontend/stories/profile/TastingStyles.stories.tsx) and [the implementation review](verification.md). The ten screens below preserve the selected revision.

| Selected state | Desktop, English | Phone, Ukrainian |
| --- | --- | --- |
| Gallery | [1440](references/r1-gallery-1440-en.png) | [390](references/r1-gallery-390-ua.png) |
| Sample viewer | [1440](references/r1-sample-1440-en.png) | [390](references/r1-sample-390-ua.png) |
| Lotus folio | [1440](references/r1-lotus-1440-en.png) | [390](references/r1-lotus-390-ua.png) |
| Petals | [1440](references/r1-petals-1440-en.png) | [390](references/r1-petals-390-ua.png) |
| Open blooms | [1440](references/r1-blooms-1440-en.png) | [390](references/r1-blooms-390-ua.png) |

The selected reference governs the gallery, the single linked choice, the floral appearance and the same petal tips in 2D and 3D. The owner's catalog requirement takes precedence over the sketches' grouping. The captures use the prototype's local picker, 12 equal families, illustrative scores and simulated access. Production retains the real shell, language and account actions, current editing controls, archived wheel behavior and full localization. The Open blooms reference shows All with Names turned off for inspection. Keep the existing initial camera and label defaults.

## Decisions

### Independent wheels with one catalog and one measurement model

Reuse `frontend/src/shared/models/wheel/layout.ts` and `profileGeometry` from the public model entries. Read the actual tree attached to this workspace. The layout already returns ordered leaves for each ring and spans with start, end and depth. Use these positions for all measured points. Preserve parent and subgroup labels, original and inherited colors, locale-specific captions, keyboard and touch actions and intensity markers. Classic keeps its selected segment extension. Bind every label and mark to the original ID. Matching translated names would merge distinct choices such as Lime.

The checked-in Classic fixture has 120 outer leaves in 14 families with 12 nested subgroups. The 10 taste and texture entries and 12 character choices stay in their rings. One leaf spans 3° in this fixture. Sea has three leaves and spans 9°. Sweets has eighteen and spans 54°. These are test observations only. Compute the spans again for each pinned version. The prototype's `studyTree`, five-slot rotation, fixed 30° sections and replacement washes must stay outside production.

During Apply the owner explicitly asked for independent wheel designs from the mockups and selection marks harmonious with each drawing. This supersedes the earlier direction to retain concentric Classic sectors on the full wheel. Lotus stacks note labels inside illustrated petals with gold lozenges. Ink shapes both captions and selections along flowing streams. Their central blossom and river medallions keep the two inner choice groups available. Mountain spreads its families above a tassel with folded panels, bead indicators and a selectable list for the inspected category, including taste and character. A family change inspects the choices without writing a pick. The pinned tree owns order and all membership. Artwork may reflow and use a different physical position. The profiles retain Classic bearings, radii, heights, labels, hit testing and table access.

For profiles, reuse the existing measured point, projection, hit test, table, selection controller and camera. Map each observed outer ID to its pinned sector midpoint. Radius encodes the five original strengths, with an explicit distinction between unset and level four. Height encodes infusion number. Draw Open blooms once per measured layer and project its petals from above for Lotus 2D. Project 2D directly with the real flat camera. Keep the painter independent of transition progress. Brush wakes and Ripple pools share one Ink plan. Paper folds uses the Mountain plan. Classic keeps its existing Shallow folds and wash. Decoration contributes no hit areas or extra values. Keep labels and table entries inspectable for coincident points, gaps and empty or untracked sessions.

### Selection and access

Use a closed style union for Classic, Lotus/Open blooms, Ink/Brush wakes, Ink/Ripple pools and Mountain/Paper folds. It excludes invalid pairings. Supply the selected value and the allowed set to a controlled design-system gallery. Reuse Button, IconButton, Dialog, Tabs, TabPanel, CameraControls, ProfilePanel and the paper theme. Add missing style card, lock glyph and image viewer behavior to the design system with stories before integrating screens. Use semantic tokens and keep versioned colors. Regenerate token CSS and update Foundations if a new token proves necessary.

Mount the Style trigger beside the existing actions using the workspace header composition. Keep the existing three view tabs centered, the two-row phone layout, 44 px hit targets and 840/358 px reference wheel sizes. Collapse the trigger to its leaf icon with a localized accessible name where the full name crowds other actions. The desktop dialog has two free cards above three premium cards. Phones stack the premium cards. The selected card has a check and label. A locked card announces Preview and opens the sample in the same dialog. Return focus on Back, Escape and Close. Keep background interaction inert. Honor reduced motion.

Scope style state to the open workspace and account. A fresh workspace starts on Classic. Change the painter without replacing the inspection controller, identity, draft, owner, panel, selected group, trace or pending save. Preserve valid camera settings and read-only review permissions. Gate the action and each render on current access. Drop unavailable premium choices on logout, identity change, failed access resolution or refresh showing revocation. Keep free alternatives usable when the underlying workspace is available. Public review stays on Classic, makes no session request and receives no grant metadata. The guest home preview stays unchanged.

### Image-only samples

Use immutable, versioned local images rendered offline from one synthetic Spring Mist fixture against the Classic hierarchy in English, Ukrainian and Czech. Regenerate the prototype stills for the corrected geometry. Limit the viewer's inputs to sample ID, selected view, locale and navigation callbacks. Each premium choice has a 3D still, and both Ink options share the same wheel and profile stills. Start on 3D. Preserve the selected sample tab on thumbnail changes. Give each image a descriptive alternative and visible sample identification. No live renderer, gesture handlers for the illustration, save control, dynamic image service, data provider or account request belongs in the viewer. If an asset fails, retain navigation and show the localized fallback.

### One operator-managed grant

In `backend/tea/features/accounts/`, add a default-false `premium_styles` boolean to the existing one-to-one Identity. This fits one all-or-nothing grant without adding a product inventory or changing roles. Use one operator-only Django management command through the existing application discovery path. Accept the exact application identity UUID and explicit grant or revoke, without a public write route. Use an atomic transaction, lock the target row, update only that field on change and fail on an invalid or missing target. Preserve UUIDs, owner associations, saves and administrative status. Deletion of the identity removes the grant. Verify repeated, concurrent and rolled-back operations. Document operator access and avoid exposing personal details in output.

Extend `_session_response` and AccountSerializer with the required boolean on the authenticated user. Reuse the identity already fetched by SessionView. Keep null guests, CSRF, read-only GET/HEAD, private caching, failure statuses and session controls unchanged. Both plain JSON and the negotiated representation of `GET /api/v2/session/` must agree. Keep the existing provider and logout contracts. Recheck access after session refresh, account change and sign-out. This is a server-owned account decision for the supported UI. Client artwork is inspectable and this plan provides no copy protection or immediate remote invalidation of an already open browser.

### Contracts, ownership and quality

- **Readability.** Name each permitted combination once. Use explicit preview, apply and dismissal handlers. Keep the sample viewer's input separate from the live renderer.
- **Predictability.** Style selection is an in-memory view update. A server grant affects availability only. Treat pending, missing and malformed access as unavailable. Never coerce an unknown value to true.
- **Cohesion.** Accounts own grant writes and session serialization. The account feature reads the session. Shell composes access for tasting and private review. Shared controls and artwork own their stories, accessibility and geometry tests.
- **Coupling.** Screens receive values and callbacks. Keep account queries and storage out of the design system, provider-free public viewer and sample viewer. Keep original profile and wheel APIs shared.
- **TypeScript.** Retain `Discovery`, `Session` and `User` in `frontend/src/features/account/types/session.ts` derived from the exact negotiated 200 operation. Keep `readSession(): Promise<Session>` and `endSession(session): Promise<void>`. Narrow the nullable account and pass only the derived permission. Use named callbacks, closed unions, explicit result types and exhaustive handling without casts. Update both generated files together and check independent positive and negative examples. Use the shared strict HTTP validator for real guest, member, admin, granted, revoked, missing identity, negotiation and logout cases via `npm run api:verify`.

### Handoff to the workspace owners

The gallery accepts the active style, available choices, localized labels, fixed sample assets, an apply handler and a dismissal handler. Keep preview navigation local to the dialog. Only an available card can call apply. Each painter consumes the same wheel layout or profile geometry and style key. The account feature exposes eligibility from the current validated session. Shell passes the permission to live tasting and private review without passing account data to artwork. Keep control, layout and geometry tests independent of the session service.

Before composing screens, confirm the session contract with real guest and account requests, compare every rendered ID and point with the pinned Classic fixture and verify keyboard behavior and sample isolation in the shared stories. Permanent typed stories must cover the gallery, preview and failures, every linked wheel and profile, and the composed live, private and public boundaries. Review them against the ten references above. Explain the intentional changes to family spans, inner rings and production controls. After the replacement passes repository and gateway checks, remove only the temporary entry and its exclusive files, then recheck the catalog.

## Risks / Trade-offs

- Crowded narrow families → compare every leaf and span with Classic at 320, 390 and 1440 px, with Czech diacritics and Ukrainian names. Keep the existing label fit and reduce ornament first.
- Artwork may imply a measurement → compare the full ordered points and actionable marks with Classic under every style. Exercise sparse and overlapping records and fallback to Classic on drawing failure.
- Enrollment and launch work share contracts → serialize the paths identified in the [proposal](proposal.md#impact). Use the actual integrated migration head and regenerated output. Keep shared frontend and backend integration under one owner per file.
- Exact response validators and mixed deployments → verify a coordinated server and client rollout against the candidate. A stale access response must never select premium artwork for another owner.

## Migration Plan

1. Test upgrade on populated data with all identities initially ungranted. Confirm account deletion, export handling where installed, unchanged keys, discovery and no writes on session reads.
2. Integrate the backend, generated pair and consumer together. Check both media types and previous client behavior before release. Leave all accounts on free access until an authorized operator explicitly grants one.
3. For rollback, restore the compatible client and API together. Leave the additive column intact to preserve grants. Do not reverse a populated migration without a recovery plan. Confirm Classic, saved results and public isolation after rollback.
