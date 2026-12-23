# Tea Taster fonts

The app and Storybook import `fonts.css` once at their entry points. Both
bundlers resolve its relative URLs locally. Use the shared typography tokens
in components. No CDN or installed system copy is required.

These normal weight 500 WOFF2 subsets are unmodified files from the
`files/` directories of the following Fontsource packages.

| Family | Subsets | Source | License |
| --- | --- | --- | --- |
| Shippori Mincho | Latin | [@fontsource/shippori-mincho 5.3.1](https://www.npmjs.com/package/@fontsource/shippori-mincho/v/5.3.1) | [SIL OFL 1.1](shippori-mincho-LICENSE.txt) |
| Lora | Latin, Cyrillic | [@fontsource/lora 5.3.1](https://www.npmjs.com/package/@fontsource/lora/v/5.3.1) | [SIL OFL 1.1](lora-LICENSE.txt) |

When updating, keep each package's LICENSE with its font files, check the
Unicode ranges, and verify both English and Ukrainian in the offline catalog.
