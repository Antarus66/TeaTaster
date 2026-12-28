# Design

## Context

See the [proposal](proposal.md), [navigation and settings requirements](specs/frontend-compatibility/spec.md) and [review requirements](specs/terms-acceptance/spec.md). In the current checkout, `Header` links to Account and opens the draft-only variant of `Privacy`. The latter also serves saved results. `RegistrationGate` bypasses an existing member's Account page, replaces other content during review and prepends a quiet Review terms button after deferral. `Registration` shows the terraces beside the title and repeats the document group in its footer. The server requires affirmative agreement for registration and required renewal. The persistent workspace button is a client navigation choice.

### Approved reference

**A · Open spread**, revision 1, story `pages-prototypes-menu-and-terms--a`. These captures are the visual reference for Apply, independent of the running catalog.

| State | Desktop · 1440 × 900 | Phone · 390 × 844 |
| --- | --- | --- |
| Profile over tasting | [Profile](preview/profile-desktop.png) | [Profile](preview/profile-phone.png) |
| Drawer and legal footer | [Drawer](preview/drawer-desktop.png) | [Drawer](preview/drawer-phone.png) |
| Local drafts | [Settings](preview/settings-desktop.png) | [Settings](preview/settings-phone.png) |
| Required review | [Agreement](preview/review-desktop.png) | [English](preview/review-phone.png) · [Ukrainian](preview/review-ukrainian.png) · [Czech](preview/review-czech.png) |
| Informational full view | [Close](preview/close-desktop.png) | [Close](preview/close-phone.png) |
| Unobstructed tasting | [Workspace](preview/tasting-desktop.png) | [Workspace](preview/tasting-phone.png) |

Source checkout `/Users/Andrii/Code/Pet/tea-taster`. Explore captured revision 1 as a local study on `1882046`. The supplemental desktop Profile, drawer and tasting views use the same export with `start=current` on `320c7cb`. Background wheel content follows the fixture. The approved scope concerns the menus and terms, with no change to the wheel.

The temporary entry is `frontend/stories/MenuAndTermsPrototype.stories.tsx`. Its exclusive files in `frontend/stories/MenuAndTermsPrototype/` are `model.ts`, `Navigation.tsx`, `Pages.tsx`, `Study.tsx` and `study.module.css`. The six start states are required, notice, registration, current, guest and unavailable. Draft fixtures are available, pending, empty and unavailable. The study simulates identity, history, navigation, sign-out, draft edits and submission. It cannot verify authentication, storage, acceptance or save behavior. Never ship its submit interception or fixture values. Keep this export until the [final cleanup task](tasks.md) passes. Retain the shared tasting and review fixtures, other studies and this evidence.

## Goals / Non-Goals

**Goals**

Make member and guest routes discoverable, preserve the current draft across the new paths and retain an explicit way back to mandatory review. Keep a single source for each draft and legal operation across responsive presentations.

**Non-goals**

Leave account details, export, the separate deletion confirmation, OAuth return rules, grants, wheel data, terms text and acceptance policy intact. No backend, schema, API type, storage format, flag or new library changes. No new public navigation on shared results or standalone notices. Informational notification delivery and cross-device dismissal belong to `dismiss-informational-terms`.

## Decisions

### 1. Build the common presentation first

Use the design system's Menu, MenuItem, Drawer, NavigationItem, Panel, Heading, Icon, Button, Checkbox, Alert and tokenized states. Add the common introduction and panel layout as a small template shared by review and Settings. Provide slots for the introduction, panel content and optional attribution. Keep route actions and data in their owning features. This keeps both screens aligned without duplicating the study's CSS.

- At desktop width center a spread up to 944 CSS px wide. Give the panel roughly 61% of the space left after the gap. Lead the introduction with a leaf and muted version or This browser, then one heading and any explanation. At about 820 px stack in source order. On narrow phones use full-width primary actions and vertical scrolling, including the footer. Preserve 44 px targets, focus rings, zoom and safe-area clearance.
- Extend `LegalLinks` with compact drawer and panel layouts using the existing order, localized versions, reader dialog, focus return and real link targets. Keep the existing default presentation for sign-in and public pages. Reuse `LegalFooter` attribution separately on review to avoid repeating the links. Wrap long labels, including a two-column arrangement for narrow Ukrainian and Czech panels.
- Use the existing decorative `Landscape` terraces scene once, extending its shared fade treatment. Span the panel nearly edge to edge. Combine the existing vertical fade with a horizontal fade over roughly the outer 13% on each side. Keep the middle sharp. Use paper-colored gradients as a fallback if masking is unavailable. Leave links and choices outside the fade and the graphic outside the focus and accessibility order.
- Use semantic tokens and local CSS Modules for layout. Keep shared rules in the system and preserve existing default consumers. Update the component API and typed examples first. If a token is genuinely missing, generate its CSS with `npm run tokens` and update Foundations. Verify default and compact legal rendering, the shared spread and landscape at desktop and phone sizes before composing pages.

