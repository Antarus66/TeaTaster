# Page comparison and implementation decisions

## Context

The [proposal](proposal.md) covers the six 1440 × 900 desktop frames in `Tea Taster · Tasting workspace and history.html` (SHA-256 `92544f211df4f22f575ca6c3babfd3829e55daa56c2dd155381c76ba9b90d207`). The open menus are states of history. Guest and member home share a route. The seventh board is excluded.

The baseline is the application at `8ef2f95`. The [handoff screenshots](../../../../design-handoff/Tea-Taster.md) were captured at `8fb5aa3`. The frontend, backend and main specs are identical between these revisions. The comparison uses those captures, the current source, tests and the exported frame markup. Measurements describe desktop reference proportions.

### What changes on screen

| Export frame and current capture | Today | Export |
| --- | --- | --- |
| Title page · guest [home](../../../../design-handoff/screens/home.png) | A centered decorative banner repeats the product name. Start opens a blank tasting. Sign-in lives in the header. | A vertically centered introduction about 460 px wide sits beside a 764 px wheel. “Name what you taste.” leads into a no-account explanation, Start, a second sign-in path and three numbered rows about picking, infusions and saving. A dark hint near Lemon explains tap to start. |
| Home and history · desktop [history](../../../../design-handoff/screens/history.png) | The same banner pushes results below Trash and a seven-field form. Filter and Clear filters are always present. | An 880 px centered column starts with a compact title, secondary Resume and primary Start. A ruled single row has Filters, removable labels such as Type · Oolong and From · 1 Nov 2026, and Clear all. Three example cards fit in view. |
| Home and history · desktop [filtered results](../../../../design-handoff/screens/filtered.png) | Each article runs the link, local timestamp, type, producer and stars together. No choices appear. | A stacked card puts the prominent underlined tea name opposite the date and type and producer opposite the stars. Smaller noninteractive chips wrap below. Detail retains the time. |
| Menu open · desktop [member header](../../../../design-handoff/screens/history.png) | Transparent fixed toolbar with a grass home icon, brand, separate My teas link, globe and avatar. Trash lives in the page body. | A 48 px bar with a bottom rule places a hamburger and serif wordmark opposite the globe and account control. A full-height 300 px drawer dims the page, repeats the brand beside Close, highlights Tasting history and groups My teas and Trash under Library. |
| Profile menu open · desktop [profile](../../../../design-handoff/screens/profile.png) | A small account popup already shows an avatar, name and Sign out. The session endpoint supplies no email. | A roughly 248 px panel anchors under the top-right avatar. It separates avatar, name and conditional email from a full-width Sign out row. The page remains undimmed. |
| Tasting workspace · desktop [tracked](../../../../design-handoff/screens/tracking.png) | A wheel centered in the viewport sits on stained paper with empty space on the left. Tracking and Save float above picks at the right midpoint. | A plain warm surface, two equal bordered panels and a larger central wheel fill the area below the header. The right panel starts at the top with a heading, checkbox, current label, stepping controls and Edit infusions. |
| Tasting workspace · desktop [save](../../../../design-handoff/screens/inline.png) | Save opens a blocking dialog. Creation is the default, rating is a select and all recorded brewing sets appear together above Confirm save and Cancel. | Tasting details occupies the left panel. The sample shows an invalid empty selector with a message, New tea, four of five stars, notes and four measurements for infusion 2 in a two-by-two grid. Save tasting and a local-draft notice sit at the bottom. |
| Tasting workspace · desktop [picks](../../../../design-handoff/screens/overflow.png) | Large removable buttons repeat the infusion number in each label. Groups have headings without counts. | Bordered groups show counts. A tinted current group also says “current”. Compact color-matched chips each have a visible ×. Lemon appears separately in 1 and 2. |
| My teas · management [list](../../../../design-handoff/screens/collection.png) and [edit](../../../../design-handoff/screens/edit-tea.png) | An always-open form above separate articles handles both creation and editing. Archived teas disappear. | Add a tea sits across from the heading. An 880 px bordered list aligns Tea, Type, Producer and row actions. A highlighted editor replaces a row with Save, Cancel and the impact notice. The footer explains archiving and offers Show archived teas. |

The frames use smaller serif headings, compact controls, thin separators and restrained green emphasis. For visual review, the reference buttons and fields are typically 32 px high, live chips 26 px and history chips 22 px. Preserve usable target areas and space for translated text. Sample records, dates, validation, ratings, active filters and open panels illustrate states.

