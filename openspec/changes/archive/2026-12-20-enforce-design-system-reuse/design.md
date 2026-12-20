# Enforce design-system reuse and verify the reference screens

## Context

The current lint script covers selected directories and imports the Next configuration. Playwright tests include exact geometry checks and generated screenshots, with account scenarios conditional on MOCK_OAUTH. Existing design-handoff/screens images predate the update.

Reference in *Tea Taster · Tasting workspace and history (1).html* — all 19 boards. Board numbers below follow the updated export order. See [the proposal](proposal.md) for scope and sequencing.

## Goals / Non-Goals

- **Goal** — Expose one repeatable developer command with separate diagnostics for source boundaries, stories, visual layout and interactions.
- **Outside this change** — A hosted review service, new deployment requirements, styling Django admin or treating an automatically captured screenshot as approved.

## Decisions

### 1. Check the production source boundary

Design npm run verify:design to aggregate the frontend source checks, catalog coverage, interaction and accessibility reports, and visual comparisons. Use syntax-aware linting for JSX imports, direct native controls, inline CSS, vendor styling and SVG literals. Parse stylesheet declarations and custom-property fallbacks. Check font shorthand, families, color formats, named colors and unapproved aliases. Require visual declarations to use tokens and shared controls, with roles for inherited color, transparent paint and approved wheel rendering. Keep ordinary semantic containers, runtime dimensions and test fixture input valid. Report file, line, failed rule and a replacement. A grep-only scan misses shorthands and flags fixture data.

Keep a narrow auditable exception list for token definitions, generated output, versioned data and printed wheel geometry. Verify the list with positive and negative fixtures. Keep app code and actual wheel tools under inspection. Let Storybook own export-to-story matching. Integrate its existing report rather than maintaining a second enumeration.

### 2. Assign one comparison to every board

Create a manifest of deterministic story IDs or browser cases with the following content. Use 1440 × 900 unless otherwise specified. The design board uses 1440 × 3200 and phone boards use 390 × 844.

| Board | Fixture and check |
| --- | --- |
| 1 | Desktop workspace, two groups, second current, invalid tea and inline brewing |
| 2 | Member history, Resume, two filters and three complete cards |
| 3 | Same history with navigation drawer, dimming and active destination |
| 4 | Spring Mist review, infusion 2, two highlights and missing measurements |
| 5 | Guest welcome, complete interactive wheel and Lemon hint |
| 6 | My teas, row editor, archive footer and correction notice |
| 7 | Profile open on history with email and undimmed background |
| 8 | Combined review, three highlights, repeated Lemon and both brewing groups |
| 9 | One-page design system with foundations and production examples |
| 10 | Empty tracked infusion 1, prompt and unavailable Save |
| 11 | Open inline seven-field filter editor with Type and From applied |
| 12 | Phone tasting in English, collapsed Details and active second group |
| 13 | Equivalent phone tasting in Ukrainian |
| 14 | Phone history with one applied type and compact cards |
| 15 | Phone filter sheet with backdrop, editable fields and actions |
| 16 | Crowded tray, six groups with group 3 current |
| 17 | No matches for Black and Lemon with two recovery actions |
| 18 | Ukrainian desktop tasting with translated validation and controls |
| 19 | Same-tea comparison story with 15 distinct card chips and 16 occurrences |

Capture reviewed references during implementation from the supplied updated design and matching production fixtures. Record approved intentional adaptations, including tracking access, disabled empty Save, conditional owner actions and phone Clear all. Commit only the approved deterministic test assets and manifest. Keep lookups independent of a Downloads path or a production account. Treat placeholders as fixture data. Static reference wheels are visual evidence only.

### 3. Separate deterministic and integrated checks

Pin browser engine, font environment, time zone, clock, viewport and device scale. Wait for loaded fonts and measured SVG bounds before capture. Compare reference geometry within one CSS pixel at default zoom, exact token values and selected IDs separately from pixel diffs. Start with exact image matching in a pinned renderer and document narrowly reviewed tolerances for rasterization. Keep expected, actual and diff on failure. Never update baselines during verification.

Use fixtures for repeatability and the README disposable Compose stack for authenticated journeys. Cover 320 × 568, tablet orientations, 740 × 360, 200 percent zoom, input focus, touch, keyboard and long translations outside the primary board set. Keep per-run failures and skips visible. A clean static run cannot certify authenticated integration.

## Risks / Trade-offs

- **Tooling conflicts with Storybook setup** — Build fixtures independently and take package and lockfile ownership only after the catalog tooling handoff.
- **Parallel screens make early baselines stale** — Run checks in reporting mode during migration and require a clean full run after the other ten task lists pass.

## Migration Plan

Start the verification rules and board mapping immediately, integrate commands when the catalog tooling is available, then enable strict enforcement after reviewing all migrated views. Revert an erroneous rule or baseline with its fixture and rerun affected checks. Preserve product changes and previous approved baselines.
