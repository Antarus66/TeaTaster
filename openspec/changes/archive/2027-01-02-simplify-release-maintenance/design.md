# Design

## Context

CloudFront enforces admission on every request. Polling observes that decision.
Today Update.apply passes fenced into replace, so each Lightsail wait also reads
CloudFront state and probes the public site. The viewer returns an empty 503.

## Goals / Non-Goals

Reduce repeated calls and explain downtime using the existing edge function.
Keep one service and the existing publication decision. The ten minutes are an
estimate. No second service, scheduled jobs, automatic refresh or uptime guarantee.

## Decisions

### Separate waiting from verification

Give replace separate ownership and full verification callbacks. Use locked
during every ten-second wait. Use fenced (locked plus closed gate verification
against the original source and ETag, including public denial) just before the
write and after exact active configuration readback, before success evidence.
Consolidate the duplicate stage check where these cover it. Preserve admission
verification for a no-op restore and all other stages. Keep bounded propagation
retries within a check. Exercise both callbacks with ordered fake calls before
integration. On ambiguity stop and use the existing recovery path.

### Serve the page at the point of denial

In viewer.js retain host, retired path, state validation and tester precedence.
Only a valid closed or unexpired private test state can select the page.
Allow public GET routes that explicitly accept HTML and are document requests
when fetch metadata is present. Exclude API, staff, assets and operational paths.
Keep the JSON probe at / empty. Preserve the existing denial headers except for
HTML UTF-8 content type. Do not fetch from the origin or embed request values.

Use fixed English, Ukrainian and Czech strings selected by supported browser
language preference (uk maps to ua, default en). Use a native GET form to /
with one fixed retry marker. It sends a new request even on repeated attempts,
drops the old query and allows a static status message on continued closure.
Ignore that marker for admission. Test reopening with the marker present.

### Selected design and ownership

[Desktop](review/maintenance-b-1440-en.png) · [Phone](review/maintenance-b-390-en.png)

Tea break revision 1, Pages/Prototypes/Maintenance, export B,
`pages-prototypes-maintenance--b`. Source checkout `explore/maintenance-page`,
under `frontend/stories/MaintenancePrototype/`. Keep
`MaintenancePrototype.stories.tsx`, `TeaBowl.tsx` and `preview.module.css`
until permanent Pages/Maintenance stories pass comparison. These files are
exclusive to the prototype. Its retry simulates the continued-closure state.

Keep the wordmark above centered green steaming cup artwork on paper, followed
by “Time for a tea break”, the tasting update message, green estimate, primary
Try again button and reserved status space. On phones scale the cup and heading,
wrap long translations and allow scrolling. Maintain visible focus, a 44px
button and readable status after retry.

The design system owns reusable illustration and token styles. Derive compact
inline SVG and CSS from those sources before composing the page. Match Heading
and Button with native semantics and local font fallbacks. For readability name
the document predicate. For predictable behavior use a pure renderer with a
typed locale union and retry boolean in the story adapter. Keep copy and layout
together for cohesion. Limit coupling by previewing the actual edge output
without shipping React or external assets. Navigation is the sole browser effect.

## Risks / Trade-offs

- Out-of-band gate changes can escape detection until the next boundary.
  Retain the original revision and block advancement on drift.
- Measure the assembled function including host and translations against the
  10 KB budget. Compact artwork and styles first. Block rollout if it cannot fit.
- Compare fallback typography on both sizes. Review visual differences explicitly.
- Record the reviewed release hash and previous viewer version for rollout.
  A separate authorized edge publication must verify denial and normal routing.
  Restore the previous viewer on failure. Image deployment alone cannot install it.
