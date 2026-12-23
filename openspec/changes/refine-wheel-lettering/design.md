# Design

## Context

The selected reference is [Wheel lettering A, revision 1](http://127.0.0.1:6169/?path=/story/pages-prototypes-wheel-lettering--a), story `pages-prototypes-wheel-lettering--a`. These captures use the same live fixture with Lemon selected. Compare the wheel region separately if surrounding panels change.

| Viewport | English | Ukrainian |
| --- | --- | --- |
| 1440 × 900 | [Desktop](references/a-r1-1440-en.png) | [Desktop](references/a-r1-1440-ua.png) |
| 390 × 844 | [Phone](references/a-r1-390-en.png) | [Phone](references/a-r1-390-ua.png) |

Source checkout `/Users/Andrii/Code/Pet/tea-taster`. Keep the temporary `frontend/stories/WheelLetteringPrototype.stories.tsx` and its exclusive `frontend/stories/WheelLetteringPrototype/` folder (fonts.css, Source Sans 3 and Lora variable Latin/Cyrillic files and licenses) until comparison passes. Preserve LiveFixture, liveDraft, shared assets and this evidence. Only A remains in this review.

## Goals / Non-Goals

Preserve the relative size and direction of all labels while improving the spacing of short words and the contrast between choices. Keep the whole wheel between the desktop panels and above phone selections. No new controls, viewport scaling, translations, layout changes, data writes or changes to saved versions.

## Decisions

1. **Shared type roles.** Keep the wheel token for choices and introduce a wheel category token. Supply local Source Sans 3 variable (Fontsource 5.3.2) and Lora 400 (5.3.1) in Latin and Cyrillic with the licenses. The current Lora 500 heading files alone cannot reproduce 400. Isolate category loading so existing headings remain at 500. Prefer variable Source Sans 3 for exact intermediate weights. Use system fallbacks appropriate to each role. Retire obsolete Fira assets after a reference check. Update Foundations, component documentation and generated tokens. Verify actual offline glyphs and fallback before integration.
2. **One renderer.** Use the shared AromaCircle SVG and ArcLabel. Keep categoryLabel at 400 and preserve its family and subgroup size hierarchy. Set choices to 450 with 0.035em tracking, 585 for unselected pointer hover and 720 for selected, including when hovered. Remove only the text stroke. Retain the highlight and border, focus underline, keyboard activation, tap targets and read-only review behavior. Unselecting restores the applicable hover or resting state.
3. **Stable fit.** In AromaCircle compute outer text length as min(247, localized label length × 22 × 0.68) in SVG units, matching A. Keep the current character and taste length formulas, paths, anchor points and caps. Recompute on locale changes. The prototype adjusts the DOM after render. Use declarative SVG attributes in production to avoid a visible resize. Do not copy its observer or global styles.
4. **Coverage.** Update permanent Foundations and Pages/Live tasting/Wheel Typography stories. Reuse Guest, Empty, One Infusion and Public to cover interactive and read-only states. Check the same fixture at both reference sizes and languages, including visual differences from the latest integrated workspace.

## Risks / Trade-offs

- A fallback may map multiple weights to one face. Keep sector feedback visible, test blocked fonts and check glyphs including Ґ, Є, І and Ї.
- Extra spacing can compress longer words. Check all 142 choices at each weight for collisions and inspect long words, curved text and selected highlights at actual size.
- Shared stories and references can shift with other workspace changes. Integrate their latest versions before reviewing individual board differences. Revert font roles, assets, renderer and references together if necessary.
