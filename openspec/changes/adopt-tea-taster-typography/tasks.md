# Tasks

## 1. Shared typography

- [x] 1.1 Add licensed local 500 WOFF2 assets and shared declarations for Shippori Mincho Latin and Lora Latin and Cyrillic. Document sources and licenses. Confirm application and static catalog load fonts without external requests.
- [x] 1.2 Add the wordmark token, update heading and theme mappings, and preserve body and wheel roles. From frontend run `npm run tokens`, include generated CSS and verify `npm run tokens -- --check`. Update Foundations and assert the families, weights and unchanged scale.
- [ ] 1.3 Map shared Heading, dialog, panel, card and tea title components to their roles. Document usage in Components.md. Add typed stories with rendered-font checks for both languages, mixed-script names and blocked-font fallback. Check focus and disabled controls.

## 2. Application coverage

- [ ] 2.1 Separate brand selectors from ordinary headings and wire the header, drawer and public share view to the wordmark role. Update page stories and verify links, drawer dismissal and language changes at both widths.
- [ ] 2.2 Audit guest, history, collection, trash, tasting, saved and shared results, forms and overlays. Remove conflicting title styles. Cover populated, empty, long and error states in permanent stories. Verify titles use Lora, controls and notes stay system sans and wheel lettering is unchanged.

## 3. Integration and handoff

- [ ] 3.1 Run `npm run storybook` from frontend. Compare production stories with D revision 2 and its four captures at 390 × 844 and 1440 × 900. Record actual fonts after loading, wrapping, keyboard access and fallback results.
- [ ] 3.2 Run `npm run verify:design`, `npm run build` and relevant mock OAuth browser journeys for navigation, tasting, history and sharing. Follow verification/README.md to review all board differences and preserve unrelated failures. Accept only individually reviewed intentional changes and rerun checks.
- [ ] 3.3 After the production replacement passes, Apply must check references and local edits, remove only TeaTypePrototype.stories.tsx and its exclusive fixtures listed in design.md, rebuild and verify the catalog. Confirm D is absent, permanent stories and unrelated prototypes remain, rerun `npm run verify:design` and record results.
