# Feature Shino on the guest landing page

## Why

With three equally sized wheels, visitors have little room to read individual aromas. Giving Shino the largest drawing lets visitors follow its rim labels into a 2D taste profile and a ceramic 3D cup. Citrus alongside it shows the wheel they can start with today.

## What Changes

- Adopt the selected Storybook option **B · Shino center**, `tea-views-landing-proportions--b`, reviewed at `08b47cdc935aeff1e5443aa40676667227567bd7`. Its three artwork widths are **27% Citrus / 46% Shino / 27% Ripple pools** after gaps. The same three positions carry through Wheel, 2D profile and 3D evolution.
- At 820 CSS pixels wide and below, place Shino on its own first row. Place Citrus on the lower left and Ripple pools on the lower right, each about 42% of Shino’s width. Scale complete drawings together when height is limited.
- Keep the edition names and free or premium captions visible. Identify the configured default truthfully. Starting a tasting continues to use the current published default, independently of the featured position.
- Use the reviewed Yunnan Dian Hong sample for all three illustrations. Keep sample choices, stage navigation, camera access and real tasting actions consistent with the guest journey.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `frontend-compatibility` describes the featured guest composition at both breakpoints, the shared sample and its three stages.
- `tasting-styles` distinguishes the fixed landing lineup from the administrator’s current default, including when Cloudy Mountains is the default.

## Impact

The shell owns the guest route composition, localized captions and responsive placement. The design system owns the shared sample renderer, current wheel artwork, theme and deterministic showcase data. The existing session, draft Start/Resume and current-publication contracts supply the production behavior. The [design](design.md) includes the approved screenshots and implementation boundaries.

**Parallel implementation.** The guest shell and canonical Dian Hong fixture already exist on main. Shared renderer work can start immediately. Verify Shino at all three poses before integrating the layout. Coordinate edits to `SampleWheel`, guest journeys and page stories with `redesign-guest-landing`. Serialize wheel-catalog link changes with `organize-wheel-design-catalog`. Consume the fixture owned by `standardize-dian-hong-showcase`. The two landing deltas overlap on guest home, sample, scroll and Cloudy Mountains preview requirements. Sync the predecessor’s deltas first and this change last so archiving preserves the selected lineup.