### Responsive acceptance checks

Only the 1440 × 900 layout comes from the export. The other cases are proposed adaptations. Use CSS pixels at default zoom for reference geometry and allow one pixel of rounding. Measure outer boxes and gaps with the short English sample content. Keep labels and controls legible when text needs more room.

| Viewport or change | Expected layout and checks |
| --- | --- |
| 1440 × 900 | Compare all six frames. Measure header, guest columns, wheel and side panels, history cards, collection rows, drawer and profile against the page scenarios. |
| 1920 × 1080 and 1280 × 800 | Keep history and collection centered and capped. Fit the circle inside the central cell and let each side scroll independently. |
| 768 × 1024 and 1024 × 768 | Stack the guest introduction and preview when needed. Place workspace controls below the wheel in portrait and beside it in landscape. Reflow editors when columns become too narrow. |
| 320 × 568 and 390 × 844 | Stack guest content and collection rows. Keep filter actions visible, chips wrapping and the workspace usable with inline Details. Check long account names and all menu actions. |
| 740 × 360 | Keep wheel and controls side by side. Scroll inside the active control area or menu to reach the last action. |
| Resize, rotation, 200% browser zoom and software keyboard | Recompute usable space, keep focus reachable and preserve unsaved edits, picks, wheel view, filters and active page. Check intermediate widths on both sides of each layout change. |

Exercise both languages and keyboard and touch input. Check for document width overflow, overlapping hit areas, missing text and obscured actions. Only the workspace constrains document height. Keep the two-dimensional assignment matrix and the filter label strip independently scrollable. Test a real software keyboard or record that only viewport reduction was simulated.

## Goals / Non-Goals

- Keep one draft and one live renderer per tasting. Preserve the current URL, ownership, localization, offline and explicit-write contracts.
- Treat the export as a desktop reference. Its static wheel images, example data and placeholder links do not define runtime behavior. The adaptations below cover interactions and smaller screens missing from the frames.
- Limit changes outside the depicted pages to shared header integration and the two read APIs. Preserve the separate public share route, private corrections, Trash operations and original wheel artwork. No design-system work or new UI dependency is needed.

## Decisions

### 1. Share navigation and separate page widths

Keep the existing session provider and header in `frontend/components/Layout.tsx`. Use the wordmark as Home after the grass icon disappears. Use the existing drawer and popover facilities in Material UI with localized triggers, focus return and one open surface at a time. Guest drawer contents are inferred as Home and Start. Keep profile email conditional on data actually supplied. Adding identity fields or provider permissions solely to fill a placeholder would expand the privacy scope.

The current constrained container and global `main`, button and form rules would squeeze the guest wheel or give every action primary emphasis. Scope the new layouts to their routes. Let guest home and tasting use the available width, cap history and collection near 880 px and account for header space once on existing detail and Trash. Preserve the header bypass for `/share/[token]`.

Use the available content width and visible height to select a layout. Reference dimensions describe the desktop composition. Rigid widths would clip translated controls and landscape forms. Let actions wrap and give text columns room to shrink and break long strings. Constrain menus to the visible area and scroll their contents when necessary. The drawer dims the page. Profile leaves it undimmed, exposes the expanded state and keeps an outline around the avatar until dismissal, independently of keyboard focus.

### 2. Start a guest draft from the chosen leaf

The guest copy and hint imply direct start. The proposed behavior carries that leaf into the tasting. Reuse the live circle with a preview callback and localized pointer and focus hint. A static image link would lose the selected identity and keyboard access. Load the preview only for a resolved guest. Keep Resume usable if the preview fails.

Extend the guarded start in `Drafts.tsx` with an optional initial leaf ID distinct from the existing Taste again tea ID. Capture time at activation or confirmed replacement, recheck the current wheel, validate membership and persist the initialized draft with its first pick in one operation. Route only after persistence. Clear the intent on cancel or Resume. A stale preview must never substitute a similarly named leaf. Preserve direct workspace initialization, owner locks and storage retry.

### 3. Size the wheel from the center area

At the reference size, 14 px outer insets, two 270 px panels and two 16 px gaps leave 840 px across. A 48 px header and 6 px top and bottom insets leave 840 px vertically. The center is now (720, 474). The old equal header margins yielded a 772 px square centered at (720, 450). Keep the circle proportional at other sizes by measuring the central cell alone. Independent panel overflow prevents field errors or long selections from resizing it.