### 2. Route through the shell, keep member identity in account

`features/shell` keeps `Header`, the configured brand, language controls and tasting tabs. Replace the member Account row and global draft drawer trigger with the two library rows. Keep the existing full-height 300 px drawer, flex its inner column and use automatic space above the divided two-by-two legal group. This avoids fixed positioning over content on short screens. Preserve focus containment, close, Escape, backdrop and scroll restoration, including after a nested reader closes.

`features/account` keeps `LoginControls` and `ProfileMenu`. The 248 px popover keeps its non-interactive identity header, anchor and long-name wrapping. Use real route destinations, current-page semantics and client navigation for Account and Settings, then a divider and Sign out. Skip identity during arrow navigation and restore focus on dismissal. A route change closes the overlay and moves focus to the destination. The study shows a regular member. For administrators, assume the existing role-restricted Administration shortcut to `/admin/tea/wheel/availability/` goes above Account.

Guests enter Settings after Home and Start in the drawer because they have no profile button. Hide private actions during resolution and retain session retry on failure. A pending applicant keeps registration constraints, guest work and no member privileges. Keep the one-page `AccountPage` and its data-rights bypass. Supply a contextual action above the panel for mandatory review, or Back to tasting for a resumable draft and Home otherwise. Resolve return destinations internally, never from an arbitrary redirect parameter.

### 3. Compose Settings from existing owner-scoped operations

A thin Pages Router entry at `src/pages/settings/index.tsx` renders the shell's Settings view inside the existing session and draft scopes. Ordinary navigation and reload use `/settings`. Include the same view in the loaded shell so offline entry from home or tasting can show it in place without fetching a route chunk. Restore the source on return when offline. A route prefetch alone can miss the first disconnected visit. Keep this fallback session-local and clear it on navigation, logout and owner change. Test both a fresh online deep link and a disconnected first visit from an already loaded screen.

Use the shell's existing `useDraft`, `preference`, `clear(expected)` and `resume` bindings. Derive loading, unavailable, empty, pending and available explicitly. Surface the existing storage recovery path on failure. Preserve conflict resolution when two drafts need a choice. Back to tasting resumes the same draft, including a locked retry. With no draft return Home, avoiding the workspace's automatic new start. Preserve only eligible guest access while registration is pending. Local settings cannot satisfy renewal or authorize a private operation.

Extract the existing draft section and confirmation behavior from `PrivacyDrawer` into a reusable, typed sharing export consumed by the shell. Keep the draft model and storage in tasting. The control accepts status, an optional member preference reader/writer, an asynchronous clear operation and recovery handlers. Bind removal to the confirmed owner and exact draft revision. Reject stale actions, suppress duplicate submissions and restore focus to Clear or the updated status. A failed operation retains its error and retry path. Reuse it inside saved-result Privacy with existing busy state, grant controls and focus handling. Settings never requests a grant. This avoids a second storage implementation and a nested drawer. Give the extracted unit its own directory because the current drawer directory already has seven files.

### 4. Keep one review decision across navigation

Keep account discovery above the part of `Layout` that changes with the route, inside the existing session scope. Expose a narrow account hook for the current review state and a request to reopen it. The gate can show ordinary content, required review, or a permitted account/settings page. Scope deferral in memory to the current identity and reviewed version. Persist across client navigation for that identity and version only. Ignore obsolete responses and clear stale choices on owner, document or language change. A full reload can rediscover the decision. Avoid a hidden button or CSS-only removal, which would leave no explicit way back.

