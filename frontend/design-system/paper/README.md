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

## Ink landscapes

The ten transparent 320 × 112 SVGs are local artwork. `hills` and `valley`
retain the original Hanging scrolls drawings. Landscape mirrors the valley to
keep the reviewed direction of the flock. The other eight files are the frozen
vector output of the Closing wash revision 1 studies (seeds 1–8 in order,
sail, bridge, pagoda, bamboo, terraces, pine, village and plum). Their ink
colors were sampled from the shared theme. Keep them as separate resources so
rendering one scene loads only its drawing. The edge fade belongs to Landscape.
