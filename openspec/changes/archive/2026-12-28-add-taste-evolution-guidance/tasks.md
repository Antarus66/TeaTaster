# Tasks

## 1. Shared geometry and guidance

Complete the shared contract and rendering before the dependent live checks.

- [x] 1.1 Add a typed placement option to profileGeometry. In profile-geometry.test.ts assert height zero for the live unnumbered layer and infusion 1, including points and contour vertices. Verify undefined session numbering, unchanged radii and angles, later heights, gaps and existing review placement.
- [x] 1.2 Pass live context through ProfileWorkspace and ProfileScene to useStage. In ProfileScene.test.tsx check both starting layers and their hit targets through transitions, rotation, zoom and reset. Verify the untracked layer has no numbered controls.
- [x] 1.3 Add localized guidance in English, Ukrainian and Czech. Test typed selection from live mode, tracking and unfiltered groups for zero, one, sparse and multiple infusions.
- [x] 1.4 Connect ProfileWorkspace to ProfileScene with optional guidance. Reuse shared Text and semantic tokens. Test settled 3D visibility, polite announcements, unchanged focus and camera controls. Document both placement and guidance contracts.
- [x] 1.5 Add and verify typed ProfileScene stories for both ground-level states and the raised second infusion without guidance before starting group 2.

## 2. Live coverage

After group 1, story and gateway work can run independently in frontend/stories/tasting and frontend/browser.

- [x] 2.1 Add permanent live stories and inspect with npm run storybook. Compare wheel alignment and captions against the approved ground-level captures in design.md on phone and desktop. Inspect English and Ukrainian, Czech wrapping and keyboard navigation.
- [x] 2.2 Exercise the gateway journey from tracking off through infusion 1, empty infusion 2, its first choice and removal. Verify no vertical jump between the two starting profiles, infusion 2 stays raised when filtered alone, and removing its last choice restores the caption. Check traces, rotation, zoom, tab changes, empty drafts and unchanged owner and public reviews.

## 3. Integration and handoff

Combine both coverage paths before cleanup.

- [x] 3.1 From frontend run npm run verify:design and npm run verify:frontend including architecture checks. Review visual differences and rerun affected gateway journeys. Record owner, boundaries, four quality decisions, TypeScript review, results and gaps.
- [x] 3.2 After production verification remove only frontend/stories/InfusionHintPrototype.stories.tsx. Rebuild and recheck the catalog, confirm the temporary ID is absent and permanent stories pass, and record results.

## Implementation review

Checkout `/Users/Andrii/Code/Pet/tea-taster`. The live tasting supplies the recorded groups. No API, draft format, persistence, vendor, token or feature flag changes.

- **Readability.** `src/design-system/labels/profile.ts` selects one of two locale keys from the mode and complete profile. The English, Ukrainian and Czech strings live in `src/shared/i18n/locales`.
- **Predictability.** `src/shared/models/profile/geometry/index.ts` keeps the raised default for unnumbered reviews. Only live sessions use the wheel plane. Numbered heights ignore focus, filtering and camera state.
- **Cohesion.** `ProfileWorkspace` owns the live context. `ProfileScene` owns visibility, polite status, styling and camera alignment. Its existing stage controls and markers share one projection, so they remain in the same scene. The placement decision stays with geometry to keep contours and hit targets together.
- **Coupling.** The scene consumes shared profile types and Text. It does not import draft state. The browser checks in `browser/profile/profile-live.spec.js` and `profile-parity.spec.js` assert the distinct live and saved placements, identical top-down pixels and matching saved, reopened and public views.
- **TypeScript.** `src/shared/types/profile.ts` constrains the optional mode and caption keys. `useStage` includes placement in its memo dependencies. The caption requires no observer or effect. The existing canvas context cast stays in the test mock only. No new suppressions or architecture exemptions.

### Verification evidence

- Permanent stories under `organisms-profile-scene--` are `live-session`, `live-first-infusion` and `live-second-infusion`. Under `pages-live-tasting--` they are `session-tower` and `first-infusion-tower`.
- The two live stories matched the approved captures at 390 × 840 and 1280 × 840 in English and Ukrainian with zero RGB differences. Czech and keyboard inspection passed at both sizes. Ukrainian captions also fit 320 × 568, 740 × 360 and 768 × 1024. The filtered second infusion remained elevated without a caption.
- Two runs of the isolated mock OAuth gateway passed all 13 profile live, parity and review journeys. The live journey covers assigning a session to infusion 1, an empty second group, adding and removing its last pick, tracing, filtering, zoom, reset and the empty draft.
- Before cleanup, the full checkout passed `npm run verify:frontend` with Node 24, `VITEST_MAX_WORKERS=1` and `TEA_PARALLEL_CATALOG=1`. All 40 architecture tests, 540 unit tests, 518 catalog checks and 19 board comparisons passed, followed by the production build and continuity checks. The browser inventory contained 155 journeys. Only the affected journeys above were exercised.
- Architecture reported 161 warnings and no errors. The 51-line geometry function keeps the existing coordinate rules together. The workspace and stage share one projection lifecycle. No new layout subsystem or policy exception was needed.
- Earlier attempts hit timeouts, including the architecture formatter and style tests. An isolated copy lacked repository fixtures, so the final run used the full checkout. The first complete standalone design catalog reported two sign-in tooltip contrast failures. Both passed on focused retry and in the full frontend run. Diagnostic board runs varied at the left paper edge and in the crowded tray. The pre-cleanup full run passed every board with the original references, thresholds and time limits.
- After the visual comparison and successful full verification, removed only `frontend/stories/InfusionHintPrototype.stories.tsx` including its inline fixtures. The source matched the pre-cleanup copy and had no external code references. Shared LiveFixture, liveDraft, permanent stories and approved captures remain.
- After cleanup, the running Storybook and rebuilt static catalog both contained all five permanent stories and omitted `pages-prototypes-infusion-hint--a-caption`. Reopened the stories, repeated the eight exact image comparisons and keyboard checks, and reran the live gateway journey successfully.
- The post-cleanup `npm run verify:design` passed 548 unit tests and 531 of 534 catalog checks. The wheel gallery changed during verification. A fresh build passed Preview Only, Ripple pools and all five permanent stories. All 19 board comparisons passed separately. The header hover screenshot checks timed out intermittently at 1440px and 390px. Both passed on focused rerun, with Playwright marking the 390px check flaky. No baseline or timeout changed.
