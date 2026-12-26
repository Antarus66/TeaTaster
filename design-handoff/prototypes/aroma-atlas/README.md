# Aroma Atlas · Wheel and profile mockups

[Prototype library](../README.md) · [Interactive prototype](revision-2/Profile-atlas.html) · [All six designs side by side](revision-2/Six-profiles.jpg) · [Watch the three favourites unfold](revision-2/Wheel-to-evolution.webp)

**Keep every option in both revisions**, including the Storybook sources, when the live stories change or are removed. Lotus folio, Ink currents and Mountain fan are the favourites. No final design has been chosen.

## Full wheel, taste profile and taste evolution 3D

Open [Profile-atlas.html](revision-2/Profile-atlas.html) locally in a browser. The menu next to the red letter switches designs while preserving the sample tasting. Change an intensity, switch to **Taste profile**, then choose **Taste evolution 3D** and **All** to see six infusions. Drag to rotate. The prototype works offline in English and Ukrainian.

The design names below open the interactive study. The three view columns link to individual PNG mockups.

### Favourites

| Design | Full wheel | Taste profile | Taste evolution 3D |
| --- | --- | --- | --- |
| [A · Lotus folio](revision-2/Profile-atlas.html#design=A) | [Wheel](revision-2/mockups/lotus-folio/wheel.png) | [2D](revision-2/mockups/lotus-folio/2d.png) | [3D](revision-2/mockups/lotus-folio/3d.png) |
| [F · Ink currents](revision-2/Profile-atlas.html#design=F) | [Wheel](revision-2/mockups/ink-currents/wheel.png) | [2D](revision-2/mockups/ink-currents/2d.png) | [3D](revision-2/mockups/ink-currents/3d.png) |
| [D · Mountain fan](revision-2/Profile-atlas.html#design=D) | [Wheel](revision-2/mockups/mountain-fan/wheel.png) | [2D](revision-2/mockups/mountain-fan/2d.png) | [3D](revision-2/mockups/mountain-fan/3d.png) |

![Lotus folio, Ink currents and Mountain fan in all three views](revision-2/Lotus-ink-fan.jpg)

### Other options

| Design | Full wheel | Taste profile | Taste evolution 3D |
| --- | --- | --- | --- |
| [G · Celadon seals](revision-2/Profile-atlas.html#design=G) | [Wheel](revision-2/mockups/celadon-seals/wheel.png) | [2D](revision-2/mockups/celadon-seals/2d.png) | [3D](revision-2/mockups/celadon-seals/3d.png) |
| [H · Lunar almanac](revision-2/Profile-atlas.html#design=H) | [Wheel](revision-2/mockups/lunar-almanac/wheel.png) | [2D](revision-2/mockups/lunar-almanac/2d.png) | [3D](revision-2/mockups/lunar-almanac/3d.png) |
| [I · Bamboo crown](revision-2/Profile-atlas.html#design=I) | [Wheel](revision-2/mockups/bamboo-crown/wheel.png) | [2D](revision-2/mockups/bamboo-crown/2d.png) | [3D](revision-2/mockups/bamboo-crown/3d.png) |

![Celadon seals, Lunar almanac and Bamboo crown in all three views](revision-2/Seals-moon-bamboo.jpg)

The second study uses the Spring Mist example with illustrative intensities. It maps 120 aromas, 10 taste and texture terms and 12 character choices from catalog revision 2. See the [bilingual inventory and angles](revision-2/Catalog-coverage.csv) and [original design review](revision-2/Design-review.md) for the comparison, tests and limitations. The study does not establish licensing rights.

## First wheel study

[Open the original gallery](revision-1/Aroma-atlas.html) · [Compare the first six wheels](revision-1/Six-aroma-wheels.jpg)

The first study used a trial vocabulary of 72 aromas and 10 palate terms. It includes the earlier versions of A, D and F, plus **B · Star atlas**, **C · Bamboo slips** and **E · Porcelain garden**. The second study replaced B, C and E with G, H and I. The original gallery retains its historical Storybook links. Use its embedded previews to see the first revision.

## Source snapshots

The [first](revision-1/source/AromaAtlasPrototype.stories.tsx) and [second](revision-2/source/AromaAtlasPrototype.stories.tsx) Storybook entries each sit beside their own `AromaAtlasPrototype/` folder. Each source directory mirrors the relevant part of `frontend/stories/`. Editing the live stories does not change these copies. The source depends on the project’s frontend modules. The HTML exports are self-contained.

The original Storybook path was **Pages → Prototypes → Aroma atlas**. Each revision reuses some story IDs, so include the revision when referring to a mockup. The [checksum manifest](SHA256SUMS) covers all 54 preserved files. From this directory, run `shasum -a 256 -c SHA256SUMS` to verify them.
