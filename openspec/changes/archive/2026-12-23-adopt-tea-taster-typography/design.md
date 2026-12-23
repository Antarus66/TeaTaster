# Typography design

## Context

See [proposal](proposal.md) and [theme requirements](specs/design-tokens/spec.md). In checkout `/Users/Andrii/Code/Pet/tea-taster` at base `f1121fc`, global CSS groups the brand link with ordinary headings. The shared result header renders a Heading, while the app header and drawer use a link. Changing the heading token alone would give all three the wrong face.

### Approved reference

`pages-prototypes-tea-type--d`, revision 2, export D. The reference shows a 48 px wordmark above a sample record with a 17 px header, 28 px tea title, 19 px infusion heading and 16 px notes heading. The measurement line, chips and notes retain their existing typography. At 390 px the notes wrap within the card. The 1440 px preview centers the specimen. These sizes demonstrate existing roles. Keep production page geometry and responsive rules. The Georgia comparison button, specimen labels and sample record layout belong only to the preview.

| Locale | Desktop | Phone |
| --- | --- | --- |
| English | [1440 × 900](evidence/den1440.png) | [390 × 844](evidence/den390.png) |
| Ukrainian | [1440 × 900](evidence/dua1440.png) | [390 × 844](evidence/dua390.png) |

## Goals / Non-Goals

Keep fonts consistent across shared components, CSS, the theme and Storybook. Preserve link destinations, focus, drawer behavior, language switching, input values, empty and error states, wheel lettering and saved flavor colors. No user preference, extra screen or data migration.

## Decisions

1. Add a wordmark family role alongside the heading role. Map the brand link and compact or display wordmarks explicitly. Size alone cannot distinguish a brand from a page title. Route title text through shared Heading styles, theme dialog titles and shared record controls. Separate grouped global selectors and check nested links and strong elements for inherited weights. Keep non-title occurrences of tea names in forms and body copy in their existing roles.
2. Bundle licensed WOFF2 assets with the design system and load the same declarations from app and catalog entry points. Use normal 500 for Shippori Mincho Latin and Lora Latin and Cyrillic. Include license notices and source versions. Local delivery avoids a runtime CDN dependency and keeps the static catalog reproducible. Use font-display swap and the existing Georgia and serif fallback chain. Use Lora for the whole localized heading so Ukrainian letters stay consistent.
3. Keep the existing type scale and spacing. Review actual glyphs after font loading in both languages, including long mixed-script tea names. Keep actions reachable and headings readable at both widths. Verify keyboard focus and disabled controls during fallback and after fonts load.

## Risks / Trade-offs

- Font metrics may shift header actions or wrap titles. Check dense lists, drawers, dialogs and shared results on phones before accepting reference updates.
- Fallbacks can mask missing assets. Inspect rendered fonts and requests in Chromium with external networking blocked, then explicitly fail the font requests in a separate check.
- Concurrent wheel and workspace changes can affect screenshots. Isolate typography differences and preserve unrelated differences for their owners.

## Migration Plan

Ship shared assets, tokens, component mappings and page consumers together. Roll back by restoring the previous theme and consumers with their matching references. No stored records change.

Keep `frontend/stories/TeaTypePrototype.stories.tsx` and its exclusive `frontend/stories/TeaTypePrototype/` fixtures through verification. These comprise samples.css, Shippori Mincho Latin 500, Lora Latin and Cyrillic 500 and both licenses. Rejected samples have been removed. Replace D with permanent Foundations, Heading, header, record and page stories using production assets. Apply removes the temporary story and exclusive fixtures only after comparison and verification.
