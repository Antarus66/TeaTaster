# Aroma atlas · Design review 2

[Open the interactive prototype](Profile-atlas.html) · [Watch the three transitions](Wheel-to-evolution.webp) · [Compare six designs](Six-profiles.jpg) · [Check the bilingual inventory](Catalog-coverage.csv)

## How to compare the designs

1. Open the prototype. The selector beside the red letter switches designs without resetting the tasting. The language button switches between English and Ukrainian.
2. Start on infusion 3. Change Jasmine from 5 to 1. Leave Light honey unrated. Open **Taste profile**. Jasmine moves toward the centre. The number beside its name is the score. Light honey keeps a dash. The app uses radius 4 for unscored aromas.
3. Choose **Taste evolution 3D**. The selected infusion stays prominent. Choose **All** in the table to see all six layers at full strength. Drag to turn the chart. Choose a number to isolate one layer, or choose Light honey in the table to trace it through infusions 2–4.
4. Choose **Full wheel** to edit the working infusion. Pick a family on the wheel or in the menu. The last two menu entries show taste and texture, then character. Use **Reset sample** to restore all six infusions. Refreshing also discards changes.

## What the comparison establishes

The first study contained 72 trial aroma names and ten palate terms. Only 17 of the English aroma names matched catalog entries exactly. Terms with similar meanings can have different names, so this figure measures exact labels only.

The new study carries all 142 selectable leaves from wheel revision 2. The inventory matches actual catalog IDs to the prototype by English and Ukrainian name and ring. It includes the original category path. The live catalog has two entries called Lime. The fruit sits at 49.5° and the mineral at 283.5°. Walnut and Nut peel straddle the boundary between Nuts & grain and Wood, one 3° step apart.

For the comparison, 12 groups of ten aromas share one order across the six designs. This grouping is a design choice. Family headings and colours differ from the live catalog. The group boundaries can be revised after tasting trials. All 120 aroma positions are stable in both chart views. The 10 taste and texture terms and 12 character choices remain in the infusion summaries. They do not generate points or receive aroma intensity scores.

The three earlier layouts retired from this comparison had trouble preserving position. Star atlas used local constellations and a shared detail area. Bamboo slips used parallel columns. Porcelain garden showed names in a reusable central bowl. Their replacements give every aroma a visible position before projection.

| Design | How the wheel opens | Tradeoff |
| --- | --- | --- |
| [A · Lotus folio](http://127.0.0.1:6024/iframe.html?viewMode=story&id=pages-prototypes-aroma-atlas--a&globals=locale:en) | Each petal carries ten beads. Its name and tip remain around the profile. | The floral silhouette stays recognisable. Stacked names need to spread out. |
| [F · Ink currents](http://127.0.0.1:6024/iframe.html?viewMode=story&id=pages-prototypes-aroma-atlas--f&globals=locale:en) | Each curved lane ends at a bead. The projected profile uses that bead’s bearing. | The visual connection is direct. Long curved names are small on phones. |
| [D · Mountain fan](http://127.0.0.1:6024/iframe.html?viewMode=story&id=pages-prototypes-aroma-atlas--d&globals=locale:en) | The folds open from 192° to 360° in the same order. | The family list is roomy. The outer folds travel furthest. |
| [G · Celadon seals](http://127.0.0.1:6024/iframe.html?viewMode=story&id=pages-prototypes-aroma-atlas--g&globals=locale:en) | Twelve illustrated seals shrink around a separate register of 120 beads. | The family icons are easy to recognise. The picker names one family at a time. |
| [H · Lunar almanac](http://127.0.0.1:6024/iframe.html?viewMode=story&id=pages-prototypes-aroma-atlas--h&globals=locale:en) | Ten stars under each moon move to the same radius. | The stars make the positions distinct. Moon phases mark families and could be mistaken for time. |
| [I · Bamboo crown](http://127.0.0.1:6024/iframe.html?viewMode=story&id=pages-prototypes-aroma-atlas--i&globals=locale:en) | Each of 120 radial strips shortens along its own bearing. | Movement is minimal. The full wheel has the densest lettering. |

## Implementation and review

The Storybook owner is `frontend/stories/AromaAtlasPrototype.stories.tsx` with its local `AromaAtlasPrototype/` fixtures. The study has no route, API, saved draft, migration or production catalog writes. The offline file runs the same study in memory. The data source is the existing Spring Mist fixture with illustrative 1–5 scores and two deliberately unscored occurrences. Its local IDs include Storybook aliases. The inventory records the corresponding live IDs for review.

- **Readability** — The plate draws the illustration, the disk draws the bearings and the scene controls the transition. A number or dash makes the single-infusion reading visible without relying on colour.
- **Predictability** — All designs use the same positions and score scale. Changing the design preserves the current tasting. The app’s existing chart renderer supplies the contours, camera, tooltips and height scale.
- **Cohesion** — The vocabulary and sample are colocated with the stories. Each illustration has a separate file. Selection, coordinates and scoring are shared across the designs.
- **Coupling** — The isolated scene reuses the existing profile stage and motion hooks, panel and controls. A production version would need a supported shared disk renderer and version-aware mapping for saved sessions. The sample uses a score menu for convenient comparison.
- **TypeScript** — Reviewed typed story arguments, plate keys, the profile event union, removal of a score, field narrowing, the degree offset and lookup guards. No type suppressions or casts were added.

## Evidence and limits

- All six running stories passed a selection, intensity, chart and camera journey at 1440 × 940 and 390 × 844 in English and Ukrainian. The test selected Walnut at strength 1, verified the predicted chart point on desktop and switched to infusion 5. All 24 runs compared the choices against the live bilingual catalog.
- With all 142 choices selected in one infusion, all 120 plotted positions returned the expected aroma at score 5 in each design. This check covered 720 hit targets. One infusion with no choices also displayed the empty state. The file made no HTTP requests in the offline test.
- Automated axe checks of the 36 view, design and viewport combinations tested in desktop English and phone Ukrainian found no WCAG 2.1 A/AA rule violations. The small lettering still needs human testing. Use the list or table on small screens.
- Frontend verification passed, including type checking, 159 unit tests, 282 Storybook tests and 19 visual boards. Thirteen gateway journeys covered the existing intensity, live profile, review and parity flows. The new designs were tested in Storybook and offline, with no production deployment.
- This is a feasibility study. It does not establish rights to use the original catalog, its translations or any commissioned artwork. The prototype uses new illustration code and intentionally keeps catalog compatibility. Confirm rights separately before release.

