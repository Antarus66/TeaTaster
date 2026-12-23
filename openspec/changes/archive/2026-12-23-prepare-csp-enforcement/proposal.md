# Proposal

## Why

[Finding 5](../../../../security_best_practices_report.md#5-production-browser-headers) remains open for full enforcement. The [last production rehearsal](../2026-12-23-protect-sharing-drafts-and-browser-responses/verification.md) recorded 69 report-only `style-src-elem` events per run, and the browser test currently accepts style violations.

## What Changes

- Authorize trusted server and client style elements with a fresh nonce per HTML document. Preserve same-origin stylesheets and eliminate incompatible inline style attributes without enabling unrestricted inline styles or scripts.
- Keep the wider Content Security Policy (CSP) report-only by default and the framing ban enforced. Make the same resource policy testable under enforcement in disposable production builds, with a reversible switch and no client-controlled policy selection.
- Require zero unexpected violations during normal journeys in both modes. Verify that deliberately unauthorized styles are detected in report-only mode and blocked under enforcement. Collect only sanitized counts.
- Preserve appearance and behavior across the shared design system, sign-in, tasting, privacy controls, anonymous review and error responses. Keep actual staging, live enforcement and public rollout outside this change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `application-platform` — Extend frontend response protections with document-specific style authorization, verification in both policy modes, safe diagnostics and rollback requirements.

## Impact

Next.js Pages Router HTML that needs a nonce moves from static generation to request-time rendering. Assess latency and cache effects. Keep immutable asset caching, private share handling and API contracts intact. No visual or interaction redesign is proposed. Reuse shared controls and tokens, verify permanent stories in both languages and sizes and run the real production browser checks.

**Parallel implementation.** No outstanding change is a prerequisite. The archived sharing change supplied the baseline headers and local rehearsal. This change owns frontend document rendering, Emotion cache integration, browser policy composition in `deployment/gateway/`, CSP tests in `testing/deployment/` and related documentation. Agree on the document-to-gateway contract first. Frontend and gateway work can then proceed independently against fixtures. Serialize edits to shared gateway files, release evidence and the runbook with `harden-production-deployment`, which retains ingress, operational controls and pending staging tasks 5.3 and 5.4. Exercise the wheel from `extend-selected-wheel-segments` without changing its geometry or reference images.
