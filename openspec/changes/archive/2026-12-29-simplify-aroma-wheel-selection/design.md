# Design

## Context

The [proposal](proposal.md) covers the motivation. Style previews can display different artwork from the pinned edition. The rendered wheel determines whether a category opens separate choices and which aromas belong in the keyboard order.

### Approved reference

[A · Label only](evidence/Shino-en-desktop.png), revision 1, story ID `pages-prototypes-aroma-selection--a`. The user selected this rendered option. The reference comes from the main working tree at `90c6137c14577a40ad0ac0d80d90c36ffb9c9856`, including local artwork and catalog edits. Use the images below to compare the actual rendering.

| Reference | What to compare |
| --- | --- |
| [Shino desktop, English](evidence/Shino-en-desktop.png) | At 1440 × 900 only Floral has hover emphasis. Picks stay in the right scroll. |
| [Shino phone, Ukrainian](evidence/Shino-ua-phone.png) | At 390 × 844 the opened subgroup offers individual aromas below the wheel. The active infusion and Save remain available. |
| [Glazed Cup desktop, English](evidence/Glazed-en-desktop.png) | Garden flowers opens in the center. The right scroll contains the selected occurrences. |
| [Citrus phone, English](evidence/Citrus-en-phone.png) | The compact list exposes choices without a family selector. |

The temporary story was retired after comparison. The [verification log](tasks.md#implementation-and-verification) lists its permanent replacements.

## Goals / Non-Goals

Give every category activation a visible destination and keep each individual aroma reachable. Preserve the existing scroll layout, wheel geometry, published identities, color and strength semantics. Keep saved data, API contracts, default edition, release decisions and profile renderers unchanged.

## Decisions

### Resolve behavior once per rendered wheel

Use a typed presentation decision in the design system, derived from the resolved artwork, Flowing hues variant, measured diameter and surface. The circle and its host must agree on whether a list exists. Reuse the production size measurement and thresholds. Phone detection alone fails on short landscape screens. Do not couple the decision to translated names, a default wheel, entitlement or the presence of a shelf.

| Displayed Full wheel | Family and subgroup behavior | Where aromas appear |
| --- | --- | --- |
| Detailed Shino, Cloudy Mountains or Citrus above 620 CSS px | Passive | Rim |
| Shino, Cloudy Mountains or Citrus through 620 CSS px | Open the corresponding choices | Existing compact list |
| Glazed Cup, Flowing hues above 580 CSS px | Inspect in the center | Rim and center, one keyboard stop per aroma |
| Flowing hues through 580 CSS px | Inspect with compact caption | Existing compact list |
| Mountain fan | Folds switch the visible list. Headings within it are passive | Fan list |
| Tea Room, original Minimalist, Lotus folio, Ink currents, Ripple pools and other direct layouts | Passive wherever there is no separate presentation | Existing individual targets |

Miniatures and projections retain their existing non-editable wheel artwork. Review exposes inspection where applicable and omits mutation callbacks. Pending saves retain their lock.

### Implement shared behavior before integration

- **Readability.** Represent the available destination with a small literal union such as `'none' | 'center' | 'list' | 'fan'`. Narrow it at the renderer. The fan retains its own fold handling. Avoid scattered style checks in each event handler.
- **Predictability.** Omit activation callbacks, pressed semantics, pointer cursor and tab stops for passive tiers. Keep localized names, SVG hit boundaries and transient hover through shared styles and tokens. Preserve label weights where the artwork requires them. Disabling pointer events on the whole band can retarget taps to an adjacent choice. Keep touch redirection and intensity handling limited to valid targets.
- **Cohesion.** Keep compact navigation and focus return with the existing Shino shelf and Flowing inspection provider. Remove the selector and empty overview from the shared family browser. Reuse its grouped choices, localized headings, intensity editor and scroll region. Render it only for an opened compact list. Keep the compact wheel controls available to change groups or dismiss inspection. Gate the shared rim note's automatic inspection so neither Citrus nor Cloudy Mountains can latch a group after a direct pick.
- **Coupling.** The tasting feature owns draft edits and infusion selection. Shell owns guest start. The result organism owns read-only presentation. Pass the same decision to the relevant panel and circle using their existing composition boundary. Leave the existing aroma and intensity callback contracts intact. No new persisted state or dependency is required.

### Manage focus and transitions

The presence of an actual compact list determines which controls can receive focus. A center copy in Flowing hues must never remove its corresponding rim stop. Repeated activation or Escape closes inspection and restores a reachable opener. Respect an active intensity popup or dialog first. On resize retain the inspected group when it still has a destination, otherwise clear inspection and move displaced focus to a corresponding visible choice or the wheel. Never steal focus from an unrelated field. Reset transient state when switching artwork or draft, preserving committed picks. Use the existing localized guidance that matches the available action.

### Verification and handoff

First exercise the shared controls at both sides of each threshold with component tests and typed stories. Compare permanent Aroma circle, Family browser, live tasting, guest and review stories with the approved captures. Check English, Ukrainian and Czech, empty and populated selections, keyboard, touch, pointer, pending and read-only states. Run the design and frontend suites serially because both write the same catalog. Run the affected browser journeys through the gateway.

## Risks / Trade-offs

- Smaller direct targets on a detailed wheel → keep each aroma keyboard reachable and preserve native zoom, focus and press-and-hold behavior.
- Hidden selectors can still take focus, and hidden lists can suppress rim stops → remove redundant controls from rendering and test keyboard traversal before and after resizing.
- A compact guest Shino preview can lack a mounted shelf → verify an actual list destination before enabling group actions and provide the same compact path to an individual guest pick.
- Existing browser checks expect a detailed companion list → update those expectations while retaining their checks for strength, filtering and historical identity. Review visual differences before changing any baseline.

## Migration Plan

Ship the shared interaction and all consumers together. Existing drafts and results require no conversion. Reverting the frontend change restores prior navigation without altering stored tastings.
