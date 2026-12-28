# Proposal

## Why

Account and browser preferences compete with tasting destinations in the left drawer. A repeated Review terms action takes space from the tasting itself, while the review artwork sits apart from the documents it illustrates.

## What Changes

Use **A · Open spread**, revision 1 of `pages-prototypes-menu-and-terms--a`, explicitly selected during Explore. The [design and screenshots](design.md) preserve the decision.

- Put **Account → Settings → Sign out** together under the top-right profile icon. Keep the existing private one-page Account at `/account`. Leave Tasting history and My teas as the two member destinations on the left.
- Open a dedicated `/settings` page with Local drafts controls directly on the page. Guests reach Settings from the left drawer. Keep owner-only sharing and draft controls on saved results.
- Place compact **Operator, Privacy, Terms of use, Cookies** links at the bottom of the full-height drawer, reachable on short screens.
- Remove the persistent Review terms action from tasting. Members who defer mandatory renewal can return via Account or an explicit Save attempt without losing work. Agreement remains explicit and saving requires a separate action.
- Set the version, title and explanation opposite a paper panel. Put a wide terrace landscape with softly faded edges below the four links and above the agreement controls or Close. Stack the two columns on phones. Keep registration, mandatory review and informational reading distinct.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `frontend-compatibility` covers the drawer footer, profile destinations and direct browser draft settings.
- `terms-acceptance` covers full review presentation and safe return to deferred agreement from Account and tasting.

## Impact

The frontend shell owns navigation and Settings composition. Account owns Profile, registration and renewal. Tasting retains draft ownership and submission. Sharing supplies reusable draft controls. Use the existing design system and legal reader, extending shared presentations first. Add permanent Storybook, frontend verification and gateway coverage across English, Ukrainian and Czech. Existing sign-in, document URLs, account rights, draft storage, API contracts and server enforcement stay unchanged.

**Parallel implementation.** No outstanding change is a hard prerequisite. This change owns the navigation and review edits in `frontend/src/features/{shell,account}`, the new settings route, the tasting Save handoff, shared presentation and matching tests. Shared components and callbacks precede the screens. Serialize common files as follows.

- `implement-account-data-management` owns account rights. Its older three-row drawer delta conflicts with this selection. Sync its drawer requirement first and this replacement last. Preserve the admin-only shortcut in concurrent Profile work.
- `dismiss-informational-terms` owns non-blocking notifications, their reader and dismissal persistence. Coordinate `RegistrationGate`, session presentation, translations and tests. This change owns the full review and deferred mandatory return.
- `publish-legal-information` owns document releases and reader behavior. `complete-sharing-privacy` owns saved-result Privacy. Reuse those contracts and sequence edits to LegalLinks and draft controls with their owners.
- Merge the concurrent admin shortcut edits to ProfileMenu, navigation styles, translations, Member Drawer stories and menu tests before changing those files. Preserve the workspace behavior from the archived `add-flowing-hues-wheel` change. Coordinate sign-in checks with `complete-production-authentication` and the Account selector in `testing/deployment/free-journey.cjs` with `verify-public-launch-readiness`. Independent backend and deployment work can continue.
