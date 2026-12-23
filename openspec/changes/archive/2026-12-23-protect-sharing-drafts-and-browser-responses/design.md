# Design

## Context

The current owner POST creates or returns a one-to-one ShareLink. Public serialization includes notes and the deletion filter allows links to revive. This supersedes the restore behavior in [architecture](../../../architecture.md) and the original sharing milestone. The browser keeps revisioned drafts in local storage. The production gateway gives /share/ its own cache and referrer rules.

## Goals / Non-Goals

Owners can withdraw future access, limit disclosure and remove local recovery data without losing saved tastings. Keep public review independent of sessions and draft storage. This change excludes remote device cleanup, encryption of browser storage, recalling downloaded copies, running staging checks and authorizing deployment.

## Decisions

### Selected drawer

Approved B revision 1, `pages-prototypes-privacy--b`, from Tea Taster checkout `/Users/Andrii/Code/Pet/tea-taster` at c5fe95a plus working changes. [English desktop](screenshots/privacy-b-en-1440.png) · [English phone](screenshots/privacy-b-en-390.png) · [Ukrainian desktop](screenshots/privacy-b-ua-1440.png) · [Ukrainian phone](screenshots/privacy-b-ua-390.png).

Reuse ArchiveDrawer, Heading, Text, Checkbox, Input, ActionRow and Button with shared rule and spacing tokens. Check scroll and focus in the design system first. The right drawer fills narrow screens and scrolls vertically. Replace Share in owner Details with Privacy. Place the disclosure, note checkbox, read-only URL and actions above a divider and local draft controls. Use the same draft section from private or guest draft navigation when no result is open. Keep it off public pages.

Opening only reads state. Confirm revoke and clear inline. Restore focus to the initiating or next valid action after confirmation, and to Privacy after dismissal. Show copying success only after clipboard success, leave the URL selectable on failure. Announce loading, failure, retry and empty states. Permanent typed stories must cover these, both locales, both sizes and the actual production composition. The temporary `frontend/stories/PrivacyPrototype.stories.tsx` simulates API, clipboard and persistence in memory. All exclusive helpers are inline. Preserve shared profileFixtures. Remove the prototype during Apply only after parity checks.

### One current grant

Extend /api/v1/tastings/{id}/share/ with owner-only GET (state, relative path when active, include_notes, opaque revision), POST (issue once, existing path preserved), PATCH (explicit boolean consent) and DELETE (revoke). Require normal session and CSRF protections on writes and private no-store on every response. Condition changes on the observed revision so stale requests cannot affect a replacement. A repeated delete with no current link is harmless. Reject a stale revision against an active replacement and refresh the drawer. Never issue on read. Default consent off, including on reissue.

Lock the active owned tasting before touching its link in every mutation, including trash. Delete the grant in the trash transaction. Restore never creates one. Use the existing random token generator for each new grant. Retaining a suspended row would permit accidental revival. Test races against PostgreSQL. Omit notes server-side unless enabled, preserve the remaining allowlist and revalidate on focus and page restoration. Keep unavailable responses indistinguishable and redact paths in logs.

### Recovery window

Extend the existing revisioned storage format with a last-edit instant for each ordinary draft. Initialize on creation or once during legacy migration. Advance only on successful edit persistence. At 30 × 24 hours or later, remove on the next local recovery pass before rendering. Exclude unresolved submissions until reconciled and explain any retained work. No background deletion is possible while the browser is closed.

Keep the default sign-out preference off per browser and member. After successful logout use the departing owner identifier captured before session reset. Hide private data even if cleanup fails. Never apply the preference to a guest or another account. Serialize removal with queued writes using the existing lock and revision checks. Invalidate outdated writers across tabs and reject mismatched revisions. Preserve newer edits on conflicts and allow retry. Manual deletion requires explicit confirmation. Keep preference and draft failures visible without leaking content.

### Browser policy

Own frontend headers at the production gateway. Explicitly apply a common header include with always in ordinary and share locations, accounting for local add_header inheritance. Check upstream duplicates, errors and static caching. Enforce frame-ancestors 'none' separately alongside DENY and nosniff. Start broader directives in Content-Security-Policy-Report-Only using a self baseline, object-src 'none', base-uri 'self' and explicit script, style, image, font, worker and connection sources derived from production traces. Inspect violations locally with sanitized browser diagnostics. Avoid raw report collection and third-party reporting.

Test Pages Router inline bootstrap and Emotion before selecting hashes or request nonces. Nonces may require dynamic rendering and compatible style insertion. Avoid blanket script exceptions. Document required sources and unresolved violations. Defer wider enforcement until compatibility and intended-host evidence are approved, retaining the enforced baseline throughout. See the [Next.js Pages Router guidance](https://nextjs.org/docs/pages/guides/content-security-policy) and [OWASP headers guidance](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html).

## Risks / Trade-offs

- Existing links lose note visibility. Explain opt-in and irreversible trash behavior before the relevant actions.
- Local storage remains readable to the same browser profile. A failed removal or unresolved save needs a clear warning. Device clock changes can affect expiry.
- Report-only resource rules detect violations without blocking them. Treat full enforcement as pending until verified.

## Migration Plan

First verify clients tolerate absent notes and contract fixtures cover inactive, active and stale states. Add consent defaulting false, remove grants on already trashed records and retain active URLs. Coordinate server cutover to prevent older serializers serving notes. Migrate local data under lock, preserving retry payloads. Validate headers independently against the production build. Integrate UI after API, storage and shared component checks. Keep deployment tasks 5.3 and 5.4 open.

For rollback disable public reads if the previous server could expose notes or resurrect access. Retain the schema and revocations, pause expiry if migration fails and preserve readable drafts. Deleted drafts cannot be restored by rollback. Revert wider CSP rules to report-only independently.
