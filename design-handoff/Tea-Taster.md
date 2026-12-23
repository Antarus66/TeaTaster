# Tea Taster · Design system handoff

**20 December 2026 · current UI captured at 8fb5aa3 · English and Ukrainian · browser app**

> **Brief for the design AI**
>
> Keep the aroma wheel exactly as it looks today. Redesign the controls around it to feel lighter and more orderly. On the home page, give the tasting records the most space. Start with the two screens below, then extend the system to collection, private and public review, and trash.
>
> **The owner's redesign requirements below take priority over conflicting layout instructions in the current specs.** The 86 screenshots show the starting point. Preserve the existing product behavior wherever the owner has requested only a visual change.

## Owner's redesign requirements

### A. Keep the wheel in proportion

The wheel's fine print is intentional. Its scale, typography, muted sectors, inner rings and teapot already work. The surrounding chips, buttons, inputs and dropdowns look disproportionately large next to it. **Keep the wheel as the visual reference for the whole interface.** Reduce the visual weight, height, padding and type size of the surrounding controls together. Keep labels readable and give compact controls generous click and touch areas.

Review the current [empty wheel][screen-wheel], [tracked picks][screen-tracking], [full selection panel][screen-overflow] and [save dialog][screen-inline] side by side. Design the following desktop workspace for `/new-degustation`.

| Left · Tasting details | Center · Aroma wheel | Right · Infusions and selections |
|---|---|---|
| Move the complete Save form here. Keep it available while tasting. | Preserve the circle, its detail, zoom, interaction and centered position. | Give the panel a stable structure and align its contents from the top. |
| Select or create a tea, enter rating and notes, and record temperature, water, weight and duration for the session or recorded infusions. | Keep the diameter stable when switching infusions, filling fields or adding chips. | Keep tracking, the current infusion number, − / + and Edit infusions together. Clearly distinguish the current infusion from the others. |
| Keep explicit Save, validation, pending state and retry next to the form. Remove the Save modal. | Leave enough breathing room around the outer labels to read the wheel. | Put compact, removable, color-matched chips below the controls. Group them by infusion when tracking is on. Let long lists scroll independently. |

The right panel should keep its structure from the first pick through the twentieth infusion. Avoid floating the whole group at the wheel's vertical midpoint. Keep the controls in place when the number of picks changes.

**Behavior to retain.** Guests can taste immediately. Show the sign-in path in the details area before collecting private metadata. After sign-in, keep the draft and reveal the form. Entering values updates the local draft. Only an explicit save creates the server record. Keep the assignment matrix, draft conflict handling and recovery flows available.

**Suggested narrow-screen adaptation.** At phone widths, keep the wheel and current infusion within reach. Try an inline Details section that expands in place, with selections below the wheel. Show how to move between details and picks without losing edits, covering the circle with a save dialog or scaling three desktop columns down to phone width. The exact mobile arrangement is open.

### B. Make history the first thing people see

Compare the current [guest landing][screen-home], [signed-in history][screen-history] and [phone history][screen-history-phone]. The oversized welcome panel and expanded filters occupy most of the first screen. A returning taster should be able to scan recent teas immediately.

1. **Shrink the heading area.** Replace the tall decorative panel with a restrained heading and compact action row. Keep Start a degustation and, when there is a draft, Resume easy to find. Apply the same restraint to the guest landing page.
2. **Move secondary navigation into the header.** Use a three-line menu button (☰) that opens a menu or side drawer. Group My teas and Trash there for signed-in users. Remove the standalone Trash button from history and the separate My teas link from the header. Keep language and account controls accessible.
3. **Keep filters on one line.** Initially show only a quiet filter bar with a Filters button. Hide the seven fields and Clear filters. Opening Filters lets the user choose a criterion and enter its value. Applying it returns to the same line with a removable label for each active filter. Keep all existing criteria, combinations and clearing behavior. Show Clear all only with active filters. Let just the active labels scroll horizontally when space runs out. Keep the Filters button reachable.
4. **Redesign each record around the tea and its flavors.** Keep the tea name as the link, the local calendar date, type, producer and rating when available. Omit the clock time on the card. Preserve the full timestamp in storage and display both date and time on [the detail page][screen-detail].
5. **Show every selected taste on the card.** Include aromas, taste and texture, and character. Use a smaller read-only variant of the live chips. **Each background color must exactly match the chip for that choice on the tasting's original wheel.** Keep the label visible. Let the chips wrap to additional lines, including on phones. The one-line rule applies to filters only.

Example showing the intended information hierarchy with illustrative data. The bracketed items represent controls or chips. Use the actual chip colors in the design.

```text
☰   Tea Taster                                      EN   Profile

Tasting history                       [Resume]   [Start a degustation]
[Filters]   [Type · Oolong ×]   [Rating · 4 ×]             Clear all

Spring Mist                                            20 Dec 2026
Oolong · Cloud Ridge                                       ★★★★
[Lemon]  [Rose]  [Fresh]  [Sweet]
```

**Suggested treatment for repeated picks.** Show each distinct choice once on a history card, even when it occurs in multiple infusions. Keep all occurrences on the detail page. Use stable choice IDs to distinguish identical translated labels. The history chips are informational, the live chips remove picks, and filter labels remove filters. Make these three behaviors clear.

**Implementation dependency.** The current timeline `Summary` in `backend/tea/tastings.py` returns tea, timestamp, rating, tracking and ID. It lacks per-record picks and chip colors. The global aroma filter list cannot supply those associations. Plan for a compact list of selected IDs, English and Ukrainian labels and resolved chip colors per summary. Resolve inherited colors using each saved wheel, following `Aroma.getColor()` in `frontend/models/aroma/AromaTree.ts`. This preserves colors after catalog edits and avoids fetching a full wheel for every card.

### C. Bring the calm of a tea ceremony to the whole product

The owner wants a minimalist interface with the quiet rhythm of a Chinese tea ceremony. Use space to separate tasks, keep related controls close together, and let the wheel and flavor chips carry the color. Carry the same visual scale into the library, review pages, dialogs and menus.

**Visual references and suggested interpretations**

