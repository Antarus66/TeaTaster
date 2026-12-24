# Original client results

Candidate `d1d9487db1b1863a473c152e2708b994e1e17c5d`.
The original frontend tree at `4e25840` is byte-identical.
The integrator used Node 24.17.0, npm 11.13.0, Playwright 1.66.1 and Chromium 161.0.8219.4.

## Repeat the client checks

From [frontend](../../../../frontend), run `npm ci --no-fund --no-audit`.
Run `npm run verify:design`, then `npm run build` separately.
The original design references and client expectations stayed in place.

| Check | Result |
| --- | --- |
| ESLint, import boundaries, token generation check and type checking | Passed |
| Unit suite | 39 files, 146 tests passed |
| Static Storybook catalog, interactions, accessibility and typography | 275 checks passed |
| Reference comparisons | All 19 boards passed with candidate images disabled |
| Next.js production build | Passed with warnings about module type and the existing app-level `getInitialProps` |
| Mock gateway journeys | All 99 ordinary journeys passed on both revisions |
| Fresh catalog | Publication passed separately on both revisions |

Run a new Compose project with `compose.yaml` and `compose.test.yaml` for each gateway suite.
Use disposable values for the database and application keys. Set `BASE_URL` to the loopback gateway and `MOCK_OAUTH=1`.
Run the following commands in order. Change projects before the last command.
Create `browser-admin` only in the second project. Supply its temporary password through `TEST_ADMIN_PASSWORD`.

```sh
npm run browser -- --list
npm run browser -- --grep-invert 'admin publication during a guest tasting'
npm run browser -- publication.spec.js
```

Compare file, line, column and full test title. The union matched all 100 discovered IDs across 22 files.
There were no skips, duplicate IDs, missing journeys or unexpected results.
Remove the two temporary projects and their volumes.

## Storybook and supplemental checks

Run `npm run storybook`. Use 1440 × 900 and 390 × 844 in English and Ukrainian.
The review covered 19 cases at both sizes in both languages. All 76 checks passed for rendering and document width.
Inspect the current wheel, saved results, long content, read-only public controls and profile layout.

- Live tasting used SpringWheel, SpringProfile and SpringTower.
- History used Desktop and Comparison.
- Review used SpringWheel, SpringProfile, SpringTower, Public, SharedProfile, SharedTower, SharedIntensity,
  SessionIntensity, PublicPartial, NoMeasurements, MissingWheel, Untracked, TwentyGroups and LongSharedTitle.

The SharedProfile story fixes its locale to Ukrainian. Changing only the URL did not change that setting.
Open Public in English and choose Taste profile. Repeat through SharedTower. Both English paths passed at both sizes.
The reviewer inspected screenshots of the live wheel, history, public result and shared profile at both sizes and in both languages.
The short public result showed both landscapes. In TwentyGroups, scrolling to group 20 kept the header, opposite pane and wheel in place.
The compact review had a 44 px switch and a 358 px wheel at 390 px.

The [scenario rows](coverage.md) describe 17 additional layout and interaction checks, 15 storage,
matrix and review checks, and the following three browser procedures. All ran against isolated fixtures.
For extreme label lengths and duplicate translations, the checks supplied synthetic translations in the browser.
A reduced viewport simulated keyboard occlusion. The storage replacement check dispatched a cross-tab event.
The suite also exercised actual tabs. These simulations do not cover every physical device.

1. **Collection.** Set an existing tea's year to 2025. Reject a blank name, cancel an edit and check for zero writes.
   Keep the pending producer through 768, 390 and 320 px layouts and drawer dismissal.
   Save the producer and reload. The year remains 2025. A new tea without a year returns null.
2. **Private and public review.** Open a saved result. Check the 840 px wheel at (300, 54) with two 270 px panels.
   Open its link in a new guest context. Choose group 3, switch to Ukrainian and resize to 390, 740, 320 and 1440 px.
   Strengths 4 and 2, both selected choices and the absence of an editor persisted. Only public API requests occurred.
3. **Sparse save.** Select and clear rating 4. Assign Lemon to groups 2 and 5.
   Enter temperatures 95 and 80, turn tracking off and restore it. Save.
   The request kept both group numbers and measurements. The browser opened the receipt.

The active selected-segment change has three local checks.
The desktop and phone cases in `browser/app.spec.js` measured 965, 980 and 995 and checked the tip.
Live and review stories checked adjacent selections and reset. Saved and public review tests checked read-only filtering.
This work made no change to the renderer or stories.

## Differences already present at the original revision

The integrator exported `4e25840` into a separate directory and ran the same checks against a new mock gateway.
The following observations matched the candidate. Keep these specification issues open for their owners.

| ID | Original specification | Observed on both revisions |
| --- | --- | --- |
| 123 | Design tokens specify a wordmark weight of 500. | The header used 700 at both widths. The token test expects 700. |
| 157 | Frontend compatibility specifies “Відстежувати настої” and an Edit infusions action. | The control reads “Відстежувати проливи”. The action is absent. The infusion-selection specification explicitly omits this action. |
| 159 | The combined review label should read “Усі настої”. | The public review reads “Усі проливи”. The language test expects that label. |

These observations prevent a claim that every original UI scenario passes.
No approved design, translation, browser expectation or visual baseline changed.
