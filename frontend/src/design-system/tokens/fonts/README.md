# Tea Taster fonts

The app and Storybook import `fonts.css` once at their entry points. Both
bundlers resolve its relative URLs locally. Use the shared typography tokens
in components. No CDN or installed system copy is required.

These normal-style WOFF2 subsets are unmodified files from the
`files/` directories of the following Fontsource packages.

| Family | Subsets | Source | License |
| --- | --- | --- | --- |
| Shippori Mincho | Latin | [@fontsource/shippori-mincho 5.3.1](https://www.npmjs.com/package/@fontsource/shippori-mincho/v/5.3.1) | [SIL OFL 1.1](shippori-mincho-LICENSE.txt) |
| Lora | Latin, Latin Extended, Cyrillic | [@fontsource/lora 5.3.1](https://www.npmjs.com/package/@fontsource/lora/v/5.3.1) | [SIL OFL 1.1](lora-LICENSE.txt) |
| Source Sans 3 | Latin, Latin Extended, Cyrillic | [@fontsource-variable/source-sans-3 5.3.2](https://www.npmjs.com/package/@fontsource-variable/source-sans-3/v/5.3.2) | [SIL OFL 1.1](source-sans-3-LICENSE.txt) |

Headings use Lora 500. The wordmark uses Shippori Mincho 500, with 700 for the header and drawer links.
Source Sans 3 covers 200–900. Wheel families and subgroups use 400,
with choice weights 450 at rest, 525 on hover and 700 when selected.

The Source Sans 3 notice preserves the Adobe credit embedded in each 3.052
subset (2023), Adobe's [release notice](https://github.com/adobe-fonts/source-sans/blob/3.052R/LICENSE.md)
(2010–2022) and the original Fontsource notice beginning with Google Inc.
Both notices use the same SIL OFL 1.1 terms. Adobe reserves the name “Source”.
Copy the combined notice into [the browser notices](../../../../public/third-party.txt)
when refreshing the fonts.

When updating, keep each package's LICENSE with its font files, check the
Unicode ranges, and verify English, Ukrainian and Czech in the offline catalog.
