# Shared link protection

## Context

ShareLink already issues a random token and stores note visibility. Sharing services change the revision while holding the tasting lock. The gateway already sets no-store and no-referrer on share pages. The specification currently reserves all revocation to the owner.

## Goals / Non-Goals

Add narrowly scoped administrative withdrawal and verify public delivery end to end. Preserve private defaults, owner controls, archived results and link behavior. No public report feature without a confirmed duty.

## Decisions

### Administrative authority

Use a restricted management command with the existing staff authorization boundary. Require an authenticated and authorized administrator and a specific tasting and grant revision. Bind the acting identity to the trusted execution context. A supplied username alone grants nothing. Use internal identifiers rather than tokens on the command line. Require explicit confirmation. No new public endpoint or admin page.

Lock the identified tasting inside a transaction. Compare the active grant and expected revision. Reuse the locked withdrawal service, persist the new revision once and record the recovery event where the journal is available. Preserve the tasting, notes and unrelated grants. A stale retry cannot revoke a replacement. Keep operational evidence to outcome, timestamp and opaque reference. Only owners still issue links or change note visibility.

### Public boundary

Check GET /share/{token} and GET /api/v2/public/tastings/{token}/ through the gateway. Apply X-Robots-Tag noindex, no-store and no-referrer consistently, including unavailable and error paths. Reuse the browser header include so an added header does not mask other inherited protections. Keep ordinary pages and static cache policies unchanged. Inspect logs from gateway to application with synthetic token and notes markers. A noindex directive is never an access control.

Follow the active detail's sharing link to GET /api/v2/tastings/{id}/sharing/. Submit the offered enable-sharing, change-note-consent or disable-sharing action with exactly one boolean, CSRF, unchanged Accept and the reviewed strong If-Match. Require 200 with fresh state and ETag. New links exclude notes by default. Never use X-Share-Revision. Cover missing 428, stale 412, invalid 400, invalid transitions 409 and concealed foreign targets 404. Refresh after conflicts and wait for a new decision. An administrative withdrawal must invalidate prior owner proofs.

Read public bookmarks without credentials or session discovery. Verify both media omit private fields and controls, including after note changes. Withdrawn, replaced and unknown links share a 404. Trash revokes the grant and restore stays private. Keep existing product operations unchanged.

### Applicability of reporting

For 8.14 require a documented operator determination about the actual service and applicable law, including [DSA Articles 3 and 16–17](https://eur-lex.europa.eu/eli/reg/2022/2065). A shared link alone does not establish the conclusion. If no duty applies, omit reporting. If unresolved, mark the release decision pending. If required, use the minimum compliant electronic channel, required notices, acknowledgement, review and decision handling. Verify the exact obligations before release. Route any newly required visible interaction through the design selection process. Keep the approved administrator operation independent.

## Risks / Trade-offs

- A token can escape through a failing request → assert redaction with success, failure and redirect fixtures.
- A replacement grant might be disabled accidentally → check the revision after acquiring the lock.

## Migration Plan

Deploy and test header rules and withdrawal independently. Roll back command access if needed. Keep revoked grants invalid and retain the strongest verified privacy headers.
