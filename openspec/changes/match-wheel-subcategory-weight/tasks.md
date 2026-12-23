# Tasks

## 1. Shared wheel typography and permanent examples

- [ ] 1.1 Reuse the design system's existing ArcLabel weight prop. Set categoryLabel in frontend/components/degustation/aroma-circle/labels.ts to return 400 at every depth. Update frontend/tests/arcLabel.test.jsx and run it to verify regular weight, unchanged fitting and the existing 28 and 18 SVG unit sizes in the fixture.
- [ ] 1.2 Update CurvedLabels in LiveTasting.stories.tsx to assert all 14 family and 12 subgroup labels use 400, distinguishing the levels independently of weight. Retain the other ring checks. Verify the story passes without prototype CSS.
- [ ] 1.3 Run npm run storybook from frontend and inspect Live tasting / Curved labels and Review / All infusions and Public in English and Ukrainian at 1440 × 900 and 390 × 844. Confirm uppercase labels fit, including Cocoa and Saccharine, and only subgroup weight changes. Remove only SubcategoryPrototype.stories.tsx once permanent coverage is confirmed and verify its sidebar entries disappear.

## 2. Integration checks

- [ ] 2.1 Run npm run verify:design from frontend. Review any visual differences under verification/README.md and confirm changes are confined to subgroup lettering. Do not refresh baselines solely to pass.
- [ ] 2.2 Run the fixed wheel selection and translation journey in browser/app.spec.js and the relevant review and sharing journeys. Verify keyboard focus, selection and removal still work and saved and shared wheels remain read-only. Report stories checked, results and gaps.
