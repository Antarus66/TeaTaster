# Paper surface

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
