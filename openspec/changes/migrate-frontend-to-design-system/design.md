# Adopt the design system across the frontend

## Context

Layout currently wraps detail and Trash in legacy styles. Shared results bypass Layout entirely. Drafts, session, Tracking and Share mount their own dialogs. Many page styles are coupled to .paper or .workspace ancestors.

Reference in *Tea Taster · Tasting workspace and history (1).html* — boards 1, 2, 3, 5, 6, 7 and 9. See [the proposal](proposal.md) for scope and sequencing.

## Goals / Non-Goals

- **Goal** — Make all existing frontend surfaces consume production components with the same semantics while feature views migrate in parallel.
- **Outside this change** — Changing endpoints, account state, draft storage, catalog artwork or introducing the later review, filter and phone behavior early.

## Decisions

### 1. Migrate by surface

Keep this change responsible for integration and the shared components. In section 1, extract the following ownership boundaries with unchanged behavior and tests. At task 1.3 hand feature-specific modules to the corresponding change. After handoff, avoid editing those files from this change.

- Keep Timeline responsible for applied query, page, fetch and state transitions. Extract HistoryFilters with value, options and onApply, and HistoryResults with records, load state, clear and start callbacks. Extract MemberHeading from pages/index.tsx so the history card change owns compact actions. The filters and cards changes can now work independently.
- Keep the header, Layout, common overlays, Metadata fields, shared wheel renderer and route-neutral templates here. Give the review change exclusive ownership of Result, ReviewWheel, pages/tastings and pages/share. Pass the owner action area through a slot.
- Hand the live route, Tracking, Counter and Save composition to the phone change. Give the tray change ownership of AromaList rendering and groups. Pass a controlled disclosure state and active number into the tray, with desktop defaults for existing consumers.
- Use feature-local styles and colocated stories. Reserve globals.css cleanup and shared responsive.spec.js updates for this change after integration. Each feature owns separate focused browser cases.

The table describes integration coverage, including views supplied by the other changes. A global selector rewrite would miss portaled controls and make regressions hard to localize.

| Surface | Components and acceptance anchors |
| --- | --- |
| Shell | Header, NavigationDrawer, ProfileMenu and LanguageMenu. Retain 48 px header, 300 px drawer, 248 px profile panel, avatar outline and conditional email. |
| Guest | GuestLayout and interactive AromaWheel preview. Preserve the 460 px introduction, 764 px preview, hint and first-pick draft flow. |
| History and library | ListingLayout, FilterBar, TastingCard, TeaRow and TeaEditor. Preserve 880 px column, inline editing, impact notice, hidden year and archive disclosure. |
| Live | TastingWorkspace, TastingDetails, InfusionPanel, AssignmentMatrix, wheel controls and Save footer. Keep 270/840/270 reference geometry. |
| Results and Trash | Supply system surfaces, ratings, actions, confirmations and metadata fields. Migrate Trash here and verify both result routes after review integration. |
| Overlays | Use shared dialogs and focus treatment for sign-in, session and storage failures, draft replacement or collision, retry, sharing and purge. |

### 2. Keep the public boundary

Mount presentation providers independently from session providers. Pass data, events and optional owner controls into visual compositions. Leave /share/[token] on its existing public-only request path. Keep loading, failed and guest states distinct. Removing the header bypass would introduce unnecessary account requests.

### 3. Retire old styles progressively

Move shared visual rules out of globals.css and into component modules. Keep reset and root theme loading global. Preserve the geometry and selection behavior of the SVG renderer while giving it design-system typography and toolbar tokens. Update queries that depend on the old class structure in tests and validation focus code. Remove obsolete Label and AromaListItem paths only after replacing their remaining test coverage.

## Risks / Trade-offs

- **Provider changes disrupt focus or pending drafts** — Keep controllers mounted, verify Escape, focus restoration, offline retry and sign-out.
- **Mixed old and new specificity** — Delete selectors only after the final consumer migrates and verify both private and public portal output.

## Migration Plan

Extract boundaries first. Integrate the shared shell and templates independently of the feature views. Retire legacy rules after those views have landed. Verify corresponding mobile and desktop stories and routes after each. Roll back the affected presentation batch together with its scoped styles, retaining the shared foundations.