| State | Presentation and action |
| --- | --- |
| Registration | Show the review spread, Create account and Cancel. Cancel uses the existing pending-session exit. Preserve guest work and the existing post-sign-in conflict flow. |
| Required or missing receipt | Show the spread with an unchecked choice, Accept terms and Continue without accepting. Permit Account, Settings, documents and sign-out. Account can explicitly show review again even though the usual account route bypasses it. |
| Deferred | Render the workspace without the extra Review terms control or a blank row. Account or a valid Save or Retry can request review. Return to the same draft when present, otherwise Home. |
| Current | Keep the requested page, normal validation and submission. |
| Informational | The full view, when displayed, offers only Close under the image. No later prompt or acceptance. With the separate notification change present, let it deliver the non-blocking update and its reader. Never add a second automatic full view. Closing the full view or document reader does not persist notification dismissal. |
| Checking, unavailable or stale | Preserve permitted local work and account access. For an offered but unverifiable decision provide retry or existing manifest reload. Disable agreement while unverified. A changed release requires a fresh unchecked choice. Keep the separate notification's recoverable read failures non-blocking. |

Use the session's offered terms relation and existing `reviewTerms`, `reviewedDocument` and `acceptTerms` services. The version comes from the matched review and manifest. Retain digest, path, locale, explicit checkbox, CSRF, duplicate protection, stale 409 refresh, confirmation and session rediscovery. Never infer a decision from absence of a link, a generic 403, reading a notice or leaving the page. Preserve the existing normal path when the resolved session offers no review.

The `new-degustation` entry adapts account state into a typed submission guard for `LiveWorkspace`, `Save` and `useSaveSubmission`. Keep it synchronous for a resolved decision, with explicit outcomes for proceed, review or waiting. Apply it after offline and local form checks and before `saveTasting` can lock, create or send anything. Cover retries as well as fresh submissions. Pending discovery of an offered requirement must resolve or offer retry before a protected save. Keep existing error handling if the service rejects a previously valid write. Never replay a submit after review. Keep edits in the existing owner-keyed `Drafts` scope and preserve the exact pending bytes. No other write gains an exemption.

### 5. Boundaries and verification

- **Readability** — use named review modes and draft states. Keep menu rows, the shared spread and the workflow decisions separate.
- **Predictability** — use explicit actions for acceptance, draft clearing, retry and submission. Reads, language changes and navigation have no consent or save side effects.
- **Cohesion** — colocate production units, dedicated stories, CSS and tests with their owner. Keep grouped shell and tasting journeys in `frontend/stories`. Observe the seven-file rule.
- **Coupling** — the shell uses existing feature public entries. Pages pass typed callbacks across features. Tasting never imports account or shell. Design-system components take content and presentation props only.
- **TypeScript review** — use literal unions, explicit type imports and promise outputs, narrow errors from unknown and avoid casts around session or document evidence. Follow `@/` and `@stories/` boundaries. Cancel obsolete effects and guard delayed updates by owner, source and version. Test the guard and draft control contracts before dependent screens.

Permanent coverage belongs in Templates/Legal, Pages/History (Drawer and Profile), Pages/Member Drawer, Pages/Settings, Pages/Privacy, Pages/Account, Account/Registration and Pages/Live tasting. Include shared component states, real production compositions and deterministic fixtures. Compare against the table above in English, Ukrainian and Czech, including 320 × 568, zoom, focus, errors and empty states. Use the [verification guide](../../../../frontend/verification/README.md) for the drawer and profile boards, continuity inventory and gateway checks. Prototype results establish visual intent only. See the [completed local verification](verification.md#merge-and-prototype-cleanup).

## Risks / Trade-offs

- A prior change restores the third drawer row → serialize the conflicting requirement with `implement-account-data-management` and sync this delta last. Preserve its one-page rights contract.
- Parallel edits overwrite an admin shortcut, translations or notification handling → use one writer per shared file, integrate against the current tree and exercise all roles and both review paths together.
- A disconnected route transition loses in-memory edits → keep the loaded view and owner scope available and test disconnection before the first Settings visit.
- The prototype's fixtures hide failures → verify actual draft locks, session changes, reader focus, independent consent and explicit Save through the local gateway.

## Migration Plan

Ship the frontend route, menus and review behavior together after the checks in [tasks](tasks.md). No data migration is needed. Roll back the frontend bundle and route together while retaining compatible admin and informational notice work. Draft records, receipts, grants and legal releases remain untouched.
