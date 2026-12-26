# Tea Taster tokens

Use Node 24 from the frontend directory. Edit `src/design-system/tokens/index.ts`, run
`node src/design-system/tokens/generate.mjs`, and commit the regenerated stylesheet.
Use `node src/design-system/tokens/generate.mjs --check` to detect drift.

Load `src/design-system/tokens/tokens.css` once at the entry point and wrap the
application or catalog in `TeaThemeProvider` from `@/design-system/theme/theme`.
Use `var(--tt-color-chip-ink)` in CSS or `tokens.color.chipInk` in styled
components. Camel case becomes kebab case for both group and key. Dimension
values include their unit. Wheel illustration tokens preserve the printed
artwork. Flavor chip backgrounds come from the version attached to a tasting.
