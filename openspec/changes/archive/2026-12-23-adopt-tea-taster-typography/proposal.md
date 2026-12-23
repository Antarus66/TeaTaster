# Tea Taster typography

## Why

Georgia currently gives the product name and ordinary headings the same voice. A distinct wordmark can evoke a Japanese tea ceremony while keeping tea names and tasting records easy to scan in English and Ukrainian.

## What Changes

- Adopt Storybook `pages-prototypes-tea-type--d`, revision 2. Use Shippori Mincho 500 for the Tea Taster wordmark and Lora 500 for page titles, tea names presented as titles, section headings and dialog titles throughout the web app and catalog.
- Keep the system sans for notes, labels, measurements and controls. Preserve the existing type scale, layout, interactions and versioned wheel artwork.
- Serve the fonts locally through the shared design system with readable fallbacks. Verify both languages at phone and desktop sizes using permanent Storybook examples and browser checks.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `design-tokens` — Replace the Georgia heading requirement with distinct wordmark and heading roles shared across the application and catalog.

## Impact

Frontend font assets and licenses, tokens, theme, shared components, global styles, page consumers, catalog stories and reviewed visual references. No backend, storage, API or account changes.
