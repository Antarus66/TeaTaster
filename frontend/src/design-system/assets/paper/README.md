# Paper surface

The shared page background loads the tile in `frontend/public/paper-fibre.png`. Django admin uses the same public asset over its own light or dark theme via the gateway.

Wrap the header and content in one `<Surface variant="paper">` to carry the
grain across both regions. The variant paints a repeating 512 × 512 transparent
tile over `--tt-color-paper` and colors a direct child header's rule with
`--tt-color-control-line`. It inherits typography and leaves spacing and sizing
to the caller. Omitting the variant keeps the rounded panel surface.
Compare both in Storybook under **Foundations / Paper / Surfaces**.

The local artwork comes from Hanging scrolls revision 1. The lossless tile
preserves the approved grain without generating noise in the browser. The
weave and leaf divider frame the scrolls. The hills and valley belong in
unused space above Save and below the choices. Keep all artwork decorative
and let the base color show if a resource fails to load.

## Deep grain

Apply `deepGrain` from `deepGrain.module.css` to a colored surface. It positions
the host relatively and reserves its pointer-transparent `::after` for two
aligned layers of the page tile. The host can mask that layer to its artwork.
Keep the base color on the host. A missing tile leaves the artwork visible.
See **Foundations / Paper / Deep Grain**.

## Wheel paper preference

The wheel uses **Deep grain** to make its colored bands feel like paper.
Keep the versioned segment colors and fill opacity unchanged. The wheel
masks the grain to the category and outer aroma bands and the pink half of
the inner character ring. The exposed paper keeps its original grain. See **Pages / Live
tasting / Deep Grain** and **Pages / Review / Public** in Storybook.

If the wheel feels too textured, the preferred lighter alternative is the
page’s own grain strength, one copy of the same tile with normal blending.
This is a design option for later review. The page itself keeps its current grain.

## Ink landscapes

The ten transparent 320 × 112 SVGs are local artwork. `hills` and `valley`
retain the original Hanging scrolls drawings. Landscape mirrors the valley to
keep the reviewed direction of the flock. The other eight files are the frozen
vector output of the Closing wash revision 1 studies (seeds 1–8 in order,
sail, bridge, pagoda, bamboo, terraces, pine, village and plum). Their ink
colors were sampled from the shared theme. Keep them as separate resources so
rendering one scene loads only its drawing. The edge fade belongs to Landscape.

## Flat paper rollers

The three transparent WebP pairs in `rollers/` come from revision 1 of the flat paper study.
They depict Rolled paper, Pale bamboo and Celadon silk.
Keep the upper and lower lighting distinct. ScrollPanel paints them over a
flat, ruled paper base. The base stays readable if either strip or the tile
fails to load. Compact panels omit the rolls.
