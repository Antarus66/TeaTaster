# Tea Taster fonts

The app and Storybook import `fonts.css` once at their entry points. Both
bundlers resolve its relative URLs locally. Use the shared typography tokens
in components. No CDN or installed system copy is required.

These normal-style WOFF2 subsets are unmodified files from the
`files/` directories of the following Fontsource packages.

| Family | Subsets | Source | License |
| --- | --- | --- | --- |
| Shippori Mincho | Latin | [@fontsource/shippori-mincho 5.3.1](https://www.npmjs.com/package/@fontsource/shippori-mincho/v/5.3.1) | [SIL OFL 1.1](shippori-mincho-LICENSE.txt) |
| Lora | Latin, Cyrillic | [@fontsource/lora 5.3.1](https://www.npmjs.com/package/@fontsource/lora/v/5.3.1) | [SIL OFL 1.1](lora-LICENSE.txt) |
| Fira Sans Condensed | Latin, Cyrillic | [@fontsource/fira-sans-condensed 5.3.1](https://www.npmjs.com/package/@fontsource/fira-sans-condensed/v/5.3.1) | [SIL OFL 1.1](fira-sans-condensed-LICENSE.txt) |

Lora and Shippori Mincho use 500. The wheel uses 400 and 500 for regular
labels, 700 for the 650 subgroup request, 800 on hover and 900 on selection.

When updating, keep each package's LICENSE with its font files, check the
Unicode ranges, and verify both English and Ukrainian in the offline catalog.
