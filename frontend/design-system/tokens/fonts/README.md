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
| Lora (variable) | Latin, Cyrillic | [@fontsource-variable/lora 5.3.1](https://www.npmjs.com/package/@fontsource-variable/lora/v/5.3.1) | [SIL OFL 1.1](lora-LICENSE.txt) |
| Source Sans 3 | Latin, Cyrillic | [@fontsource-variable/source-sans-3 5.3.2](https://www.npmjs.com/package/@fontsource-variable/source-sans-3/v/5.3.2) | [SIL OFL 1.1](source-sans-3-LICENSE.txt) |
| Fira Sans Condensed | Latin, Cyrillic | [@fontsource/fira-sans-condensed 5.3.1](https://www.npmjs.com/package/@fontsource/fira-sans-condensed/v/5.3.1) | [SIL OFL 1.1](fira-sans-condensed-LICENSE.txt) |

Headings and the wordmark keep the static Lora and Shippori Mincho 500 files.
The variable Lora files cover 400–700 but are registered only at 400 for
wheel families and subgroups. Source Sans 3 covers 200–900, including the
wheel choice weights 450 at rest, 585 on hover and 720 when selected.

When updating, keep each package's LICENSE with its font files, check the
Unicode ranges, and verify both English and Ukrainian in the offline catalog.
