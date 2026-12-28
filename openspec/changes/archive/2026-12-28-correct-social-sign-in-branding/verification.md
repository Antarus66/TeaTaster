# Social sign-in verification

## Selected design

On 28 December 2026 the permanent control was compared with the live
`pages-prototypes-social-sign-in--a` revision 1 before removal. See the [approved
captures](design.md#selected-design). The local review used a clean copy of
the frontend from `071ca55` with this change and the leaf favicon. Unrelated
work in the main checkout was excluded.

In Chromium with external traffic blocked, the entire row of buttons matched
the selected story pixel for pixel in all nine combinations of English,
Ukrainian and Czech at 1440 × 900, 390 × 844 and 320 × 568. The live preview crops matched the
approved files byte for byte. Across the complete dialogs, the permanent
versions differed from those crops only along the outer two pixels (12 pixels
on desktop and 506 on the phone). The tasting page behind the dialog and
the study's simulated selection feedback differ by design.
Verified the 40 px faces, 44 px targets, order, local decoding, tooltip bounds,
keyboard focus, touch, scroll access, Escape and restored focus. Pressing the
outer edge of every target selected the right provider by mouse and touch
in each language. Pressing kept the same artwork and border. Forced colors
preserved the marks and visible focus. With the artwork hidden, names and
keyboard activation targets remained accessible. These checks used simulated
input and forced colors in Chromium.

## Permanent catalog

From `frontend/`, run `npm run storybook` on port 6024.

- [Sign In](http://127.0.0.1:6024/?path=/story/molecules-provider-actions--sign-in),
  [Ukrainian Phone](http://127.0.0.1:6024/?path=/story/molecules-provider-actions--ukrainian-phone)
  and [Czech](http://127.0.0.1:6024/?path=/story/molecules-provider-actions--czech)
  check provider artwork, translated tooltips, focus and exactly one callback.
- [Guest Sign In](http://127.0.0.1:6024/?path=/story/pages-live-tasting--guest-sign-in),
  [Ukrainian](http://127.0.0.1:6024/?path=/story/pages-live-tasting--guest-sign-in-ukrainian)
  and [Czech](http://127.0.0.1:6024/?path=/story/pages-live-tasting--guest-sign-in-czech)
  check the notice links and dismissal.
- [Guest Details](http://127.0.0.1:6024/?path=/story/pages-live-tasting--guest-details),
  [Ukrainian](http://127.0.0.1:6024/?path=/story/pages-live-tasting--guest-details-ukrainian)
  and [Czech](http://127.0.0.1:6024/?path=/story/pages-live-tasting--guest-details-czech)
  check direct selection. [Guest Sign In Session Failure](http://127.0.0.1:6024/?path=/story/pages-live-tasting--guest-sign-in-session-failure)
  checks retry with Lemon still selected.
- [Palette](http://127.0.0.1:6024/?path=/story/foundations-tokens--palette)
  and [Overview](http://127.0.0.1:6024/?path=/story/foundations-tokens--overview)
  render the shared palette automatically. Both displayed the new
  `providerLine` swatch at `#747775` after `npm run tokens`.
- [Favicon](http://127.0.0.1:6024/?path=/story/foundations-favicon--light-and-dark)
  shows the selected leaf in four sizes on light and dark surfaces.

## Gateway

With the disposable Compose gateway on port 8389, mock OAuth enabled,
flags off and strict API validation, ran the following from `frontend/`.

```sh
BASE_URL=http://127.0.0.1:8389 MOCK_OAUTH=1 TEA_TEST_FLAGS=off \
  npx --no-install playwright test browser/account/{auth,providers,notices}.spec.js browser/tasting/save.spec.js
```

All 27 tests passed. They covered both entry points, one login request per
selection, success, cancellation, offline handling, draft retention and
explicit Save. The built app served all three provider marks from the same
origin with bytes matching the source files in both entry points. The
favicon matched the selected ICO and `/vercel.svg` returned 404. The test
database and gateway were removed after the run. No provider received a
real login.

## Implementation review

The design system owns `ProviderActions`, its artwork and outline token.
Account keeps the chooser, notices and login callback. Tasting keeps the
Details layout and draft. No route, API, feature flag, OAuth configuration,
translation or storage contract changed.

- **Readability.** One list names the providers in display order. Each
  button gets one translated action name for its tooltip and accessible label.
- **Predictability.** Each native button passes its stable ID once. The
  decorative face cannot introduce a second focus stop.
- **Cohesion.** Local artwork sits under `design-system/assets/providers`.
  The component owns placement and sizing. The palette owns the matching
  outline color. The favicon source and generator are independent.
- **Coupling.** Both surfaces reuse the shared control. It knows nothing
  about redirects, drafts, saving or provider SDKs.
- **TypeScript.** The immutable list still defines the `SignInProvider`
  union. The callback type is unchanged. Storybook uses typed metadata,
  story objects and callback assertions. No architecture exception was added.

## Checks before cleanup

Ran `npm run verify:frontend` including `npm run verify:design`. The first
lint pass caught an inline outline color. Added the semantic token and
pinned it in the palette test. The first swatch position moved existing
examples, so the final token follows `scrim`. Reviewed the two
[board 9 captures](../../../../frontend/verification/README.md#linux-visual-checks)
pixel by pixel before updating their digests. Only the new sample changed.

Architecture, formatting, types, 405 unit tests and 398 Storybook checks
passed. One board comparison stopped the combined run. Ran the board
suite again, the production build and the continuity checks separately.
All 19 boards, the build and coverage checks passed.

On macOS, board 18 sometimes differs at 917 pixels in x=25–30, y=255–461,
by one color level. Three of five initial repeats showed the variation.
In a controlled single-worker run, one of 20 comparisons on the unmodified
`071ca55` and one of 20 with this change produced the identical PNG.
Five Linux comparisons passed. Kept the board 18 image and all comparison
rules intact. A final full board run passed.

## Release limits

Browser checks used mock OAuth and Chromium. Real devices, screen readers,
provider terms, any required provider approval and live redirects remain
to be checked by the launch owner. See the [provider artwork review](../../../../docs/ip-audit.md#provider-artwork).
These local results do not authorize deployment.

## Final checkout

After removing the temporary story, `npm run verify:frontend` passed
in one run with 405 unit tests, 397 Storybook checks and all 19 boards.
The production build and coverage checks passed. The pinned Chromium
image on Linux x64 verified the reference checksums and all 19 boards
against the rebuilt static catalog. The gateway run again passed all
27 tests. See [cleanup and permanent story IDs](tasks.md#33-cleanup-record).