This replaces the transparent overlay, visible stains and midpoint assertions in `aroma-tasting-layout` and `frontend/browser/print.spec.js`. Preserve the label collision, highlight, zoom and no-document-scroll checks. When both side panels would crowd the wheel, combine selections and inline Details into one switchable region below or beside it. Keep the circle mounted and measure the remaining area after the header and controls. Let the active panel scroll, including the save footer when the keyboard reduces the available height.

### 4. Keep a single source of draft values

Replace the Save dialog and its reopen-after-login flag with an owner-bound details panel. Keep sign-in, draft conflicts and the assignment matrix as dialogs. Load active teas and types for a resolved member and distinguish pending lookup, failed lookup and confirmed unavailability. Use an explicit new-tea mode, preserve optional year and recover existing inline drafts. Keep the private correction form independent of this presentation.

Reuse the draft's session key 0 and numbered brewing entries. Display the current key only. Keep values when switching or disabling tracking and validate every submitted group, including those outside the visible fields. The existing submission rules derive recorded numbers from picks. Sending every visited number would create invalid empty groups. Keep rating and notes at session level and let the selected star be cleared. Preserve the frozen pending request, ownership recheck, matching receipt, retry and conflict paths in `Save.tsx`.

Use existing localized group ordering and occurrence toggles. Separate remove actions from inert labels, identify the infusion for assistive technology and keep the wheel highlight tied to the active number. Keep interactive live chips distinct from passive history chips and removable filter labels.

### 5. Separate applied filters from the editor

Use a draft criterion and value in an anchored editor, committing on Apply. Keep applied values in the timeline, keyed by the existing query parameters. Derive query and translated labels from those values. An uncontrolled hidden form would lose values on close. Preserve browser time zone, inclusive dates, historical aroma IDs, 20-item pages and stale-response protection. Only the middle label strip scrolls. A history card grows vertically for long choices.

### 6. Return original choices with each timeline item

In `backend/tea/tastings.py`, use a timeline-specific extension of `Summary` with `choices: [{id, en, ua, color}]` on each result of `GET /api/v1/tastings/`. Mirror it in the timeline client. The base summary is also used by detail and Trash. Keep those responses unchanged.

Batch the page's picked IDs and reuse a per-version lookup built while resolving historical filter choices. Traverse the saved hierarchy to resolve labels and inherited colors, including the root and white fallback in `Aroma.getColor()`. Emit one entry per distinct picked ID, even after filtering. Preserve the separate top-level `aromas` options. They combine records and cannot describe membership or colors across versions. Fetching one detail per card would transfer entire wheels and multiply requests.

The three sample cards do not establish a sorting rule. For example, Spring Mist displays Fresh before Sweet, whereas the catalog traverses Sweet first. Leave history chip ordering unspecified. Compare card contents by identity, label and color. The existing localized alphabetical order within live infusion groups remains unchanged.

### 7. Keep the archive separate from active tea selection

Use an inline editor keyed by tea ID or new entry. Place creation at the top. Show only name, type and producer in My teas, including stacked rows and the archived list. Keep the historical impact warning for edits. Omit `year` from collection POST and PATCH payloads. The shared `fields()` helper can convert an absent year to null, which would erase an existing value on edit. Keep the optional year in storage, the API, tasting details and the workspace's separate New tea flow.

Add an owner-filtered, archived-only `GET /api/v1/teas/?archived=true` to `backend/tea/teas.py`. Load it on disclosure and refresh it after archiving when open. The ordinary list must stay active-only for existing selectors. The frame shows browsing only, so the proposed section is read-only. No restore or delete operation is introduced.

## Risks / Trade-offs

- Compact controls and long Ukrainian text → test keyboard focus, touch separation, wrapped rows and both orientations. Avoid overlapping enlarged hit areas.
- Hidden invalid measurements or stale local writes → surface the failing group, keep ordered draft writes and freeze exactly the submitted revision.
- Repeated IDs across wheel versions → test different names and inherited colors for the same ID alongside duplicate translated labels and a retired choice.
- New controls invalidate existing browser selectors → scope queries to their page region, distinguish header sign-in from other actions and replace modal and geometry assumptions while keeping the behavioral assertions.

## Migration Plan

Deploy the additive query and timeline fields with the updated OpenAPI schema first, then the frontend. No stored records or draft schema require conversion. Test a pre-change draft, including a pending save, through reload and retry. Roll back the frontend first if needed. Older clients ignore the additional timeline field and continue requesting active teas.
