# Proposal

## Why

Tea Taster currently uses different records called Spring Mist for gallery animation, fixed images and demonstrations. A recognizable Yunnan red tea with one reproducible progression lets a visitor see what changed between infusions and compare wheel designs without also changing the data.

## What Changes

- Adopt **Yunnan Dian Hong · A · Honey and malt**, revision 1, selected in `tea-views-dian-hong--a`. Eight pours of the same leaves yield 38 explicit scores across six aromas. Honey peaks in pour 3, malt in 4 and cocoa in 5 before a quiet finish.
- Supply the same illustrative record to current TeaWheel showcase stories, gallery hover journeys and offline sample images and the existing three-wheel guest landing demonstration. Keep all existing access, motion and camera behavior. The locked viewer still shows images only.
- Preserve the selected Shino and Cloudy Mountains read-only reviews in permanent Storybook coverage. Reuse the published wheel, review, table and profile components. Provide reproducible sources for localized product screenshots.
- Keep historical compositions, renderer studies, dedicated test fixtures and personal data intact. No new landing page, navigation, demo account, public link or seeded tasting.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tasting-styles` defines the fixed illustration and its use across current previews and locked images.
- `tasting-profiles` aligns the Ink currents preview requirement with the selected tasting.
- `component-catalog` provides the repeatable, interactive showcase and catalog destinations.

## Impact

The frontend design system owns the example and the StyleGallery presentation. The tasting picker consumes it through existing components. Storybook uses the current review and sharing components with local data. Changes include localized labels, offline image generation, catalog links and verification. No change to APIs, dependencies, storage, permissions, wheel publications or rendering algorithms.

**Parallel implementation.** One frontend writer should integrate the shared record first. Then review stories and gallery consumers can use it. This branch refreshes all 42 current prints from the selected tasting, including Shino. Each wheel branch regenerates its own affected previews when it changes the design. Generate prints only from verified stories. Coordinate edits to the preview journey with `add-sea-of-mist-profiles`, the catalog with `organize-wheel-design-catalog` and current edition samples with `unify-wheel-editions`. Preserve the technical references from those changes. No backend prerequisite.