- [Tianzifang Tea House, Shanghai](https://www.teahousechina.com/pages/tianzifang-tea-house) describes wooden tables, handcrafted vessels and a quiet setting. Try warm paper, fine ink-colored rules and a clear place for each group of tools.
- [The Silk Lakehouse Tea Room, Hangzhou](https://www.shangri-la.com/hangzhou/thesilklakehouse/dining/restaurants/tea-room/) describes celadon tones and attention to each infusion. Try a restrained celadon accent for the active infusion while keeping the original chip palette intact.

Use these as cues for proportion, material and attention. Avoid adding large photographs, decorative banners or ornamental motifs that compete with the printed wheel.

### D. What to return for design review

Provide semantic tokens, typography and spacing scales, component variants and a map to the current components in §4. Label any additional design proposals. Show the following in English and Ukrainian, including keyboard focus and compact touch controls.

| Review frame | What to demonstrate |
|---|---|
| Desktop tasting at 1440 × 900 | Form, wheel and organized right panel together. Compare empty, tracked and crowded states at the same scale. Show one validation or retry state in place. |
| Phone tasting at 390 × 844 | Reach details, switch infusions and remove a pick without losing the draft. Include long Ukrainian labels. |
| Home and history at both sizes | Guest and member headers, open navigation, collapsed filters, filter selection, multiple active filters and zero results. Show recent cards in the first viewport when records exist. |
| Card and detail for the same tea | Compare date-only and full timestamp, a repeated pick, all three rings, a long chip list and exact color matching against the original tasting. |

**Spec reconciliation.** The new layout replaces the right-side Save placement and midpoint alignment in §8.3, especially “Full-height wheel and infusion controls” and “Stable centered wheel”. Keep the wheel stability and independent scrolling those scenarios protect. The left panel becomes the Save form described in the tasting-storage spec. The current atlas and copied specs below remain a record of the existing implementation and requirements.

**Reference guide** — Sections 1–2 document the current product. Section 3 offers additional recommendations. Section 4 pairs each component with screenshots. Section 5 separates operations tools. Sections 6–7 contain real bilingual content. Section 8 reproduces all 12 current OpenSpec files, with 43 requirements and 93 scenarios. No checkout or live login is needed.

## 1. Current product and navigation

A taster identifies aromas, tastes and character traits while drinking one tea. A tasting can cover one unnumbered set or several numbered infusions. The same leaf can occur in multiple infusions. The core design problem is keeping tiny, closely spaced labels legible while the taster moves between the wheel, repeated picks and brewing details.

| Page | Who and why | Entry and next action | Implementation |
|---|---|---|---|
| `/` | Guest landing or member history | Start or resume → wheel. Members can filter, open a result or visit trash. | `pages/index.tsx` |
| `/new-degustation` | Guest or member tasting | Direct load restores or starts a draft. Save → sign in if needed → confirm → history at `/?saved=<id>`. | `pages/new-degustation.tsx` |
| `/collection` | Member tea library | Header → add, correct or archive a tea. | `pages/collection.tsx` |
| `/tastings/[id]` | Owner review | History → inspect, correct, taste again, share or move to trash. | `pages/tastings/[id].tsx` |
| `/share/[token]` | Anyone with a valid link | Standalone read-only review with language and infusion controls. | `pages/share/[token].tsx` |
| `/trash` | Owner recovery | History → restore individual results or confirm permanent deletion of the displayed set. | `pages/trash.tsx` |

Paths above are relative to `frontend/`. The provider chooser, profile, draft conflict, matrix, save, share and purge are overlays. Tea editing and result correction are inline. There is no separate dashboard, registration page, infusion page or success page.

**Data that drives design**

- **Tea** is an owner-managed reference. Corrections change past and shared displays. Archive removes a tea from future choices and hides Taste again. Historical results remain readable.
- **Draft** lives in the current browser profile. It includes the start time, original wheel, selections, active counter, tea choice, metadata, hidden assignments and any pending submission. A loaded wheel supports offline work. Initial startup, authentication and server save require connectivity. Clearing site storage can lose drafts.
- **Saved tasting** keeps its original wheel, start time, mode and observations. Rating, notes and brewing quantities remain correctable. The current renderer draws the complete historical tree. Never substitute today's labels or drop retired choices.
- **Public link** is permanent and private until issued by the owner. Anyone with the URL can see the disclosed result including notes and subsequent corrections. Trash suspends access, restore revives the same URL, purge ends it. There is no link rotation, expiry setting or revoke action.

## 2. Current visual foundations

Observed in `frontend/styles/globals.css`, page and component CSS modules and SVG attributes. The frontend mixes Next.js Pages Router, React, MUI 7, native HTML controls, i18next and D3-generated SVG arcs. Values below describe today's implementation.

| Role | Current values and use |
|---|---|
| Canvas and type | White document, text #322b24, field labels #504738, wheel ink #241b19, chip ink #211a15. System sans body, Georgia 500 main headings, MUI toolbar title 15/20 px. Hero title clamp(30px,5vw,50px), −0.03em tracking. |
| Hero | #f1ede2, 24 px corners, 22–60 px padding, concentric #cad6b8, #b6a37b and #bc926c marks near 87% / 45%. Marks disappear at ≤600 px. |
| Cards and forms | #fcfaf6, 1 px #dfd6c6 border, 14 px radius, 18 px padding, 12 px vertical margins. Auto-fit grid, 170 px minimum where possible, 10 px gaps. Labels 14 px with 4 px gap. White inputs, #afa593 border, 6 px radius, 9 px padding. |
| Actions | Main buttons and action links #34533f with white text, 9 × 13 px padding, 8 px radius, 4 px margin, disabled opacity .55. Article links underlined green 600. Pressed review filter #865224 with 2 px #dfc5a2 halo. |
| Compact actions | Tasting, matrix and dialog action buttons #fffbf2, #aa9b80 border, 8 px radius, 6 × 9 px padding. Zoom tools are 34 px circles with 21 px symbols, #faf6ed fill, #735b3d stroke, #423423 glyphs, 3 px gaps. Some dialogs use MUI text buttons. |
| Feedback | Alert text #96331e. Fixed recovery strip at top 65 px, side insets 5%, 10 px padding, #fff8df fill, #986b38 outline, z-index 1400. Modal backdrops, white sheets, anchored menus and tooltips use MUI. |
| Wheel surface | Elliptical #f6f3eb → #eeeae0 → #e5dac5 paper, translucent brown stain rings and droplets, `public/grain.svg` at .14 opacity with multiply blending. Inner half-disc #d6a8ad at .58. Family colors in §6. |

**Responsive rules.** Normal pages use a large MUI container, centered 860 px main column and 82/42 px top/bottom padding. Public review uses a 900 px maximum and 20 px padding. Review wheels take the available width up to 82vh. These pages scroll normally.

The live tasting page fills 100dvh with hidden document overflow. Reserve 64 px above and below, 160 px on either side. The centered square takes the smaller available dimension. The right panel starts at the wheel edge, up to 320 px wide. Controls sit above the centered wrapping chips. At ≤599 px portrait use 56 px header space, another 68 px above and below the chart workspace, no horizontal reserve, and a full-width panel below the circle respecting the bottom safe area. At ≤599 px landscape use 48 px header space and 130 px side reserves. Resize without moving the wheel in response to picks. Scroll the chip region independently.

## 3. Design decisions to explore

These are recommendations for the next design, separate from the acceptance criteria.

1. Establish primary, secondary, quiet and destructive actions. Today archive, trash, restore and ordinary navigation can share the same treatment. Distinguish reversible actions from irreversible purge and draft replacement.
2. Keep the printed wheel recognizable. Preserve the client-specified order and central Tea Room emblem. Give users a way to understand zoom, current infusion and chip removal without relying on color or hover. Test focus order across the dense SVG and a keyboard path to bypass it.
3. Test the smallest interactive labels, counter, zoom tools and matrix cells with touch. Make horizontal matrix overflow discoverable. Keep row names, column numbers and confirmation accessible with long translations.
4. Clarify local versus server persistence, unsynced errors, and what becomes public. Reserve layout space for feedback. Some implementation errors currently use English strings or raw server details. Provide localized recovery copy and associate errors with fields.
5. Check transparent header overlap on long scrolled pages, contrast over every family tint, long tea names, wrapping URLs, 20 infusion groups and 20,000-character notes. Show how an empty collection and first tasting differ from zero filtered matches.
6. Keep scope aligned with `openspec/roadmap.md`. Export, photos, duplication, tea comparisons, per-tea timelines, account deletion, full offline startup and automatic sync are deferred. Admin and API readers are separate visual systems.

## 4. Product component inventory and screen atlas

Chromium production frontend, isolated local Django test environment, simulated OAuth identities, synthetic records. Desktop 1440 × 900, portrait 390 × 844, landscape 740 × 360 CSS px. Long documents use full-page captures. Overlays show their current scroll position. Phone images represent viewport sizes in Chromium. Session, start and submission failure examples use interrupted requests. Public URLs in examples belong to disposable test data.

### 4.1 Shell, identity and language

`Layout`, `Header`, `LangControls`, `LoginControls`, `ProfileCard`, `ProfileMenu`, `session.tsx`. Fixed transparent AppBar with a grass Home icon, flexible Tea Taster title, member-only My teas link, globe tooltip/menu and account action. Selected EN/UA menu item persists locally. UA sets HTML language to uk. Storage failure leaves in-page switching available. Translate accessible names as well as visible text. Browser date formatting and server-provided tea type names can differ from UI locale.

Session unresolved → no account control. Failed lookup → Retry session. Guest → Sign in dialog with GitHub, Google, Facebook and Cancel. A failed callback reopens the chooser. Member → avatar or fallback, profile tooltip, account card with name and optional email slot, Sign out. Sign-out returns home, hides account drafts and updates other tabs. Public review bypasses this shell.


**Guest landing and primary start action**

![Guest landing and primary start action][screen-home]

**Guest landing and primary start action · phone**

![Guest landing and primary start action · phone][screen-home-phone]


**Language menu and current locale**

![Language menu and current locale][screen-language]


**Provider choice and cancellation**

![Provider choice and cancellation][screen-signin]


**Member avatar menu**

![Member avatar menu][screen-profile]


**Session lookup failed**

![Session lookup failed][screen-session-error]


**Guest visiting the tea library**

![Guest visiting the tea library][screen-gate-collection]


**Guest visiting a private result**

![Guest visiting a private result][screen-gate-tastings]


**Guest visiting trash**

![Guest visiting trash][screen-gate-trash]


**Unknown route with framework fallback**

![Unknown route with framework fallback][screen-404]


### 4.2 Home, history and local recovery

`Home`, `Timeline`, `Drafts`. Welcome panel, guest brand or history heading, Resume when a draft exists, Start a degustation disabled until ready. The second-start dialog offers Resume or Discard and start new. A failed replacement preserves the previous draft. Login claims the guest draft. If both slots contain work, present the account and guest timestamps and unique pick counts, explain the other draft will be discarded, and require a choice. On unavailable storage, failed writes or another tab's changes show Retry and Reload saved.

History has a Trash link, filter form and article rows ordered by descending start time. Combine partial tea name and producer, controlled type, historical aroma including retired choices, From and Through local dates inclusive, and exact numeric rating 1–5. Default selects cover all. Filter resets to page 1. Clear filters resets fields and results. Each article contains linked tea name, local date/time, type, producer and optional stars. Over 20 records, show Previous, page number and Next with boundary disabling. Include loading, alert and no-match states.


**Signed-in history with two results**

![Signed-in history with two results][screen-history]

**Signed-in history with two results · phone**

![Signed-in history with two results · phone][screen-history-phone]


**Applied filter with no matches**

![Applied filter with no matches][screen-no-results]


**Local draft available**

![Local draft available][screen-resume]


**Existing draft replacement guard**

![Existing draft replacement guard][screen-continue]


**Guest and account draft conflict**

![Guest and account draft conflict][screen-collision]


**Failed initialization and recovery strip**

![Failed initialization and recovery strip][screen-start-error]


### 4.3 Live wheel and selected choices

`AromaCircle`, `Emblem`, `models/aroma/layout.ts`, `AromaList`, `AromaListItem`, `UI/Label`. One circular SVG, dashed perimeter, hairline dividers, radial outer labels with left-side flips, nested category bands, tangential taste labels, radial character labels, blush semicircle and a framed teapot. The app brand and wheel inscription are distinct.

- ViewBox 2120 square centered at zero. Outer leaves span radii 665–980, categories 450–665, taste 360–447 and character 115–333. Family angular span follows descendant count. Uppercase Arial Narrow/Arial, fitted text lengths. Family weight 650, normal leaf 500, hover 800, selected 900 plus .045em text stroke.
- Category activation zooms without adding a choice. Zoom in ×1.6 up to 10×, zoom out and Overview appear when magnified. Drag to pan, suppress accidental selection after a drag. Center emblem also resets. Category focus uses 2.2–5× magnification.
- Pointer, Enter or Space toggles a leaf. Hover previews #eebb47 at .32 with #533015 border of 3 SVG units. Selection retains this geometry. Keyboard focus adds #572408 stroke and underline. Preserve aria-pressed, translated accessible labels, selections and wheel size through state changes.
- Chips are colored buttons using inherited catalog color, 10 px padding and radius, 8 px gaps and 20 px between groups. Wrap long names, sort by active locale and remove the occurrence on activation. Empty selection disables Save.


**Empty overview**

![Empty overview][screen-wheel]

**Empty overview · phone**

![Empty overview · phone][screen-wheel-phone]


**Selected outer aroma and inner descriptors**

![Selected outer aroma and inner descriptors][screen-picked]

**Selected outer aroma and inner descriptors · phone**

![Selected outer aroma and inner descriptors · phone][screen-picked-phone]


**Pointer preview on Lemon**

![Pointer preview on Lemon][screen-hover]


**Visible keyboard focus**

![Visible keyboard focus][screen-keyboard]


**Fruit family magnification and navigation**

![Fruit family magnification and navigation][screen-zoom]

**Fruit family magnification and navigation · phone**

![Fruit family magnification and navigation · phone][screen-zoom-phone]


**Ukrainian labels with selections retained**

![Ukrainian labels with selections retained][screen-ukrainian]

**Ukrainian labels with selections retained · phone**

![Ukrainian labels with selections retained · phone][screen-ukrainian-phone]


**Dense selections in the scrollable panel**

![Dense selections in the scrollable panel][screen-overflow]

**Dense selections in the scrollable panel · phone**

![Dense selections in the scrollable panel · phone][screen-overflow-phone]


**Short landscape viewport**

![Short landscape viewport][screen-landscape]


### 4.4 Infusions and assignment matrix

`Tracking`, `Counter`, `models/groups.ts`. Track infusions checkbox defaults off. When on, show minus, 46 px number input, plus and Edit infusions. Start at 1, allow gaps through 20, disable endpoints, select on focus, commit a valid integer on blur or Enter. Highlight only the active infusion on the wheel. Show all recorded groups in ascending order with bold headings and numbered chips. Repeating a pick in another group is valid.

First enable with unassigned picks opens Assign infusions. Editing shows all selected rows. Each row has a remove × and 20 checkboxes named by label and number. Sticky headers and first column, #f8f3e7 header, #ded5c1 rules, 6 px cell padding, 20 px boxes, #385e44 accent. Confirm stays disabled until every retained row has an assignment. Cancel drops staged changes. Turning tracking off collapses duplicates but retains assignments and per-infusion values locally. Removing a collapsed choice drops all its occurrences. Re-enable prompts only for newly unassigned picks.


**Two infusions with a repeated choice**

![Two infusions with a repeated choice][screen-tracking]

**Two infusions with a repeated choice · phone**

![Two infusions with a repeated choice · phone][screen-tracking-phone]


**First assignment with incomplete rows**

![First assignment with incomplete rows][screen-assign]


**Editing existing assignments**

![Editing existing assignments][screen-matrix]

**Editing existing assignments · phone**

![Editing existing assignments · phone][screen-matrix-phone]


### 4.5 Collection and shared tea fields

`collection.tsx`, `TeaForm`. Required trimmed tea name up to 160 characters, required Tea type select with placeholder, optional producer up to 160 characters, optional integer Harvest year 1–9999. Seed choices are Black, Dark, Green, Herbal, Oolong, White and Yellow. Types come from the server. Keep values distinguishable when teas share a name.

Add tea works independently of a tasting. Active cards sorted by name show bold name, type, producer, year, Edit and Archive. Edit pre-fills the common form, warns about historical and public impact, and shows Update tea and Cancel. Archive acts immediately. Errors stay in the form. Empty collection leaves the add form available.


**Tea library and creation form**

![Tea library and creation form][screen-collection]

**Tea library and creation form · phone**

![Tea library and creation form · phone][screen-collection-phone]


**Editing a tea with scope warning**

![Editing a tea with scope warning][screen-edit-tea]


### 4.6 Save, validation and retry

`Save`, `TeaForm`, `MetadataForm`. The guest chooses a provider in the Details footer or the header sign-in dialog and returns to the form. Sign-in alone never submits. Personal tea selects one active record or Create tea inline. An archived or missing selection remains visible with an error and blocks confirmation until replaced. Cancel preserves the draft.

| Field | Behavior |
|---|---|
| Rating | Optional Unrated or one through five stars in a select. History filters use numbers. |
| Notes | Optional multiline text, up to 20,000 characters on the server. Preserve line breaks in review. |
| Brewing | Optional positive decimal temperature °C, water ml, tea g and duration s. Inputs use step any and minimum 0.000001. Omit missing values in review. |
| Grouping | One Brewing fieldset when untracked. Otherwise one fieldset per recorded infusion, skipping gaps. Hidden mode values stay local and are excluded from submission. |

Confirm save requires at least one pick and exactly one valid tea source. Disable repeat confirmation and cancellation during send. Validation failure retains work. An uncertain response freezes the submitted draft, hides live editing and offers Retry save with the same body. A conflicting saved draft keeps the local copy. Success clears only the matching draft and returns to history.


**Inline tea and per-infusion form**

![Inline tea and per-infusion form][screen-inline]

**Inline tea and per-infusion form · phone**

![Inline tea and per-infusion form · phone][screen-inline-phone]


**Existing tea with a single brewing group**

![Existing tea with a single brewing group][screen-existing]

**Existing tea with a single brewing group · phone**

![Existing tea with a single brewing group · phone][screen-existing-phone]


**Save attempted offline**

![Save attempted offline][screen-offline]


**Unconfirmed submission and locked fields**

![Unconfirmed submission and locked fields][screen-retry]


**Pending draft after closing the dialog**

![Pending draft after closing the dialog][screen-pending]


### 4.7 Private and shared review

`Result`, `ReviewWheel`, `Correction`, `Share`. Tea heading, type, producer, year, local start time, optional stars, wrapping notes, optional pressed-state infusion filters, full read-only wheel and articles for visible groups. Each article lists localized picks in tree order and supplied measurements. All infusions shows the union. One numbered filter changes both highlights and articles. Zoom and language remain interactive. Missing original wheel shows an alert with Retry.

Owner actions include Taste again (fresh draft, latest wheel, same active tea only), Edit metadata (toggle inline form, Apply corrections), Move to trash (immediate return home) and Share. Public disclosure precedes Get permanent link. Issued URL is read-only and selects on focus. Support Copy link, Copied status, manual copy fallback and Close.

Public review has a globe control, loading indicator, result or generic Unavailable. It refreshes on focus and page restoration. Exclude account identity, other records, private navigation, draft prompts and all write actions.


**Owner view with all infusions**

![Owner view with all infusions][screen-detail]

**Owner view with all infusions · phone**

![Owner view with all infusions · phone][screen-detail-phone]


**Second infusion selected**

![Second infusion selected][screen-filtered]


**Unnumbered tasting**

![Unnumbered tasting][screen-simple]


**Inline metadata correction**

![Inline metadata correction][screen-correction]

**Inline metadata correction · phone**

![Inline metadata correction · phone][screen-correction-phone]


**Permanent link disclosure**

![Permanent link disclosure][screen-disclosure]

**Permanent link disclosure · phone**

![Permanent link disclosure · phone][screen-disclosure-phone]


**Issued link and clipboard feedback**

![Issued link and clipboard feedback][screen-copy]


**Public review without the account shell**

![Public review without the account shell][screen-public]

**Public review without the account shell · phone**

![Public review without the account shell · phone][screen-public-phone]


**Suspended public link**

![Suspended public link][screen-unavailable]

**Suspended public link · phone**

![Suspended public link · phone][screen-unavailable-phone]


### 4.8 Trash

`trash.tsx`. History return link, Trash heading, alert area, empty message or Empty trash plus a row per deleted tasting. Name and start time identify each item. Restore returns the original session to active history. The confirmation snapshots the displayed IDs, shows the count and mentions shared links. Cancel retains the items. Delete permanently removes the confirmed sessions, observations and links while preserving teas and wheel versions.


**Recoverable session**

![Recoverable session][screen-trash]

**Recoverable session · phone**

![Recoverable session · phone][screen-trash-phone]


**Permanent deletion guard**

![Permanent deletion guard][screen-purge]

**Permanent deletion guard · phone**

![Permanent deletion guard · phone][screen-purge-phone]


**Empty trash**

![Empty trash][screen-empty]


## 5. Operations and developer surfaces

These use Django's admin and generated API readers. Keep their patterns separate from the consumer design. Screens below cover the project-specific registered models, shared admin templates and documentation landing views. Framework account/group management, every generated record URL, external OAuth pages, JSON/schema responses and redirects are outside the product page inventory.

**Administration** — `/admin/` requires a superuser. Username, password, login, theme control, breadcrumb navigation, model sidebar with filtering, recent actions, object links, lists, pagination, related-object controls, history, validation, save variants and delete confirmation follow Django. See `backend/tea/admin.py` and `site.py`.


**Administrator login**

![Administrator login][screen-admin-login]


**Administration dashboard**

![Administration dashboard][screen-admin]


**Tea application index**

![Tea application index][screen-admin-index]


**Object change history**

![Object change history][screen-admin-history]


**Catalog** — `/admin/tea/catalognode/`. Search both languages, filter by kind and retirement. Edit parent category, position, English and Ukrainian names, color and retirement. Kind is fixed after creation. Successful edits publish immediately. Preserve identity, reject cycles and stale revisions, and retire branches instead of deleting them.


**Catalog search, filters and list**

![Catalog search, filters and list][screen-admin-catalognode]


**Create a catalog node**

![Create a catalog node][screen-admin-catalognode-add]


**Edit a published node**

![Edit a published node][screen-admin-catalognode-record]


**Tea types and teas** — Type name is unique, up to 80 characters. Tea records show owner, name, type, producer, year and archived date/time. Owner is read-only. Administrators cannot add or delete personal teas here.


**Controlled types**

![Controlled types][screen-admin-teatype]


**Create type**

![Create type][screen-admin-teatype-add]


**Edit type**

![Edit type][screen-admin-teatype-record]


**Type deletion confirmation**

![Type deletion confirmation][screen-admin-delete]


**Personal tea records**

![Personal tea records][screen-admin-tea]


**Administrative tea correction**

![Administrative tea correction][screen-admin-tea-record]


**Inspection** — Tasting, observation group, pick and wheel version have read-only list and record templates. They expose cross-account operational data. Keep internal identifiers, fingerprints and raw version data out of consumer views.


**Tasting list**

![Tasting list][screen-admin-tasting]


**Tasting inspection**

![Tasting inspection][screen-admin-tasting-record]


**Measurement groups**

![Measurement groups][screen-admin-observationgroup]


**Group details**

![Group details][screen-admin-observationgroup-record]


**Individual selections**

![Individual selections][screen-admin-pick]


**Selection details**

![Selection details][screen-admin-pick-record]


**Version history**

![Version history][screen-admin-wheelversion]


**Immutable wheel snapshot**

![Immutable wheel snapshot][screen-admin-wheelversion-record]


**Development readers** — `/api/v1/swagger/` provides operation groups, authorization, parameters and response schemas. `/api/v1/redoc/` provides searchable navigation, reference text and examples. Both read `/api/v1/schema/` in debug mode. The screenshot for each shows its opening viewport.


**Swagger UI**

![Swagger UI][screen-swagger]


**ReDoc**

![ReDoc][screen-redoc]


## 6. Ordered bilingual wheel content

Seeded wheel revision 2. Read top to bottom in catalog order. Rows preserve category nesting and explicit color overrides. A dash means inherited color. The last two families are the inner rings. Labels alone are ambiguous, for example Sweet can identify a category or a taste. Use stable catalog identities.

| Level | English | Українська | Color |
|---|---|---|---|
| Family | **Berries** | **Ягоди** | #c6a5af |
| 1 | ↳ Raspberry | Малина | — |
| 2 | ↳ Rowan | Горобина | — |
| 3 | ↳ Currant | Смородина | — |
| 4 | ↳ Gooseberry | Аґрус | — |
| 5 | ↳ Dog-rose | Шипшина | — |
| 6 | ↳ Dogwood | Кизил | — |
| 7 | ↳ Cranberries | Брусниця | — |
| 8 | ↳ Guelder rose | Калина | — |
| Family | **Fruits** | **Фрукти** | #de9982 |
| Group | ↳ **Sour** | **Кислі** | — |
| 9 | ↳ ↳ Lime | Лайм | — |
| 10 | ↳ ↳ Lemon | Лимон | — |
| 11 | ↳ ↳ Alicha | Алича | — |
| 12 | ↳ ↳ Bergamot | Бергамот | — |
| Group | ↳ **Sweet** | **Солодкі** | — |
| 13 | ↳ ↳ Watermelon | Кавун | — |
| 14 | ↳ ↳ Tropical fruits | Тропічні фрукти | — |
| 15 | ↳ ↳ Fig | Інжир | — |
| 16 | ↳ ↳ Cherry | Вишня | — |
| Group | ↳ **Dried** | **Сушені** | — |
| 17 | ↳ ↳ Date fruit | Фінік | — |
| 18 | ↳ ↳ Raisin | Родзинка | — |
| 19 | ↳ ↳ Prunes | Чорнослив | — |
| 20 | ↳ ↳ Dried apricots | Курага | — |
| 21 | ↳ ↳ Apple | Яблуко | — |
| 22 | ↳ ↳ Pear | Груша | — |
| 23 | ↳ ↳ Fruit stone | Фруктова кісточка | — |
| Family | **Vegetables** | **Овочі** | #e9d99e |
| Group | ↳ **Raw** | **Сирі** | — |
| 24 | ↳ ↳ Fresh herbs | Свіжа зелень | — |
| 25 | ↳ ↳ Green peas | Зелений горошок | — |
| 26 | ↳ ↳ Zucchini | Кабачок | — |
| 27 | ↳ ↳ Pumpkin | Гарбуз | — |
| Group | ↳ **Cooked** | **Готові** | — |
| 28 | ↳ ↳ Roasted chestnut | Печений каштан | — |
| 29 | ↳ ↳ Boiled peas | Варений горох | — |
| 30 | ↳ ↳ Sun-dried tomato | В’ялений томат | — |
| 31 | ↳ ↳ Vegetable grill | Овочевий гриль | — |
| Family | **Nuts / seeds** | **Горіхи / насіння** | #cf9f81 |
| 32 | ↳ Walnut | Грецький горіх | — |
| 33 | ↳ Pine nut | Кедровий горіх | — |
| 34 | ↳ Hazelnut | Лісовий горіх | — |
| 35 | ↳ Almond | Мигдаль | — |
| 36 | ↳ Sunflower seeds | Соняшникове насіння | — |
| 37 | ↳ Pumpkin seeds | Гарбузове насіння | — |
| 38 | ↳ Roasted sesame seeds | Смажений кунжут | — |
| 39 | ↳ Nut peel | Горіхова шкірка | — |
| Family | **Spices** | **Прянощі** | #dfb661 |
| 40 | ↳ Vanilla | Ваніль | — |
| 41 | ↳ Cinnamon | Кориця | — |
| 42 | ↳ Muscat | Мускат | — |
| 43 | ↳ Cardamom | Кардамон | — |
| 44 | ↳ Camphor | Камфора | — |
| 45 | ↳ Menthol | Ментол | — |
| 46 | ↳ Bay leaf | Лавровий лист | — |
| 47 | ↳ Tobacco | Тютюн | — |
| 48 | ↳ Pepper | Перець | — |
| Family | **Alcohol** | **Алко** | #bd665d |
| 49 | ↳ Madeira | Мадера | — |
| 50 | ↳ Cognac | Коньяк | — |
| 51 | ↳ Wine | Вино | — |
| Family | **Flowers** | **Квіти** | #d8c8bd |
| 52 | ↳ Rose | Троянда | — |
| 53 | ↳ Clover | Конюшина | — |
| 54 | ↳ Dandelion | Кульбаба | — |
| 55 | ↳ Lilac | Бузок | — |
| 56 | ↳ Jasmine | Жасмин | — |
| 57 | ↳ Elderflower | Цвіт бузини | — |
| 58 | ↳ Linden | Липа | — |
| 59 | ↳ Osmanthus | Османтус | — |
| 60 | ↳ Field bouquet | Польовий букет | — |
| Family | **Plants** | **Рослинні / похідні** | #b3caae |
| Group | ↳ **Herbaceous** | **Трав’янисті** | — |
| 61 | ↳ ↳ Hay/Straw | Сіно / солома | — |
| 62 | ↳ ↳ Fallen leaves | Опале листя | — |
| 63 | ↳ ↳ Bamboo | Бамбук | — |
| 64 | ↳ ↳ Freshly mown grass | Свіжоскошена трава | — |
| Group | ↳ **Forest** | **Лісові** | — |
| 65 | ↳ ↳ Mushrooms | Гриби | — |
| 66 | ↳ ↳ Moss | Мох | — |
| 67 | ↳ ↳ Fireplace | Вогнище | — |
| 68 | ↳ ↳ Ash | Попіл | — |
| 69 | ↳ ↳ Coal | Вугілля | — |
| Group | ↳ **Earthy** | **Землянисті** | — |
| 70 | ↳ ↳ Dust | Пилюка | — |
| 71 | ↳ ↳ Lime | Вапно | — |
| 72 | ↳ ↳ Raw ground | Сира земля | — |
| 73 | ↳ ↳ Sand | Пісок | — |
| Family | **Tree** | **Дерево** | #dab794 |
| 74 | ↳ Fresh log house | Свіжий зруб | — |
| 75 | ↳ Heated wood | Нагріте дерево | — |
| 76 | ↳ Wet wood | Мокре дерево | — |
| 77 | ↳ Oak barrel | Дубова бочка | — |
| 78 | ↳ Steamed bath | Розпарена баня | — |
| 79 | ↳ Sandal | Сандал | — |
| 80 | ↳ Eucalyptus | Евкаліпт | — |
| 81 | ↳ Needle | Хвоя | — |
| 82 | ↳ Resin | Смола | — |
| 83 | ↳ Tar | Дьоготь | — |
| 84 | ↳ Paper | Папір | — |
| Family | **Air** | **Повітря** | #afd2d0 |
| 85 | ↳ Forest fog | Лісовий туман | — |
| 86 | ↳ Field fog | Польовий туман | — |
| 87 | ↳ Snow-capped peak | Засніжена вершина | — |
| 88 | ↳ Wet asphalt | Мокрий асфальт | — |
| 89 | ↳ Wind | Вітер | — |
| Family | **Sea** | **Море** | #91b9cd |
| 90 | ↳ Salt | Сіль | — |
| 91 | ↳ Algae | Водорості | — |
| 92 | ↳ Fish | Риба | — |
| Family | **Oxide** | **Окис** | #cdb783 |
| 93 | ↳ Metal | Метал | — |
| 94 | ↳ Fermentation | Бродіння | — |
| 95 | ↳ Mildew | Пліснява | — |
| 96 | ↳ Barn | Хлів | — |
| 97 | ↳ Skin | Шкіра | — |
| Family | **Chemical** | **Хімія** | #deb75f |
| 98 | ↳ Machine oil | Машинне масло | — |
| 99 | ↳ Meds | Ліки | — |
| 100 | ↳ Rubber | Резина | — |
| 101 | ↳ Alcohol | Спирт | — |
| 102 | ↳ Soap | Мило | — |
| Family | **Sweets** | **Солодощі** | #e1aa87 |
| 103 | ↳ Dark honey | Темний мед | — |
| 104 | ↳ Light honey | Світлий мед | — |
| Group | ↳ **Bread** | **Хлібні** | — |
| 105 | ↳ ↳ Sponge cake | Бісквіт | — |
| 106 | ↳ ↳ Brown bread | Чорний хліб | — |
| 107 | ↳ ↳ Bread crust | Хлібна скоринка | — |
| Group | ↳ **Cocoa** | **Какао** | — |
| 108 | ↳ ↳ Dark chocolate | Чорний шоколад | — |
| 109 | ↳ ↳ Milk chocolate | Молочний шоколад | — |
| 110 | ↳ Coffee | Кава | — |
| Group | ↳ **Lactic** | **Молочні** | — |
| 111 | ↳ ↳ Ran over milk | Збігле молоко | — |
| 112 | ↳ ↳ Boiled milk | Кип'ячене молоко | — |
| 113 | ↳ ↳ Ice cream | Пломбір | — |
| 114 | ↳ ↳ Cream | Вершки | — |
| 115 | ↳ ↳ Butter | Вершкове масло | — |
| Group | ↳ **Saccharine** | **Цукрові** | — |
| 116 | ↳ ↳ Rice porridge | Рисова каша | — |
| 117 | ↳ ↳ Burnt sugar | Палений цукор | — |
| 118 | ↳ ↳ Salted caramel | Солона карамель | — |
| 119 | ↳ ↳ Caramel | Карамель | — |
| 120 | ↳ ↳ Malt | Солод | — |
| Ring | **Taste and texture** | **Смак і текстура** | — |
| 121 | ↳ Sweet | Солодкий | — |
| 122 | ↳ Astringent | Терпкий | — |
| 123 | ↳ Salty | Солоний | — |
| 124 | ↳ Viscous | В’язкий | — |
| 125 | ↳ Bitter | Гіркий | — |
| 126 | ↳ Buttery | Маслянистий | — |
| 127 | ↳ Sour | Кислий | — |
| 128 | ↳ Velvety | Оксамитовий | — |
| 129 | ↳ Umami | Умамі | — |
| 130 | ↳ Rough | Шорсткий | — |
| Ring | **Character** | **Характер** | — |
| 131 | ↳ Lifeless | Безжиттєвий | — |
| 132 | ↳ Flat | Плоский | — |
| 133 | ↳ Mediocre | Посередній | — |
| 134 | ↳ Empty | Пустий | — |
| 135 | ↳ Dry | Сухий | — |
| 136 | ↳ Rich | Насичений | — |
| 137 | ↳ Lively | Живий | — |
| 138 | ↳ Bright | Яскравий | — |
| 139 | ↳ Distinctive | Характерний | — |
| 140 | ↳ Full | Наповнений | — |
| 141 | ↳ Fresh | Свіжий | — |
| 142 | ↳ Refined | Витончений | — |

## 7. Interface copy reference

Current translation resources from `frontend/i18n/locales/`. Keep placeholders intact. This table includes fallback strings and unused resources outside the aroma dictionary. The live catalog above supplies wheel labels. Server messages, literal failure strings and user-entered content are separate.

| Key | English | Українська |
|---|---|---|
| `navbar.profile-menu` | Profile menu | Меню профілю |
| `navbar.signin` | Sign in | Увійти |
| `navbar.signout` | Sign out | Вийти |
| `navbar.noname` | A stranger | Незнайомець |
| `navbar.change-language` | Switch language | Змінити мову |
| `degustation.no-degustations` | You have no degustations yet | В вас ще немає дегустацій |
| `degustation.start-degustation` | Start a degustation | Почати дегустацію |
| `ui.provider` | Sign in with {{provider}} | Увійти через {{provider}} |
| `ui.resume` | Resume | Продовжити |
| `ui.discard` | Discard and start new | Відкинути й почати нову |
| `ui.reload` | Reload saved | Завантажити збережене |
| `ui.retry` | Retry | Повторити |
| `ui.retrySession` | Retry session | Повторити вхід |
| `ui.cancel` | Cancel | Скасувати |
| `ui.confirm` | Confirm | Підтвердити |
| `ui.close` | Close | Закрити |
| `ui.myTeas` | My teas | Мої чаї |
| `ui.addTea` | Add tea | Додати чай |
| `ui.updateTea` | Update tea | Оновити чай |
| `ui.edit` | Edit | Редагувати |
| `ui.archive` | Archive | Архівувати |
| `ui.teaName` | Tea name | Назва чаю |
| `ui.teaType` | Tea type | Тип чаю |
| `ui.selectType` | Select type | Виберіть тип |
| `ui.producer` | Producer | Виробник |
| `ui.year` | Harvest year | Рік збору |
| `ui.teaScope` | Changes apply to every tasting, including shared results. | Зміни стосуються всіх дегустацій, зокрема тих, якими ви поділилися. |
| `ui.teaLogin` | Sign in to view your teas. | Увійдіть, щоб переглянути свої чаї. |
| `ui.trash` | Trash | Кошик |
| `ui.emptyTrash` | Empty trash | Очистити кошик |
| `ui.restore` | Restore | Відновити |
| `ui.delete` | Delete permanently | Видалити назавжди |
| `ui.moveTrash` | Move to trash | Перемістити до кошика |
| `ui.empty` | Trash is empty. | Кошик порожній. |
| `ui.trashLogin` | Sign in to review trash. | Увійдіть, щоб переглянути кошик. |
| `ui.history` | History | Історія |
| `ui.tastings` | Tasting history | Історія дегустацій |
| `ui.again` | Taste again | Дегустувати знову |
| `ui.editDetails` | Edit metadata | Редагувати дані |
| `ui.apply` | Apply corrections | Застосувати зміни |
| `ui.detailLogin` | Sign in to review a tasting. | Увійдіть, щоб переглянути дегустацію. |
| `ui.filter` | Filter | Фільтрувати |
| `ui.clear` | Clear filters | Очистити фільтри |
| `ui.previous` | Previous | Назад |
| `ui.next` | Next | Далі |
| `ui.type` | Type | Тип |
| `ui.aroma` | Aroma | Аромат |
| `ui.from` | From | З |
| `ui.through` | Through | До |
| `ui.rating` | Rating | Оцінка |
| `ui.allRatings` | All ratings | Усі оцінки |
| `ui.allAromas` | All aromas | Усі аромати |
| `ui.allTypes` | All types | Усі типи |
| `ui.noResults` | No tastings found. | Дегустацій не знайдено. |
| `ui.track` | Track infusions | Відстежувати проливи |
| `ui.editInfusions` | Edit infusions | Редагувати проливи |
| `ui.assign` | Assign infusions | Призначити проливи |
| `ui.allInfusions` | All infusions | Усі проливи |
| `ui.filterInfusions` | Filter infusions | Фільтр проливів |
| `ui.prevInfusion` | Previous infusion | Попередній пролив |
| `ui.nextInfusion` | Next infusion | Наступний пролив |
| `ui.number` | Infusion number | Номер проливу |
| `ui.save` | Save | Зберегти |
| `ui.saveTasting` | Save tasting | Зберегти дегустацію |
| `ui.retrySave` | Retry save | Повторити збереження |
| `ui.confirmSave` | Confirm save | Підтвердити збереження |
| `ui.personalTea` | Personal tea | Чай із колекції |
| `ui.createTea` | Create tea | Створити чай |
| `ui.archived` | Archived or unavailable | В архіві або недоступний |
| `ui.chooseAnother` | Tea unavailable. Choose another tea. | Чай недоступний. Виберіть інший чай. |
| `ui.pending` | Save pending. Open Save to retry. | Збереження не підтверджено. Натисніть «Зберегти», щоб повторити. |
| `ui.notes` | Notes | Нотатки |
| `ui.unrated` | Unrated | Без оцінки |
| `ui.brewing` | Brewing | Заварювання |
| `ui.temperature` | Temperature (°C) | Температура (°C) |
| `ui.volume` | Water (ml) | Вода (мл) |
| `ui.weight` | Tea (g) | Чай (г) |
| `ui.seconds` | Duration (s) | Тривалість (с) |
| `ui.share` | Share | Поділитися |
| `ui.linkTitle` | Permanent public link | Постійне публічне посилання |
| `ui.url` | Public URL | Публічне посилання |
| `ui.copy` | Copy link | Скопіювати посилання |
| `ui.getLink` | Get permanent link | Отримати постійне посилання |
| `ui.copied` | Copied | Скопійовано |
| `ui.manualCopy` | Select and copy the URL above. | Виділіть і скопіюйте посилання вище. |
| `ui.chooseDraft` | Choose a tasting to keep. Other drafts will be discarded. | Виберіть дегустацію, яку хочете залишити. Решту чернеток буде видалено. |
| `ui.continue` | Continue the current tasting? | Продовжити поточну дегустацію? |
| `ui.wheel` | Aroma wheel | Колесо ароматів |
| `ui.zoomIn` | Zoom in | Збільшити |
| `ui.zoomOut` | Zoom out | Зменшити |
| `ui.overview` | Overview | Загальний вигляд |
| `ui.selections` | Selections | Вибрані аромати |
| `ui.wheelMissing` | Original wheel unavailable. | Початкове колесо недоступне. |
| `ui.loading` | Loading… | Завантаження… |
| `ui.unavailable` | Unavailable | Недоступно |
| `ui.home` | Home | Головна |
| `ui.infusion` | Infusion {{number}} | Пролив {{number}} |
| `ui.remove` | Remove {{label}} | Прибрати {{label}} |
| `ui.selected` | {{label}}, selected | {{label}}, вибрано |
| `ui.deletePrompt` | Permanently delete {{total}} tastings and their shared links? | Назавжди видалити дегустації ({{total}}) та посилання на них? |
| `ui.keepAccount` | Keep account tasting | Залишити дегустацію з облікового запису |
| `ui.keepGuest` | Keep guest tasting | Залишити гостьову дегустацію |
| `ui.picks` | {{total}} picks | Вибрано ароматів: {{total}} |
| `ui.shareNotice` | Anyone with this link can read the tea details, start time, rating, notes, brewing values, infusion assignments and original wheel. Corrections will be visible. The link never expires. Moving this tasting to trash suspends access until restoration. | За цим посиланням кожен може переглянути дані про чай, час початку, оцінку, нотатки, параметри заварювання, проливи та початкове колесо. Зміни також будуть видимі. Посилання діє безстроково. Якщо перемістити дегустацію до кошика, доступ буде призупинено до її відновлення. |

## 8. Complete feature specifications

Canonical files under `openspec/specs/`. Each fenced block reproduces one current specification. Archived proposals and earlier revisions are superseded. The platform and compatibility specs are included for context.

### 8.1 · account-access

`openspec/specs/account-access/spec.md`

````markdown
# account-access Specification

## Purpose

Django social sign-in, session identity and administrator permissions.

## Requirements

### Requirement: Social identity
The system SHALL support GitHub, Google and Facebook sign-in through the backend and recognize returning provider identities.

#### Scenario: Repeat login
- **WHEN** a visitor completes sign-in twice using the same provider account
- **THEN** both sessions identify the same application user

#### Scenario: Cancelled callback
- **WHEN** the visitor cancels or the provider response fails verification
- **THEN** the app offers retry without establishing a new authenticated session

### Requirement: Session lifecycle
The browser SHALL be able to resolve the current account and sign out of the server session.

#### Scenario: Logout
- **WHEN** the user signs out and refreshes
- **THEN** session lookup reports guest and private API requests are denied

#### Scenario: Untrusted write
- **WHEN** an authenticated browser submits an unsafe cookie-authenticated request without valid anti-forgery proof
- **THEN** the server refuses the mutation

### Requirement: Role boundaries
Guests SHALL have access to the tasting screen. Registered users SHALL manage only their own private records. Administrators SHALL have full administrative access including private tastings.

#### Scenario: Admin boundary
- **WHEN** a guest or ordinary registered user attempts to access administrative data directly
- **THEN** access is denied

#### Scenario: Administrator review
- **WHEN** an administrator opens the administrative interface
- **THEN** they can inspect records across accounts and administer the catalog

#### Scenario: Another owner
- **WHEN** a member requests another account's private record
- **THEN** no private data is returned

````

### 8.2 · application-platform

`openspec/specs/application-platform/spec.md`

````markdown
# application-platform Specification

## Purpose

A portable development stack and discoverable REST API.

## Requirements

### Requirement: Containerized workspace
Developers SHALL be able to launch the frontend, API and database from the repository root with Compose and documented configuration.

#### Scenario: Fresh checkout
- **WHEN** a developer starts the stack with empty volumes and configured environment
- **THEN** the database initializes, migrations finish and both the home page and API become reachable without host language runtimes

#### Scenario: Restart
- **WHEN** the developer recreates containers while retaining the data volume
- **THEN** previously committed database records remain readable

### Requirement: API readiness
The stack SHALL report API readiness only when the database is reachable and migrations are applied.

#### Scenario: Unavailable database
- **WHEN** the database goes offline
- **THEN** readiness returns a non-success status until recovery

### Requirement: Discoverable interface
The development API SHALL provide a machine-readable OpenAPI contract and Swagger UI and ReDoc views.

#### Scenario: Browse operations
- **WHEN** a developer visits each documentation route
- **THEN** both views load the same schema with deployed REST operations and authentication requirements

````

### 8.3 · aroma-tasting-layout

`openspec/specs/aroma-tasting-layout/spec.md`

````markdown
# aroma-tasting-layout Specification

## Purpose

Keep aroma selection and chosen aromas accessible together on a viewport-sized tasting screen.

## Requirements

### Requirement: Viewport-sized tasting screen
The tasting screen SHALL fit the visible viewport without document scrolling and adapt when the viewport changes size.

#### Scenario: Opening or resizing the tasting screen
- **WHEN** the user opens or resizes the tasting screen
- **THEN** the page fits the viewport without document scrolling and the aroma wheel remains within its available area

### Requirement: Transparent overlay header
The header SHALL remain fixed and transparent above the page content without increasing the page height.

#### Scenario: Viewing the tasting screen
- **WHEN** the tasting screen is displayed
- **THEN** the header overlays the content and its controls remain usable

### Requirement: Persistent selected aromas
The selected aroma area SHALL remain visible to the right of the wheel, or below it on portrait screens narrower than 600 CSS pixels, and allow selected aromas and inner descriptors to be removed. Each selected choice SHALL have one localized chip and a visibly heavier label with the same border as a hovered choice across all three rings in overview and zoom.

#### Scenario: Preview and selection
- **WHEN** a pointer hovers over an unselected choice
- **THEN** the choice shows a bold label, gold tint and thin brown border without changing picks
- **AND** moving away clears the preview
- **WHEN** the choice is selected
- **THEN** its label becomes extra bold and the border keeps the hover thickness even after the pointer moves away

#### Scenario: Wheel focus
- **WHEN** a taster clicks or taps a choice or zooms into a family
- **THEN** no blue focus rectangle or tap highlight appears
- **AND** keyboard navigation retains a visible focus indicator

#### Scenario: Selecting an aroma
- **WHEN** the user selects an aroma on the wheel
- **THEN** its chip appears in the selection area and can be removed

#### Scenario: Full-height wheel and infusion controls
- **WHEN** the viewport has room for a right panel
- **THEN** the tracking and save controls appear above the chip rows on the right
- **AND** the centered SVG fills the height between the header and an equal bottom margin whenever width permits, regardless of tracking state

#### Scenario: Stable centered wheel
- **WHEN** a taster adds or removes choices
- **THEN** the wheel stays centered on both viewport axes and keeps its diameter
- **AND** chips wrap into rows aligned with the vertical midpoint to the right of the wheel, with the narrow portrait layout retaining its rows below the wheel

#### Scenario: Selection exceeds available space
- **WHEN** selected chips exceed the space available for the selection area
- **THEN** the selection area stays in position and all chips remain reachable through scrolling within that area without scrolling the page

#### Scenario: Picking across rings
- **WHEN** a taster clicks or taps Лимон, Солодкий and Свіжий and picks Лимон again
- **THEN** Лимон returns to normal and its chip disappears while Солодкий and Свіжий remain bold with one chip each

#### Scenario: Changing language and size
- **WHEN** the taster switches between Ukrainian and English and resizes the window
- **THEN** selected labels stay bold and chips show the same choices in the active language without clipping or overlap on the wheel

#### Scenario: Removing a choice
- **WHEN** the taster removes a chip from any ring
- **THEN** its label immediately returns to normal weight and other selections stay bold

### Requirement: Printed wheel overview
The tasting screen SHALL reproduce the face of the card in `examples/tea-room-aroma-wheel-uk.jpg` as a true circle with the same clockwise order, muted sector colors, hairline dividers, uppercase radial typography, narrow family band, two inner descriptor rings, blush left semicircle and central framed Tea Room teapot.

#### Scenario: Ukrainian overview
- **WHEN** a taster opens the Ukrainian wheel
- **THEN** berries begin at twelve o’clock, flowers end at six, sweets finish at twelve, and all 120 aromas appear once in the outer band of 14 families
- **AND** the inner rings show all 10 taste and texture words and 12 character words in the positions shown on the card

#### Scenario: Nested and direct choices
- **WHEN** the overview shows sweets
- **THEN** caramel, coffee and dark chocolate are directly selectable at the same radial depth and the sugar and cocoa subgroup captions span their respective leaves

### Requirement: Aged paper background
The tasting page SHALL show warm ivory paper like the card with subtle grain and irregular translucent tea stains, keeping labels legible and controls operable.

#### Scenario: Paper behind the wheel
- **WHEN** a taster views the full circle
- **THEN** the paper continues through the unprinted areas and margins with visible tea marks away from dense lettering, without the photographed countertop or camera perspective

### Requirement: Wheel navigation
The wheel SHALL support magnifying a family and returning to the overview without selecting groups or losing picks.

#### Scenario: Narrow screen
- **WHEN** a taster focuses fruit on a phone, selects lemon and returns to the overview
- **THEN** fruit labels enlarge for inspection, lemon remains selected on return, and the header and selection chips remain usable without page scrolling

````

### 8.4 · frontend-compatibility

`openspec/specs/frontend-compatibility/spec.md`

````markdown
# frontend-compatibility Specification

## Purpose

Browser behavior and production build compatibility across framework upgrades.

## Requirements

### Requirement: Production navigation
The production application SHALL serve the home and tasting routes through direct loads and client navigation, with usable account controls.

#### Scenario: Guest starts tasting
- **WHEN** a guest follows Start from / and reloads /new-degustation
- **THEN** the wheel initializes once per mount and the sign-in action remains accessible

#### Scenario: Returning user
- **WHEN** a signed-in user opens the header
- **THEN** their profile and sign-out controls are available

### Requirement: Localized interaction
The application SHALL retain active selections when switching between English and Ukrainian or resizing the chart.

#### Scenario: Locale switch
- **WHEN** a taster zooms a category, picks a leaf and changes language
- **THEN** the wheel and chip show translated labels for the same selection and the chip can still be removed

#### Scenario: Small viewport
- **WHEN** the window narrows with multiple selected chips
- **THEN** the chart fits and the chip area scrolls within the viewport

### Requirement: Bilingual controls and language preference
The application SHALL translate button text, menu actions and accessible control names into English and Ukrainian on guest, account and public result screens. The selected language SHALL be stored in this browser when local storage is available.

#### Scenario: Returning visitor
- **WHEN** a visitor selects Ukrainian or English and reloads the page or opens another page in the same browser profile
- **THEN** the controls use the selected language, including after switching back to English

#### Scenario: Unavailable browser storage
- **WHEN** the stored language is invalid or preference storage is blocked
- **THEN** the interface defaults to English and still allows language changes on the current page

````

### 8.5 · infusion-selection

`openspec/specs/infusion-selection/spec.md`

````markdown
# infusion-selection Specification

## Purpose

Optional numbering, multi-assignment and per-infusion chip behavior.

## Requirements

### Requirement: Infusion controls
Tracking SHALL start disabled. Enabling it SHALL expose an editable integer with decrement and increment controls, initially 1, bounded to 1–20 with gaps allowed.

#### Scenario: Skip to five
- **WHEN** the taster moves from 1 to 5 and picks a leaf
- **THEN** the new occurrence belongs to infusion 5 without requiring picks for 2–4

#### Scenario: Out of range
- **WHEN** the taster enters 0, 21 or a fraction
- **THEN** no invalid number becomes active

### Requirement: Occurrence selection
A leaf click SHALL toggle membership in the active infusion or the unique unnumbered set when disabled. Tracked chips SHALL be grouped by ascending infusion and sorted alphabetically within each group using the display language.

#### Scenario: Repeat honey
- **WHEN** Honey appears in 1 and 3 and the user clicks Honey again in 3
- **THEN** only the occurrence in 1 remains

#### Scenario: Remove chip
- **WHEN** a user removes a chip in another infusion's group
- **THEN** only that group's assignment is removed

#### Scenario: Change language
- **WHEN** the user switches languages
- **THEN** each group reorders by localized label and retains all assignments

### Requirement: Matrix editor
The assignment matrix SHALL expose aromas as rows and infusion numbers as columns and support many selections per row and column.

#### Scenario: First enable
- **WHEN** tracking is enabled with existing unnumbered picks
- **THEN** the user is prompted to assign each pick to one or more infusions

#### Scenario: Correction
- **WHEN** the user opens Edit infusions and moves Honey from 3 to 2
- **THEN** confirming updates the grouped chips and local draft together and cancelling preserves the previous assignments

### Requirement: Reversible toggle
Disabling tracking SHALL show each selected aroma once and retain hidden assignments in the local draft.

#### Scenario: Enable again
- **WHEN** Honey was assigned to 1 and 3, tracking was disabled, Raspberry added and the page reloaded
- **THEN** re-enabling restores Honey in both infusions and prompts for Raspberry only

#### Scenario: Deliberate removal
- **WHEN** a taster removes Honey entirely while tracking is off and then re-enables tracking
- **THEN** Honey stays removed

````

### 8.6 · tasting-drafts

`openspec/specs/tasting-drafts/spec.md`

````markdown
# tasting-drafts Specification

## Purpose

Local recovery, guest handoff and offline continuation.

## Requirements

### Requirement: Start and recovery
Start SHALL capture a unique local draft, the click timestamp and the current complete wheel. The browser SHALL autosave each edit locally and automatically resume the active draft on return.

#### Scenario: Refresh after a catalog update
- **WHEN** a guest picks an aroma and reopens the app after the catalog changes
- **THEN** the original time, version and picks return without a server tasting being created

#### Scenario: Explicit second start
- **WHEN** a user with an active draft requests another tasting
- **THEN** the app offers Resume or Discard and start new, replacing the draft only after explicit discard and successful initialization

#### Scenario: Storage unavailable
- **WHEN** a local write fails
- **THEN** the app reports the failure and keeps the in-memory work available for retry

### Requirement: Offline continuation
A loaded tasting SHALL remain editable after losing connectivity.

#### Scenario: Offline selection
- **WHEN** the network disconnects during a tasting
- **THEN** the user can navigate the full pinned wheel, pick and remove aromas and retain edits locally

#### Scenario: Offline save
- **WHEN** the taster requests a database save while disconnected
- **THEN** the draft remains recoverable and the app explains that saving requires a connection

### Requirement: Ownership transfer
The application SHALL expose at most one active draft per user in the browser and bind a guest draft to the account on successful sign-in, even if Save is cancelled.

#### Scenario: User signs out
- **WHEN** the owner signs out or another account uses the app
- **THEN** the application hides the draft until its owner signs back in

#### Scenario: Existing account draft
- **WHEN** a guest signs in to an account with a different local draft
- **THEN** the app requires a choice of which draft to keep before replacing either and makes both inaccessible to guests

#### Scenario: Failed sign-in
- **WHEN** authentication is cancelled
- **THEN** the guest can resume their draft

````

### 8.7 · tasting-history

`openspec/specs/tasting-history/spec.md`

````markdown
# tasting-history Specification

## Purpose

Chronological browsing, filters, repeat tasting and trash.

## Requirements

### Requirement: Personal timeline
The signed-in home page SHALL list the owner's active tastings by descending start time, with detail and metadata editing. Filters SHALL support tea name, type, producer, start date range, selected aroma and rating.

#### Scenario: Combined filters
- **WHEN** an owner chooses a date range, tea name and a retired aroma
- **THEN** only matching sessions appear in chronological order, including occurrences in older wheel versions

#### Scenario: No matches
- **WHEN** a filter combination matches nothing
- **THEN** the user can clear filters and recover their timeline

#### Scenario: Metadata correction
- **WHEN** the owner changes the rating from 3 to 5
- **THEN** the updated detail and rating filters reflect the correction

### Requirement: Taste again
Taste again SHALL start an empty draft with the same active tea preselected, a new start time and the latest wheel, respecting the existing draft prompt.

#### Scenario: Fresh session
- **WHEN** an owner chooses Taste again after publication of a new wheel
- **THEN** only the tea carries over and the original session remains intact

#### Scenario: Archived tea
- **WHEN** the referenced tea is archived
- **THEN** the original result remains readable and the action to reuse the archived tea is unavailable

### Requirement: Recoverable deletion
Owners SHALL be able to move sessions to private trash, restore them and permanently empty their own trash after confirmation.

#### Scenario: Undo deletion
- **WHEN** an owner trashes a session then restores it
- **THEN** the session disappears from active results and returns with its original timestamp, observations and wheel

#### Scenario: Cancel emptying
- **WHEN** an owner dismisses the confirmation
- **THEN** all trashed sessions remain recoverable

#### Scenario: Confirm emptying
- **WHEN** an owner confirms emptying trash
- **THEN** the confirmed trashed sessions and dependent observations are permanently removed while active sessions, teas, wheels and other users' data survive

````

### 8.8 · tasting-sharing

`openspec/specs/tasting-sharing/spec.md`

````markdown
# tasting-sharing Specification

## Purpose

Permanent read-only links for individual tastings.

## Requirements

### Requirement: Owner-issued link
A tasting SHALL be private by default. Only its owner SHALL be able to request a permanent, non-expiring public read-only URL for an active session.

#### Scenario: Repeated request
- **WHEN** the owner requests a link twice for the same tasting
- **THEN** both requests return the same URL with no expiration, rotation or revocation controls

#### Scenario: Unauthorized generation
- **WHEN** a different member attempts to share a private session
- **THEN** the request fails without creating or returning a link

### Requirement: Public result
Anyone with the URL SHALL be able to view only the associated tea details, timestamp, tasting results, brewing values, infusion assignments and historical wheel with its filters.

#### Scenario: Anonymous visitor
- **WHEN** a signed-out visitor opens a valid link
- **THEN** the page shows the result without the owner's name, account identifiers, other records or mutation actions

#### Scenario: Public modification
- **WHEN** a visitor attempts to edit using the link
- **THEN** the server refuses the write

### Requirement: Link lifecycle
Public availability SHALL follow the session's deletion state.

#### Scenario: Trash and restore
- **WHEN** the owner trashes the session then restores it
- **THEN** the link becomes unavailable immediately and the same URL works again after restoration

#### Scenario: Permanent deletion
- **WHEN** the owner permanently removes the trashed tasting
- **THEN** the old URL produces the same unavailable response as an unknown token

````

### 8.9 · tasting-storage

`openspec/specs/tasting-storage/spec.md`

````markdown
# tasting-storage Specification

## Purpose

Authenticated explicit save and immutable observations.

## Requirements

### Requirement: Explicit save
Only an authenticated owner explicitly confirming Save SHALL create a tasting. One tasting represents one tea in one brewing session. Guests SHALL sign in before entering metadata.

#### Scenario: Guest cancels after login
- **WHEN** a guest presses Save, authenticates and closes the form
- **THEN** the account retains its local draft and history gains no record

#### Scenario: Select tea
- **WHEN** an owner saves with an existing active personal tea or creates a named tea of a predefined type inline
- **THEN** the session references that tea and successful confirmation clears the matching draft

#### Scenario: Missing data
- **WHEN** a request lacks a valid owned tea or inline tea details, or has no aromas
- **THEN** validation preserves the draft and creates no records

### Requirement: Versioned observations
A saved session SHALL use the original start time and only leaf identities available in its pinned version.

#### Scenario: Retired since start
- **WHEN** the owner saves an aroma retired after starting
- **THEN** the original leaf and version are accepted

#### Scenario: Foreign leaf
- **WHEN** a selected identifier belongs only to a later version or denotes a category
- **THEN** the entire save is rejected

### Requirement: Mode-specific parameters
Only the Save form SHALL collect optional temperature in °C, water volume in ml, tea weight in g and steeping duration in seconds, per recorded infusion when tracked or once per session otherwise. Notes and a 1–5 star rating SHALL be optional.

#### Scenario: Tracked save
- **WHEN** the taster assigns Honey to 1 and 5 and supplies separate temperatures
- **THEN** both occurrences and the corresponding temperatures are stored with no intermediate infusions

#### Scenario: Disabled at save
- **WHEN** the taster disables tracking after entering parameters and confirms Save
- **THEN** the result includes unique aromas and separate session parameters with no infusion numbers or hidden values

#### Scenario: Restore before saving
- **WHEN** the user re-enables tracking before confirming
- **THEN** prior infusion parameters return alongside the assignments

#### Scenario: Invalid input
- **WHEN** a tracked aroma has no assignment, an infusion falls outside 1–20 or a rating falls outside 1–5
- **THEN** the form reports errors and the server refuses the save

### Requirement: Atomic submission
A repeated submission of the same draft SHALL produce at most one tasting and at most one associated inline tea.

#### Scenario: Lost response
- **WHEN** the server commits but the browser receives no confirmation and retries the same save
- **THEN** the server returns the original result and the app clears only that draft

#### Scenario: Partial failure
- **WHEN** a write fails after inline tea creation
- **THEN** all writes roll back and the draft remains available

### Requirement: Metadata corrections
Owners SHALL be able to correct notes, rating and brewing values while the original timestamp, wheel, picks, tracking mode and assignments remain immutable.

#### Scenario: Rewrite attempt
- **WHEN** a client submits a new start time or different observations with an edit
- **THEN** the edit is rejected atomically

````

### 8.10 · tasting-wheel

`openspec/specs/tasting-wheel/spec.md`

````markdown
# tasting-wheel Specification

## Purpose

Live highlights and read-only historical wheel exploration.

## Requirements

### Requirement: Live highlighting
The active wheel SHALL visually mark selected leaves for the current infusion or all selections when tracking is off.

#### Scenario: Pick and remove
- **WHEN** a leaf is selected and then removed through its chip
- **THEN** the corresponding highlight appears and disappears immediately

#### Scenario: Switch infusion
- **WHEN** a leaf was picked only in infusion 1 and the taster activates 2
- **THEN** the highlight clears until 1 is active again

### Requirement: Historical wheel
Saved sessions SHALL use the latest interactive renderer with the complete original hierarchy, names in both languages, order, colors and leaf set. Browsing a result SHALL be read-only.

#### Scenario: Redesign and catalog drift
- **WHEN** the renderer changes and an administrator subsequently renames, moves and retires nodes
- **THEN** the new renderer shows the original wheel including unpicked leaves and highlights the saved selections

#### Scenario: Explore history
- **WHEN** a viewer zooms, switches language or clicks a historical leaf
- **THEN** the viewer can inspect the wheel without changing the saved record or any active draft

### Requirement: Historical filtering
Tracked history SHALL offer All infusions by default and a filter for each recorded number. Untracked history SHALL show all picks without numbered filters.

#### Scenario: Shared aroma
- **WHEN** Honey occurs in 1 and 3 and Rose only in 3
- **THEN** All shows both, choosing 1 shows only Honey as selected and choosing 3 highlights both while keeping the full wheel visible

````

### 8.11 · tea-collection

`openspec/specs/tea-collection/spec.md`

````markdown
# tea-collection Specification

## Purpose

Personal teas, shared type definitions and archiving.

## Requirements

### Requirement: Private tea collection
Registered users SHALL have a dedicated page to create, list and edit their teas independently of tastings. Name and predefined type are required. Producer and harvest year are optional.

#### Scenario: Minimal tea
- **WHEN** a member supplies only a nonblank name and valid type
- **THEN** the tea appears in their personal collection and is selectable for saving

#### Scenario: Validation
- **WHEN** a request omits the name or supplies an unknown type
- **THEN** the request fails without creating a tea

#### Scenario: Ownership isolation
- **WHEN** another member queries or tries to edit the tea
- **THEN** the record stays private and unchanged

### Requirement: Controlled tea types
Only administrators SHALL manage the shared list of predefined tea types.

#### Scenario: Type added
- **WHEN** an administrator adds a type
- **THEN** it becomes available in tea forms for every account

### Requirement: Historical references
Changing a tea SHALL update the details shown for all related tastings. Removing a tea SHALL archive it and preserve its references.

#### Scenario: Correction
- **WHEN** the owner corrects the producer of a tea used five times
- **THEN** all five sessions display the corrected producer

#### Scenario: Archive
- **WHEN** the owner removes the tea
- **THEN** it disappears from active choices and remains resolvable in earlier sessions

````

### 8.12 · wheel-catalog

`openspec/specs/wheel-catalog/spec.md`

````markdown
# wheel-catalog Specification

## Purpose

Bilingual wheel administration, immediate publication and historical snapshots.

## Requirements

### Requirement: Initial catalog
The initial published wheel SHALL reproduce the supplied tree, sibling order, colors and both English and Ukrainian names with durable node identities.

#### Scenario: Seed twice
- **WHEN** the administrator repeats initialization on an already seeded database
- **THEN** the initial version and node identities remain unique and unchanged

### Requirement: Immediate publication
Each successful administrative catalog edit SHALL atomically publish one complete immutable version. New and renamed nodes MUST have both translations.

#### Scenario: Reorganize the wheel
- **WHEN** an administrator adds a nested category, moves a leaf, changes order or color, or renames a node
- **THEN** each completed edit is immediately visible to new sessions and existing nodes retain their identities

#### Scenario: Invalid structure
- **WHEN** an edit would create a cycle or omit a required translation
- **THEN** the edit fails and the published version remains intact

#### Scenario: Concurrent editors
- **WHEN** an administrator submits an edit based on an outdated version
- **THEN** the server reports a conflict and preserves the newer changes

### Requirement: Retirement and restoration
Administrators SHALL be able to retire and restore individual aromas or categories while preserving historical membership.

#### Scenario: Retire a branch
- **WHEN** an administrator retires a category
- **THEN** new sessions omit its subtree and older versions still expose its original structure

#### Scenario: Restore a branch
- **WHEN** the administrator restores a category under an active parent
- **THEN** the category returns with the same identity and independently retired leaves remain hidden

### Requirement: Pinned catalog lookup
The wheel service SHALL supply the current version and complete prior versions by identifier.

#### Scenario: Resume after rename
- **WHEN** a tasting references the wheel from before a rename, move or retirement
- **THEN** the returned version includes its original bilingual labels, colors, hierarchy, order and all then-available choices

````


[screen-home]: screens/home.png
[screen-home-phone]: screens/home-phone.png
[screen-language]: screens/language.png
[screen-signin]: screens/signin.png
[screen-profile]: screens/profile.png
[screen-session-error]: screens/session-error.png
[screen-gate-collection]: screens/gate-collection.png
[screen-gate-tastings]: screens/gate-tastings.png
[screen-gate-trash]: screens/gate-trash.png
[screen-404]: screens/404.png
[screen-history]: screens/history.png
[screen-history-phone]: screens/history-phone.png
[screen-no-results]: screens/no-results.png
[screen-resume]: screens/resume.png
[screen-continue]: screens/continue.png
[screen-collision]: screens/collision.png
[screen-start-error]: screens/start-error.png
[screen-wheel]: screens/wheel.png
[screen-wheel-phone]: screens/wheel-phone.png
[screen-picked]: screens/picked.png
[screen-picked-phone]: screens/picked-phone.png
[screen-hover]: screens/hover.png
[screen-keyboard]: screens/keyboard.png
[screen-zoom]: screens/zoom.png
[screen-zoom-phone]: screens/zoom-phone.png
[screen-ukrainian]: screens/ukrainian.png
[screen-ukrainian-phone]: screens/ukrainian-phone.png
[screen-overflow]: screens/overflow.png
[screen-overflow-phone]: screens/overflow-phone.png
[screen-landscape]: screens/landscape.png
[screen-tracking]: screens/tracking.png
[screen-tracking-phone]: screens/tracking-phone.png
[screen-assign]: screens/assign.png
[screen-matrix]: screens/matrix.png
[screen-matrix-phone]: screens/matrix-phone.png
[screen-collection]: screens/collection.png
[screen-collection-phone]: screens/collection-phone.png
[screen-edit-tea]: screens/edit-tea.png
[screen-inline]: screens/inline.png
[screen-inline-phone]: screens/inline-phone.png
[screen-existing]: screens/existing.png
[screen-existing-phone]: screens/existing-phone.png
[screen-offline]: screens/offline.png
[screen-retry]: screens/retry.png
[screen-pending]: screens/pending.png
[screen-detail]: screens/detail.png
[screen-detail-phone]: screens/detail-phone.png
[screen-filtered]: screens/filtered.png
[screen-simple]: screens/simple.png
[screen-correction]: screens/correction.png
[screen-correction-phone]: screens/correction-phone.png
[screen-disclosure]: screens/disclosure.png
[screen-disclosure-phone]: screens/disclosure-phone.png
[screen-copy]: screens/copy.png
[screen-public]: screens/public.png
[screen-public-phone]: screens/public-phone.png
[screen-unavailable]: screens/unavailable.png
[screen-unavailable-phone]: screens/unavailable-phone.png
[screen-trash]: screens/trash.png
[screen-trash-phone]: screens/trash-phone.png
[screen-purge]: screens/purge.png
[screen-purge-phone]: screens/purge-phone.png
[screen-empty]: screens/empty.png
[screen-admin-login]: screens/admin-login.png
[screen-admin]: screens/admin.png
[screen-admin-index]: screens/admin-index.png
[screen-admin-history]: screens/admin-history.png
[screen-admin-catalognode]: screens/admin-catalognode.png
[screen-admin-catalognode-add]: screens/admin-catalognode-add.png
[screen-admin-catalognode-record]: screens/admin-catalognode-record.png
[screen-admin-teatype]: screens/admin-teatype.png
[screen-admin-teatype-add]: screens/admin-teatype-add.png
[screen-admin-teatype-record]: screens/admin-teatype-record.png
[screen-admin-delete]: screens/admin-delete.png
[screen-admin-tea]: screens/admin-tea.png
[screen-admin-tea-record]: screens/admin-tea-record.png
[screen-admin-tasting]: screens/admin-tasting.png
[screen-admin-tasting-record]: screens/admin-tasting-record.png
[screen-admin-observationgroup]: screens/admin-observationgroup.png
[screen-admin-observationgroup-record]: screens/admin-observationgroup-record.png
[screen-admin-pick]: screens/admin-pick.png
[screen-admin-pick-record]: screens/admin-pick-record.png
[screen-admin-wheelversion]: screens/admin-wheelversion.png
[screen-admin-wheelversion-record]: screens/admin-wheelversion-record.png
[screen-swagger]: screens/swagger.png
[screen-redoc]: screens/redoc.png
