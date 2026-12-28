# Design

## Context

RegistrationGate currently replaces the page for a notice and forgets the local deferral on remount. A terms receipt must remain immutable. The account page bypass for existing members stays available.

## Goals / Non-Goals

Remember dismissal across devices, keep the draft mounted, and keep public routes session-free. Preserve required registration and renewal, document publication and all access rules.

## Decisions

- Selected `pages-prototypes-terms-update--b`, B · Corner note, revision 1. Compare [desktop](preview/b1440en.png), [phone](preview/b390en.png), [Ukrainian desktop](preview/b1440ua.png) and [Ukrainian phone](preview/b390ua.png). The lower-right note has an optional reader link and a labeled X. On phones reserve a row below Save. Avoid automatic focus, timeout or agreement. Escape returns focus from the reader.
- Source checkout `/Users/Andrii/Code/Pet/tea-taster`. Keep `frontend/stories/TermsUpdatePrototype.stories.tsx` and its sole helper `TermsUpdatePrototype/notice.module.css` until verified against permanent stories. Reuse shared legal rendering, link and icon controls in the design system first. Test the enabled, dismissed, failed and mandatory states.
- Django accounts.terms owns a user/version unique record with cascade deletion. Offer an authenticated CSRF-protected POST to account/terms/dismissals/ for an informational release, under the user and session locks. Check the version and decision again. A replay returns 204. A stale or ineligible request cannot write. Only GET v2_terms reflects dismissed state. Never change acceptance or grant permissions.
- Keep the versioned dismissal separate from the acceptance service. Regenerate the negotiated control and operation types. Narrow the response in the account owner. Keep display logic readable with separate mandatory and informational surfaces, use stable page children to preserve edits, colocate request state with the account flow and avoid coupling tasting to legal policy. Preserve the gate on registration and mandatory changes. Handle failed member reads with a retry outside the mandatory screen.

## Risks / Trade-offs

A floating note occupies part of the desktop sidebar until closed. Check crowded controls and smaller heights. Scope late responses by account and version. Keep retries explicit on failure. Deploy the additive migration before serving requests. Roll back application code first and keep all receipts and dismissal data.
