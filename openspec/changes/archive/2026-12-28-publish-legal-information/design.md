# Public legal information

## Context

The shell and the public result have separate headers. SignInOptions serves both the guest chooser and tasting Details. Local storage covers language, cached wheel labels and tasting drafts. Session storage also holds the active tea panel.

## Goals / Non-Goals

Provide the approved public information in three languages before data collection. Keep the existing guest journey, direct provider buttons and guest draft lifecycle. No advertising or speculative consent banner.

## Decisions

### Published documents

Own dated public sources and a manifest under `docs/legal/`. Each record contains kind, version, locale, effectiveAt in UTC, immutable path, exact rendered content digest and whether fresh agreement is necessary. Map internal en, ua and cs to document languages en, uk and cs. Preserve original bytes and historical links. A new name or edit creates a new release. Resolve placeholders once with the approved profile. Fail publication for missing translations, broken links, unresolved sample fields, conflicting digests or unsafe markup.

The Compose builds use separate frontend and backend contexts. Generate identical, reviewed public manifest snapshots for each context before image builds. Include the rendered text in the frontend and the acceptance metadata in the backend. Check both snapshots against the source before build and against each other at release. A stale copy blocks release. Never widen the build context to include private inputs.

Serve static public documents at /legal, /privacy, /terms and /cookies. Use thin directory index routes under src/pages to stay under the direct-file limit. Keep the loader in the existing shared model layer and page composition in shell. Expose visual primitives through the design system. Pass document entries as data to avoid feature cycles. Support immutable version links with language and version. Use the same reviewed manifest for standalone pages, in-context dialogs and backend acceptance. Build-time content avoids two independent document stores. Direct visits remain usable without session success. Disable referrer transmission from private or shared contexts.

### Layout and ownership

Compose a shared legal link group, footer and scrollable paper reader before route work. Use Heading, Text, Link, Dialog and the current focus behavior. Provide close and Escape actions, return focus and retain draft, scroll and checkbox state. Link the reader from the left drawer, before both provider triggers, on guest and public pages and on the Account page. Keep footer content outside fixed tasting controls. Use the drawer where the workspace needs its full height.

Readability comes from named document kinds. Predictability requires the same resolved text on every surface. Cohesion keeps content and translations together. Coupling stays low through typed read-only manifest entries. The feature exposes only its reader and link group. The shell owns placement and navigation. Use narrow page adapters and small folders that comply with the seven-file rule. Keep common controls in the design system. Verify that long labels wrap in all three languages.

### Content and storage verification

Check controller, channels, applicable business identification, purposes and actual data flows against the approved inventory. Cover OAuth sources, access logs, private notes, sharing, draft recovery, suppliers, transfers, safeguards, retention, rights and complaints. Include deletion instructions and the risks of shared devices. Explain user content ownership and limited service permission, prohibited conduct, changes, suspension, disputes, mandatory rights, liability and separate paid orders. Publish no optional marketing promise.

Inventory every cookie and browser key, including duration, purpose and behavior on refusal. Verify the necessary-storage exception individually using [ÚOOÚ guidance](https://uoou.gov.cz/verejnost/qa-otazky-a-odpovedi/cookies). Remove unnecessary items. Keep optional storage off unless the user can first accept or refuse and later withdraw. No optional access is planned. Recheck unauthenticated, provider, shared and account sessions against the deployed origin. Keep optional consent independent of terms.

## Selected design

**Selected design.** The owner selected [A · One page](http://127.0.0.1:6049/?path=/story/pages-prototypes-launch--a), `pages-prototypes-launch--a`, revision 1. The left drawer leads to one account page. Legal links open a reader. Registration uses one terms checkbox. Deletion requires separate confirmation.

Source checkout `/Users/Andrii/Code/Pet/tea-taster` at `e1c6671` with local Czech work. Preserve these temporary sources until the combined review.

- `frontend/stories/LaunchPrototype.stories.tsx`
- `frontend/stories/LaunchPrototype/words.ts`
- `frontend/stories/LaunchPrototype/review.module.css`

State | Desktop | Phone
--- | --- | ---
EN policy | [1440 px](screenshots/a-en-1440-policy.png) | [390 px](screenshots/a-en-390-policy.png)
UA policy | [1440 px](screenshots/a-ua-1440-policy.png) | [390 px](screenshots/a-ua-390-policy.png)
CS policy | [1440 px](screenshots/a-cs-1440-policy.png) | [390 px](screenshots/a-cs-390-policy.png)

The preview uses synthetic names, dates, a sample initial and abbreviated documents. Its sign-out action simulates first registration. Its export and deletion buttons have no server effects. Preserve production provider controls, header and language switcher. Never publish preview identity or legal copy.

Use the real paper theme, shared controls and spacing. Match 1440 × 900 and 390 × 844. Reflow long Czech and Ukrainian labels. Maintain keyboard order, focus return and visible errors. Use the existing design system before any feature components. Add permanent typed stories with deterministic local data. Compare against these images before cleanup.

Keep the shared Launch story and its fixtures available for upcoming design changes. The [account review](../2026-12-28-implement-account-data-management/tasks.md#prototype-ownership) records the comparison with all three production replacements and the decision to retain the study.

## Risks / Trade-offs

- An operator or translation remains unverified → prevent public release while allowing fixture tests.
- A legal dialog can obscure the original task → test long content, keyboard navigation, offline errors and return to the exact trigger.

## Migration Plan

Publish the immutable manifest before its consumers. Verify all twelve current route-language pairs. Roll back the active pointer only to a compatible document set. Keep all previously accepted documents accessible.
