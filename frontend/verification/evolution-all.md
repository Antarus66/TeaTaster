# Taste evolution All control

Owner: design-system ProfileScene. InfusionMarkers displays the existing shared
Button above the numbered 3D levels. ProfileScene supplies its existing showAll
selection event. The marker projection reserves one target-height above crowded
lists; the plan and archived prototypes retain their existing layouts.

Readability: name the reserved projection area availableHeight and topSpace.
Predictability: All clears selection and is disabled for an existing all selection.
Cohesion: keep the control with the infusion markers and reuse the plan button style.
Coupling: accept an optional onAll callback so archived prototype consumers retain
existing behavior. No feature, data, API or persistence dependencies change.
TypeScript review: typed callback and existing Selection union; no new casts or
suppressions. Existing geometry assertions remain in place.

Storybook: Organisms/Profile scene/Tower covers select infusion 3 then All;
existing Shino Tower Phone covers Ukrainian rendering. Profile scene browser checks
cover English desktop and Ukrainian phone, including keyboard activation.

Verification: final results recorded in the pull request and handoff. No baselines
were replaced. Gateway live and saved review journeys passed (10 tests). Targeted
profile scene browser checks passed (9 tests). Desktop and phone screenshots were
inspected from the development Storybook on port 6035.
