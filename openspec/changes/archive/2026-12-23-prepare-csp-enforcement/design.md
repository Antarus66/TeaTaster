# Design

## Context

The [December rehearsal](../2026-12-23-protect-sharing-drafts-and-browser-responses/verification.md) counted 69 report-only style-src-elem events per run. It did not identify 69 distinct sources. [privacy.cjs](../../../../testing/deployment/privacy.cjs) currently allows both style directives. [privacy.py](../../../../testing/deployment/privacy.py) tests a header switch, rolls back, then launches Chromium. That sequence cannot prove a usable enforced application.

The Pages Router wraps pages in [TeaThemeProvider](../../../../frontend/design-system/theme.tsx) without a custom Emotion cache. The existing local build snapshot contains 11 style[data-emotion] tags on the home page and none in the initial share shell. Its 404 and 500 pages each contain those 11 tags, another style element and five style attributes. Recheck a clean production build before assigning causes. Inspect style insertion after hydration, portals and route changes separately.

## Goals / Non-Goals

Eliminate expected application violations under the full resource policy, preserve rendering and prove safe rollback on disposable infrastructure. Keep the existing design, API contracts, OAuth flow and independent framing policy. Exclude a router migration, global CSS rewrite, external reporting service, real staging checks and live activation.

## Decisions

### Establish the evidence first

Replace the style exception in the harness with per-document observations installed before navigation. Distinguish initial HTML, hydration, overlays, navigation and error responses. Count only known directive, disposition, phase and page-class labels. Inspect generated tags and computed styles locally without exporting markup. Keep CSS text, URLs, source files, policy strings, nonces, cookies, personal data and report bodies out of logs, traces and artifacts. Unknown categories fail with a fixed message.

Exercise a separate controlled fixture in each mode using harmless local CSS markers. Check observable styling and expected violation events for missing, foreign and matching nonces and a literal style attribute. Require an acknowledged listener and drain events before navigation or teardown. Keep controls out of the zero-violation application count. A missing listener or missed control fails the test.

### One nonce per HTML document

Use the trusted Next.js server to generate at least 128 random bits encoded as base64 for each HTML render requiring inline styles. Use request-time rendering for these routes, explicitly opting out of automatic static HTML optimization. A custom document alone is insufficient. Verify the build manifest, network responses and parallel requests. Account for the server cost using before/after HTML latency and cache measurements. See the [Pages Router CSP guide](https://nextjs.org/docs/pages/guides/content-security-policy) and [custom App guidance](https://nextjs.org/docs/pages/building-your-application/routing/custom-app).

Pass the same value to the document head, server-side style renderer and the initial browser cache. Use a request-local Emotion cache on the server and one cache per browser document above the existing shared theme. Declare directly imported Emotion dependencies and update the lockfile. Preserve insertion order, hydration and styles created in portals. Carry the nonce through the framework's document marker for client route CSS. Verify the installed Next version's data-n-css handling. Avoid putting the nonce in route JSON, persistent storage, public config or global server state. Never replace the cache with a later data response. Keep public share pages outside session and draft providers. See [Emotion cache options](https://emotion.sh/docs/@emotion/cache).

Static hashes would require a stable inventory for runtime-generated CSS. A nonce can cover trusted dynamic style elements. Do not blanket-tag styles after insertion, rewrite arbitrary HTML or take nonce values from incoming requests. Keep optimized static errors free of inline requirements using external CSS and the same visual treatment. Include gateway-generated errors in the inventory and provide self-hosted, style-safe responses where required, preserving status and headers.

### Preserve the gateway boundary

Keep Nginx as the sole browser policy writer. The renderer returns a private response header, X-Tea-Style-Nonce, only for nonce-bearing HTML. Strip inbound copies and security-policy override headers before proxying. Keep existing forwarded-header settings intact. Validate the single upstream value against the fixed encoding and length, hide the internal header downstream and ignore upstream CSP headers as today. Match policy and HTML from the same response. Missing, duplicate or invalid values yield only the self stylesheet baseline, fail readiness tests for dynamic pages and never enable an inline exception.

Keep [browser.conf](../../../../deployment/gateway/browser.conf) shared across normal, redirect and share handling. Retain the enforced frame-ancestors 'none' header. Compose one separate resource policy using the current source list with style-src and style-src-elem limited to self and the validated nonce when present, plus style-src-attr 'none'. Keep script-src 'self', object-src 'none', base-uri, font, image, worker and connection restrictions. Reject unsafe-inline, unsafe-eval, wildcards, extra origins and externally controlled switches. Do not let a nonce authorize scripts. Serve nonce-bearing HTML private, no-store without reusable validators or 304 mismatches. Leave hashed static assets immutable and preserve share no-referrer and private, no-store even on failures.

Use one versioned gateway policy template with an explicit report-only default and a reviewed enforcement selection. Reject unknown modes during configuration checks. Build or render both variants from the same restrictions. Verify effective headers through the real loopback gateway, including normalized policy equality, independently enforced framing and the absence of leaked internal headers. Use a versioned gateway artifact or validated deployment setting covered by the existing release fingerprint. Keep legacy production configuration valid in report-only mode.

### Treat attributes separately

A style nonce cannot authorize literal style attributes. Inventory actual blocked writes before changing JSX. Move static declarations to shared classes using semantic tokens. Preserve necessary dynamic colors, measurements and positions through supported direct style property updates where verified. Inspect Material UI overlays, Emotion global styles, framework routing, wheel labels, scene sizing and error pages. Avoid string style injection. If a library requires a broader allowance, record the blocker and keep enforcement off. See [Material UI guidance](https://mui.com/material-ui/guides/content-security-policy/) and [MDN on style attributes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/style-src-attr).

Reuse the shared design system before route work. Keep typed permanent stories aligned with any affected states. Compare desktop and phone layouts in English and Ukrainian. Storybook verifies visual parity. The production HTTPS harness verifies CSP.

## Risks / Trade-offs

- Request-time rendering may increase latency. Measure it and preserve static asset caching. Avoid a shared HTML cache for nonce-bearing documents.
- A clean console can hide missed events or broken styling. Require positive controls, computed-style assertions, usable focus and successful navigation across fresh and client-side loads.
- The current browser fixture blocks external requests. Use deterministic allowed-origin avatar fixtures locally and leave actual redirect destinations and live provider evidence pending.

## Migration Plan

1. Freeze the renderer and gateway interface with fixtures before parallel work. Keep the candidate report-only while preparing trusted styles and validating the fallback. Coordinate the renderer and gateway versions.
2. On disposable TLS infrastructure run the full browser matrix in report-only, then enforced mode, then roll back and recheck. Verify new loads and navigation in an already open document. No production mode change occurs in Apply.
3. Record sanitized local results and remaining issues in finding 5. Before any future promotion require evidence for the intended host, exact release candidate and policy version, successful provider and visual checks, and operator approval under the existing deployment process. Leave staging tasks 5.3 and 5.4 unchecked.
4. For rollback restore the report-only resource header independently, keep nonce support and baseline headers and verify a fresh load. Existing documents retain their original CSP until reloaded. Retain compatible assets for active tabs and invalidate outdated release evidence.
