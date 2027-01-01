# Design

## Context

The approved example is **Yunnan Dian Hong · A · Honey and malt**, revision 1. The source checkout is `/Users/Andrii/Code/Pet/tea-taster-dian-hong`, branch `codex/dian-hong-showcase`, based on `835fe30b`. The user selected the rendered tasting in `tea-views-dian-hong--a`. The selection covers the content, progression and existing review experience. It does not introduce a new application route.

The [score matrix and brewing record](specs/tasting-styles/spec.md) are normative. These are illustrative scores for a single gongfu session. [Seven Cups](https://sevencups.com/shop/dian-hong-gong-fu-organic-black-tea/) describes a full-bodied Dian Hong with a floral finish. [Batch Tea](https://batchtea.co.uk/product/golden-bud-dianhong-black-tea/) describes osmanthus, malt and honey, and [a Dian Hong brewing guide](https://gongfucha.app/tea/dian-hong) supports repeated short pours with 5 g per 100 ml at 90 °C. These references establish plausibility. The tasting represents no measured batch or named producer.

## Goals / Non-Goals

**Goals**

Make the same tea recognizable from a wheel thumbnail through an interactive eight-infusion review. Keep the three views and different drawings comparable. Keep generated images reproducible without a customer session.

**Non-goals**

Leave members' records, default empty drafts, guest entry flow, public URLs, submission, entitlements and the renderer unchanged. Keep study-specific examples such as the six-pour landscape comparison, the 39-point cloud study and the 44-point edited reference. A plain wheel without tasting data remains plain.

## Decisions

### Selected reference

The [permanent story](../../../frontend/stories/profile/showcase/DianHong.stories.tsx) retains the approved story ID and uses the current review, local publication and language controls. The [canonical JSON](../../../frontend/src/design-system/profile/dian-hong.json) is the original handoff record moved into the frontend so it ships with standalone builds. These screenshots capture the selected session in an empty browser context, at the resting camera with reduced motion.

| Drawing | Desktop, English, 1400 × 900 | Phone, Ukrainian, 390 × 844 |
| --- | --- | --- |
| Shino | [Profile](references/shino-profile-en-desktop.png) · [3D](references/shino-tower-en-desktop.png) | [Profile](references/shino-profile-ua-phone.png) · [3D](references/shino-tower-ua-phone.png) |
| Cloudy Mountains | [Profile](references/cloudy-mountains-profile-en-desktop.png) · [3D](references/cloudy-mountains-tower-en-desktop.png) | [Profile](references/cloudy-mountains-profile-ua-phone.png) · [3D](references/cloudy-mountains-tower-ua-phone.png) |

Use the same header tabs, paper surface, themed wheel, inspection controls, table and Infusions panel. The desktop panel sits to the right of the drawing. On a phone the panel moves below it and the matrix scrolls internally to pours 7 and 8. Retain keyboard focus, language switching, touch inspection, rotation, zoom, reset and reduced motion. The inspection story starts in Taste profile unless the link supplies Wheel or 3D. A locked gallery sample still opens on its 3D image and never becomes the interactive review.

### A single source for the session

Keep a typed, deterministic record in the design system's profile sample area, separate from the wheel trees and caller state. Reuse existing Group, Intensity, Display and profile types. The prototype's fixed example instant is `2026-12-20T12:15:49`. Retain its local display semantics, blank producer, null rating and year, and translated tasting note. The English note is “Honey and dried apricot give way to malt and cocoa.” Use the reviewed English, Ukrainian and Czech copy. The example title is Yunnan Dian Hong in every locale.

- **Readability.** Name each aroma alongside its ID. The six current IDs are `osmanthus`, `dried-apricots`, `dark-honey`, `bread-crust`, `malt` and `sample-6-4` (cocoa powder). Never derive an ID from translated text.
- **Predictability.** Use eight explicit positions per row and a typed absent value. Derive picks from scored entries only. Validate rows, times, distinct IDs, counts, publication membership and the complete matrix against an independent expectation. Never turn an absent aroma into a default four.
- **Cohesion.** Keep scores, brewing metadata and the revision together. Derive the number of pours from that record. Surface copies, static prints and hover data otherwise drift independently.
- **Coupling.** Keep sample construction pure. Bind a compatible pinned publication at the consumer and give mutable callers their own groups. Avoid importing Storybook fixtures, session providers or API clients in production. Preserve lazy loading of specialized 3D code. The permanent example binds the publication and local translations directly to the record.

### Where the example applies

1. **Shared preview.** In `StyleGallery/WheelPreview/journey.ts`, separate current TeaWheel sample groups from the historical groups in `spring.ts`. Preserve the existing composition and drawing dispatch, colors, heights, motion eligibility and stop conditions. Use the same rule for gallery and administration previews. A selected design's name alone cannot identify its composition. Keep the original TeaRoom, archived 144-aroma and older temporary examples.
2. **Storybook.** Reuse PublicReview, Result, ProfileWorkspace and ProfileScene with local data and the real theme. Add permanent current showcase coverage for Shino and Cloudy Mountains in all three modes. Preserve the selected link arguments `wheel:shino` or `wheel:cloudy-mountains` and `initial:wheel`, `initial:profile` or `initial:tower`. In `stories/wheelCatalog/Scene.tsx` and its captions use the standard groups for interactive current TeaWheel previews. Keep archived prints and specialized rendering tests separate. Do not globally replace the shared glazedCup fixture.
3. **Images.** Use the current edition capture workflow in `verification/visual/editionPrints.mjs` with verified permanent stories, a clean browser and blocked API and external requests. Check the exact groups as well as artwork, 128 outer IDs, locale and 38 projected observations. Generate a new versioned directory for English, Ukrainian and Czech. For each locale capture eight current wheels and both projections for Ink currents, Ripple pools and Mountain fan. This branch captures all 42 files, including the three Shino prints. A branch that changes a wheel design then regenerates the affected wheel’s images using the same sample and the capture script’s `PRINT_STYLES` filter. Glazed Cup and Lotus folio retain wheel-only locked previews. Leave historical capture paths and URLs intact.
4. **Delivery.** Route current thumbnails and SampleSheet images to the new set. Localize the eight-infusion caption and accessible text by sample identity. Keep original labels on earlier previews. Preserve the existing localized failure state, Back, Close, focus return and hidden-edition filtering. No personal data may appear in an image request or fallback.

The landing page uses its existing SampleWheel component to project the same canonical record. Ripple pools, Citrus and Cloudy Mountains keep their existing controls and layout. Three toggles let guests hide dark honey, malt or cocoa powder. Each toggle filters picks and scores together without changing infusion numbers. The current TeaWheel hover animation already uses this record. The local gateway journeys verify both entry points.

## Risks / Trade-offs

- **Overlapping requirements.** The active `unify-wheel-editions` and `manage-named-wheels` changes also modify “One gallery for three views”. Before sync, merge their final grant, ordering and publication rules with this sample-only change. Replace remaining current Spring Mist references in that merged requirement. Coordinate with the pending Sea of mist gallery checks and catalog owner. Preserve the 128-aroma publication verified in this checkout.
- **False visual matches.** Counts alone allow changed scores or IDs. Compare the matrix first, then compare screenshots with the same camera and locale. Investigate differences according to the verification guide. Avoid baseline replacement to silence a failure.
- **Mixed cached content.** A new directory lets old clients continue reading the previous asset set. A missing current asset should show the existing recovery UI. Never combine an old print with a new caption.

## Migration Plan

Integrate the shared record and tests first. Verify permanent stories, then regenerate images, switch consumers and localized captions together, and run combined checks. Retire only the temporary study after permanent catalog parity. Roll back by restoring the prior preview source, image mapping and captions together. No customer data migration or release action is required.
