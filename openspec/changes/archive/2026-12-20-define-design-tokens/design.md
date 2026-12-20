# Define the Tea Taster visual foundations

## Context

The global stylesheet defines two sets of body and form defaults. Header avatars, the scrim and the wheel also embed values in JSX or modules. The share route exits early in pages/_app.tsx, bypassing normal providers.

Reference in *Tea Taster · Tasting workspace and history (1).html* — board 9, Design system · one page (1440 × 3200), with sizing variants from boards 4, 8, 12, 14 and 15. See [the proposal](proposal.md) for scope and sequencing.

## Goals / Non-Goals

- **Goal** — Give every rendering surface the same values before migrating individual controls.
- **Outside this change** — Component markup, new fonts, a theme switcher, changes to stored wheel snapshots and page redesigns.

## Decisions

### 1. One authored source for CSS and React

Use typed semantic tokens in frontend/design-system/tokens and generate deterministic CSS custom properties from the same values for initial paint. Derive the Material UI theme and component defaults from the typed source. Use a direct generation command in the token module during development. Coordinate script registration with the Storybook package owner. Attach the CSS at the document root so portals inherit it. Place the theme provider above the public/private split without mounting session or draft providers on shared pages. A theme limited to Material UI would leave CSS modules, native controls and SVG outside it.

| Role | Values in board order |
| --- | --- |
| Surfaces | paper #f5f1e6, panel #fbf8f1, field #ffffff |
| Lines | rule #d9d0bd, card #e0d7c4, control #b9ad94, chip rgba(33,26,21,.2) |
| Ink | body #2b241d, soft #504738, muted #6b5f4e, chip #211a15 |
| Action | green #34533f, on-green #ffffff, focus #3f6b57 |
| Celadon | tint #e3eee6, line #8fb5a0, ink #2f5a49 |
| Other | stars #7a4a1c, error #96331e, avatar #8c8678 |
| Layers | scrim rgba(43,36,29,.4), popover 0 6px 20px rgba(43,36,29,.12) |
| Interaction | focus 2 px with 2 px offset, disabled opacity .55 |

### 2. Name styles by use

Use Georgia, "Times New Roman", serif at 500 for display 48/1.08 with −0.02em tracking, desktop page 28, review name 26/1.15, phone page 24, empty title 22, record 19 or phone 17, sheet 18, brand 17, panel 16 and brewing 14. Use system-ui, -apple-system, "Segoe UI", sans-serif for lead 16/1.55, body 13/1.4, button 13 or prominent 14, captions 12 and history chips 11.5. Semantic roles allow independent changes to equal-sized text.

Use spacing steps 4, 6, 8, 10, 12, 14, 16, 18, 24 and 40 px. Name specific layout dimensions separately, including 28 px list inset, 48 px header, 270 px panels, 880 px column and 44 px hero inset. Radii are 6 control, 7 chip, 8 group, 10 panel, 14 sheet top and round for avatars. Distinguish 32 px faces, 36 px desktop Save, 40 px hero and sheet actions, 44 px phone Save and targets, 26 px live/review and 22 px history chips.

### 3. Protect the wheel palette

Keep the separate printed Arial Narrow/Arial/sans-serif stack and fixed illustration inks as named wheel tokens. The printed palette for examples comes from backend/tea/seed/print.json and white for the inner rings. Production uses saved leaf color, nearest colored ancestor through root, then white. Timeline summaries already resolve this on the server. A single global lookup by family would silently recolor historical sessions.

## Risks / Trade-offs

- **Generated CSS drifts** — Compare generated output against typed values during checks and include it before any render.
- **Early theme adoption leaks into old controls** — Start with scoped component defaults and check public, member and portal computed styles before retiring global rules.

## Migration Plan

Hand off theme exports and their standalone checks at 1.3 so the library and Storybook can integrate concurrently, then wire both entry paths and verify SSR, hydration and production builds. To roll back, restore the provider entry and stylesheet imports together before reverting token consumers.
