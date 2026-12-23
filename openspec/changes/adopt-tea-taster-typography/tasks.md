# Tasks

## 1. Shared typography

- [x] 1.1 Add licensed local 500 WOFF2 assets and shared declarations for Shippori Mincho Latin and Lora Latin and Cyrillic. Document sources and licenses. Confirm application and static catalog load fonts without external requests.
- [x] 1.2 Add the wordmark token, update heading and theme mappings, and preserve body and wheel roles. From frontend run `npm run tokens`, include generated CSS and verify `npm run tokens -- --check`. Update Foundations and assert the families, weights and unchanged scale.
- [x] 1.3 Map shared Heading, dialog, panel, card and tea title components to their roles. Document usage in Components.md. Add typed stories with rendered-font checks for both languages, mixed-script names and blocked-font fallback. Check focus and disabled controls.

## 2. Application coverage

- [x] 2.1 Separate brand selectors from ordinary headings and wire the header, drawer and public share view to the wordmark role. Update page stories and verify links, drawer dismissal and language changes at both widths.
- [x] 2.2 Audit guest, history, collection, trash, tasting, saved and shared results, forms and overlays. Remove conflicting title styles. Cover populated, empty, long and error states in permanent stories. Verify titles use Lora, controls and notes stay system sans and wheel lettering is unchanged.

## 3. Integration and handoff

- [x] 3.1 Run `npm run storybook` from frontend. Compare production stories with D revision 2 and its four captures at 390 × 844 and 1440 × 900. Record actual fonts after loading, wrapping, keyboard access and fallback results.
- [x] 3.2 Run `npm run verify:design`, `npm run build` and relevant mock OAuth browser journeys for navigation, tasting, history and sharing. Follow verification/README.md to review all board differences and preserve unrelated failures. Accept only individually reviewed intentional changes and rerun checks.
- [ ] 3.3 After the production replacement passes, Apply must check references and local edits, remove only TeaTypePrototype.stories.tsx and its exclusive fixtures listed in design.md, rebuild and verify the catalog. Confirm D is absent, permanent stories and unrelated prototypes remain, rerun `npm run verify:design` and record results.

## Integration evidence

- Integration checkout `/Users/Andrii/Code/Pet/tt-type-r2/integration` on `codex/parallel-integration-type-r2`. Compared D revision 2 live and the four saved reference captures against `foundations-tokens--typography`, `pages-history--desktop`, guest, tea list, public review and `pages-review--long-shared-title` in Chromium at 390 × 844 and 1440 × 900 in English and Ukrainian.
- Chromium reported Shippori Mincho Medium for the wordmark including the drawer and Lora Medium for headings including mixed Ukrainian and Latin. Long titles wrapped within the phone width. Checked the home link, language switch, keyboard dismissal, focus return, disabled controls and simulated font failure. Local static and app builds loaded both font families without a font service.
- Reviewed all 19 reference candidates against previous captures. Changes cover header and title glyphs, adjacent text positioning, the guest headline wrapping and the Foundations heading specimens. Wheel geometry, labels and choice IDs remain unchanged.
- Production build and design verification passed (51 unit tests, 107 catalog checks with D present, 19 boards). All 68 mock OAuth browser journeys passed. After extending Lora to brewing legends, repeated the production build, all 19 boards, affected catalog checks and 9 review, save and token journeys including the saved editor assertion. The disposable backend passed 25 tests and migration checks.
- Removed the integration copy of `frontend/stories/TeaTypePrototype.stories.tsx` and its exclusive `frontend/stories/TeaTypePrototype/` assets after comparing the source copies and checking references. The original untracked files at `/Users/Andrii/Code/Pet/tea-taster` remain outside the batch. Keep 3.3 and archive pending until owning-checkout cleanup. Preserve the design evidence and permanent licensed assets.
- Final integration checks after removal passed. Live and static catalog indexes omit D. Reopened the permanent typography, history, collection and review stories in both locales at both widths. The drawer and page wordmarks use Shippori Mincho and headings use Lora. Final `npm run verify:design` passed 51 unit tests, 106 catalog checks and 19 board comparisons. Other untracked prototypes remain untouched in the original checkout.
