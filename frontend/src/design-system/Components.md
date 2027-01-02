# Component API

Import the following visual exports from `@/design-system` after loading the root theme. Callbacks receive user intent and the parent supplies the resulting state. Pass localized labels, including the infusion number in tracked removal labels.

- Atoms — Button, IconButton, Link, Text, Heading, Input, Select, Textarea, Checkbox, Avatar, Icon, Star, Divider, Surface, Chip, Landscape
- Molecules — FormField, Rating, NumberStepper, FlavorChip, FilterChip, ChipList, InfusionSelector, InfusionGroup, BrewingFields, BrewingSummary, EmptyState, Alert
- Compositions — Panel, ScrollPanel, ScrollForm, ScrollTray, ScrollToolbar, ScrollSummary, RecordCard, ActionRow, Menu, Dialog, ListingLayout, Spread, WorkspaceLayout

```tsx
<Panel>
  <Heading level={2}>Selections</Heading>
  <ChipList>
    <FlavorChip
      variant="live"
      label="Lemon"
      color={choice.color}
      id={choice.id}
      infusion={2}
      removeLabel="Remove Lemon · Infusion 2"
      onRemove={remove}
    />
  </ChipList>
  <FormField label="Tea" error={error}>
    <Input name="tea" required />
  </FormField>
  <Button type="submit" variant="primary">
    Save
  </Button>
</Panel>
```

Live FlavorChip and FilterChip each render one non-submit button. The whole chip removes the choice or filter, and the trailing X is decorative. Supply the localized removal action in `removeLabel` for both the title and accessible name. Include the displayed criterion and value for filters (for example, “Remove Type · Oolong”). The filter callback receives only the criterion. Use the read-only review and history variants inside selectable cards.

Dialog and Menu accept Material UI props. WorkspaceLayout places the left and right slots around its children. The caller owns breakpoints specific to the route.

## Data table

Use `Table` for compact records and matrices. Pass a localized `caption`, ordered
`columns` and `rows` with a row heading and cells keyed by column key. The first
column describes the row heading. Set `stickyFirstColumn` for a wide matrix.
The labeled region supports keyboard scrolling. Filtering, persistence, status
messages and checkbox labels belong to the caller. Keep interactive targets at
least 44 × 44 CSS pixels. Use the same Table for grants and plan benefits.

## Aroma intensity

Use `IntensitySlider` with a localized `label`, six `labels` indexed 0–5, optional
`value` and `preview`, and `onChange` and `onCancel`. Its ref exposes `at(x, y)`
for a captured pointer and `focus()` for keyboard handoff. The initial 4 is
tentative. Only confirmation emits a value. Position 0 emits undefined.
Pass `intensity={{ value, label }}` to a live or review FlavorChip only
for a recorded strength. Include the localized strength and phrase in
that label. ChipList reserves marker clearance automatically and supports
`inline` inside a read-only review row.

For an empty Rating, pass a complete accessible name as `unratedLabel`.
It also serves as the live announcement when the taster clears the stars.
The individual star buttons retain the numbered `label`.

## Assignment controls

Use `CheckboxCell` with the same props as Checkbox, including a localized
accessible name containing the aroma and number. Its label provides at least
44 × 44 px around the 18 px native checkbox. Pair it with a separate
`<IconButton glyph="Trash2" compact />` and supply an accessible name explaining
the removal scope. The compact action keeps the 44 px target and uses a muted
16 px glyph with destructive hover feedback.

`InfusionColumnCheckbox` combines the infusion `number` and an 18 px checkbox
in one target of at least 44 × 44 px. Pass `state` as `none`, `mixed` or `all`
and a localized `label` naming the infusion, count and action. The parent
derives the state from editable rows. Clicking the number or box, tapping,
Space and Enter call `onChange(number, checked)` once. The request is to
select all unless the column is already full, in which case it clears.

`InfusionRanges` receives a localized group `label`, an offset `start` of 0, 5,
10 or 15, and four `occupied` flags in that order. Each occupied range displays
a dot with the localized `occupiedLabel` as its accessible description.
`onChange` returns the new offset. The parent owns selection and occupancy.
Each range keeps a 44 px minimum target. The selected range has a compact
pale green background. Occupancy dots remain independent of selection.

## Typography

Use `<Heading size="brand">Tea Wheel</Heading>` in compact headers and
`<Heading size="display" wordmark>Tea Wheel</Heading>` for the large wordmark.
The navigation bar uses `--tt-font-wordmark` at `--tt-weight-strong` for both
the home link and the public heading. Use `--tt-type-header-brand` on desktop,
`--tt-type-phone-brand` through 820 px and `--tt-type-brand` through 370 px.
Reserve Shippori Mincho for the product name.

Ordinary headings, including display headings, use Lora at weight 500.
Choose the semantic level separately from the size. Use `size="card"` for
a tea title and `size="panel"` for section headings. TeaRow titles and
DialogTitle inherit the same typeface through shared styles and the theme.
Keep labels, controls, measurements and notes in system sans. Use
`--tt-font-wheel` (Source Sans 3) for all wheel labels. Keep family and subgroup
arcs uppercase at weight 400, with larger family names. Use `--tt-tracking-wheel-choice` for
aroma, character and taste choices. Use the wheel choice, hover and selected
weights (450, 525 and 700). Selection keeps the sector border without outlining letters.

## Navigation and saved results

Use IconButton with a named glyph and a localized aria-label for a centered 20 px icon in a 44 px target. Include the tea name for row actions. NavigationItem supplies a decorative History or Leaf icon beside a link label.
Pair the circular ArchiveButton with a controlled ArchiveDrawer. Use a trailing RestoreButton (ArchiveRestore glyph) in each recoverable TeaRow with a localized action and item name. The caller owns open state, loading, retries and mutations. TeaRow takes name, details and optional actions. Use `centered` on ReviewRow for saved infusion titles and `spaced` on read-only Rating for saved stars. ReviewRow owns pressed styling and accepts chips and a ReadingLine. Pass only recorded fields in display order. An empty array renders nothing.

Use `ArcLabel` inside an SVG centered at the origin. Pass the localized `label`,
`radius`, fitted arc `length` and font `size` in SVG units, plus numeric `weight`.
The label is centered at twelve o’clock. Set `rotation` in clockwise degrees
when the parent does not rotate. Set `reverse` for lower arcs. The parent
provides font, fill, accessible name and interaction.

## Responsive spread

Use `Spread` below the app header for a localized `title`, optional leaf
`subtitle` and `description` beside one paper panel. Pass the panel contents
as children and any page footer as `footer`. The introduction stacks above
the panel at 820 px and narrower. The template supplies the main landmark
and level-one heading. The shell can focus this heading on navigation
without adding it to the Tab order. For a short single-word title that must stay
on one line, use `compactTitle` to scale it to the introduction width.

Place `<Landscape scene="terraces" feathered />` directly between the panel
links and controls for a wide, decorative scene that fades on all four sides.
The panel provides space for the fade. Standalone feathered landscapes stay
within their container width. Omit `feathered` for the standard vertical wash.

## Hanging scrolls

Set `appearance` on each scroll. The flat sheets share the same texture and fine side rules.

| Appearance        | Rollers and sheet                                    |
| ----------------- | ---------------------------------------------------- |
| `woven` (default) | Dark rollers, woven bands and shaded edges           |
| `rolled-paper`    | Ivory rolls with exposed wood tips on flat paper     |
| `pale-bamboo`     | Pale bamboo with narrow sage edging on flat paper    |
| `celadon-silk`    | Muted green silk with slim brass rings on flat paper |

Switch appearances under **Organisms / Scroll panel**. Each uses the same space.
Compact mode hides all rollers and retains the green rules. The profile tracing panel uses
`celadon-silk`, matching the tasting panels while scaling the artwork to its own width.

Use `ScrollPanel` for one complete hanging scroll. Place its root in a bounded
area with 8 px clearance at the sides. The frame and rollers stay fixed while
the section scrolls. Its `ref` points to that section. Pass a localized `title`
even when `hideTitle` hides the heading. Set `compact` for slim green rules.

```tsx
import { Button, Landscape, ScrollPanel, type LandscapeScene } from '@/design-system';

const scene: LandscapeScene = 'pagoda';
const example = (
  <ScrollPanel
    title={title}
    decoration={<Landscape scene={scene} />}
    toolbar={controls}
    footer={<Button onClick={save}>{saveLabel}</Button>}
  >
    {content}
  </ScrollPanel>
);

const standalone = <Landscape scene="bamboo" />;
```

All slots except the title and content are optional. A decorative closing image
fills spare space above the footer and vanishes when the scroll fills up. Use
`ScrollToolbar` for stacked controls and `ScrollSummary` for an external disclosure.
When a form or list owns its own remaining space, pass the decoration to
`ScrollForm` (with the submit footer in its `footer` slot) or `ScrollTray` instead.
On desktop, both extend the artwork to the paper edges and fade it to
transparent at the bottom. Both forward native attributes and refs. Use
`InfusionGroup variant="ruled"` for centered groups with the current group
highlighted. Pass `selection` with a localized `label` and an `onSelect` callback
to make the inactive group background a button. Chip actions, intensity markers
and the phone disclosure keep their own behavior.

Choose one static illustration in code from `hills`, `valley`, `sail`, `bridge`,
`pagoda`, `bamboo`, `terraces`, `pine`, `village` and `plum`. See **Atoms / Landscape**
for standalone use and **Organisms / Ink landscapes** for the developer gallery.
Only Storybook lets you switch scenes. The tasting workspace uses `hills` above
member Save or the guest provider footer, and `valley` below the choices. Phones omit both.

## Compact entry

Use `density="compact"` on Input, Select, Textarea and Rating for 28 px controls
and a vertically resizable 48 px note on wide fine-pointer screens. Touch and
phone targets remain at least 44 px. Leave density unset for standard forms.
Pass an adjacent action to FormField via `action={<Button variant="quiet">…</Button>}`.
Use `<BrewingFields inline min={0.000001} … />` for one measurement per row and
right-aligned values. Pass an empty unit when the localized label already includes it.

The application and catalog load the shared paper texture from `assets/paper/page.css` through global styles. Every page inherits the same canvas, including loading and error states. Keep card, field and dialog fills on their existing semantic roles.

## Tasting views and projection controls

See **Molecules / Profile controls** for independent, controlled examples. Use a
stable base ID from `useId()` for each `Tabs` and `TabPanel` pair. Supply the same
current string value to both. The panel forwards native div attributes and its
ref, and stays mounted when the value changes. The selected tab is the only
tab stop in its group. Left and Right wrap, and Home and End select the ends.
Header tabs centre each label independently of the wheel, plan and tower icons.
At 470 px and below, the icons sit above the labels. Hovering an inactive
header tab tints its face above the baseline while keeping the entire 44 px
target interactive. The selected tab keeps its wash and underline on hover. Use
`placement="panel"` for the underlined scroll tabs.

```tsx
<Tabs id={id} placement="panel" label={t('profile.panel')} value={tab} onChange={setTab}
  items={[
    { value: 'table', label: t('profile.table') },
    { value: 'infusions', label: t('ui.reviewTitle') },
  ]} />
<TabPanel id={id} value={tab}>{content}</TabPanel>
```

- `TraceSelect` takes a localized prompt in `label`, an ordered array of
  `{ id, label }` options, a `value` ID, a `summary` and `onChange(id)`. The empty
  string restores the prompt. With no options the select is disabled.
- Use `ProfileNumber` for a column or a positioned `variant="level"` button.
  Pass the actual `number`, localized `label`, `active` and `onClick`. Optional
  `highlighted` emphasizes a traced level independently of its pressed state.
- Use `ProfileAroma` for a row name or a populated `variant="cell"`. Pass
  `active`, `color` from the pinned wheel and `onClick`. For cells pass
  `occurrenceLabel(t, name, number, recorded)` as the label. Omit the number for
  session observations. An unset strength has its own inspection text. Leave
  empty table cells inert.
- `AllControl` takes `label={t('profile.all')}`, `all` and `onAll`. Set `all` when
  no infusion or aroma is selected. Omit it for unnumbered sessions.
- `CameraControls` takes `labels={cameraLabels(t)}`, `onZoomIn`, `onZoomOut` and
  `onReset`. Pass `summary` for the plan or `names` and optional `infusions`
  as independent `{ checked, onChange }` toggles for the tower. Pass the optional
  `mesh` toggle after these controls for Citrus 3D. Apply
  `zoomInDisabled` and `zoomOutDisabled` at the zoom limits.

The projection actions accept `disabled`. Localized helpers come from
`i18n/profile`. Selection and camera movement belong to the caller.

## Paper dialogs and sign-in actions

Use `LegalLinks` before sign-in actions and in navigation. It opens the
localized notice in a scrollable dialog with Escape and focus return.
Pass `version` for an immutable document set. `LegalFooter` adds attribution
and accepts `shared` for the public copy warning. `NoticeBody` renders the
exact plain text, version, date and language of an entry. A missing entry
shows an unavailable message. On the full privacy page, the final paragraph
has the stable `#data-deletion` target. A dialog with `headingId` does not
duplicate that target. See Templates / Legal and Pages / Notices / Privacy.

Use `PaperDialog` with `open`, `onClose`, a localized `title` and `closeLabel`.
Pass optional `description` and `decoration`, such as `<Landscape scene="plum" />`.
For a required choice, omit both `onClose` and `closeLabel`. Only the supplied actions can resolve it.
The shared modal manages keyboard focus, dismissal and focus return. Decorative
ink is hidden from assistive technology and yields on short viewports.

`ProviderActions` presents Google, Facebook and GitHub in visual and keyboard
order. Pass `enabled` with the available provider IDs to show a subset in
the same order. Omit it for all three. An empty list renders no row.
Pass `label={(provider) => t('ui.provider', { provider })}` and
`onSelect` for the provider ID. Each 44 px target contains one 40 px white circle
with a local [provider mark](assets/providers/). Google's light button includes
its own outline. Use `--tt-color-provider-line` to match it on the other faces.
Keep the 20 px Facebook and GitHub marks centered, with their
original proportions and colors. Hover and keyboard focus show the localized
action name. Keyboard focus adds a ring outside the mark. The caller owns
provider initiation and recovery. See [artwork usage](../../../docs/ip-audit.md#provider-artwork).

### LanguagePicker

Use the controlled LanguagePicker with a localized label, options from the
shared locale registry, the active value and onSelect. The globe opens the
native names in registry order. Each row has its own language tag and a
44 px target. The current row receives focus, a check and aria-current.
Selection and dismissal restore focus. The caller owns language changes.
See Molecules / Language picker / Native names and Czech phone.

## Glazed Cup inspection

`ProfileScene` consumes the resolved Flowing hues appearance and the same
profile data, state and dispatch as the other wheels. The original 144-aroma
edition keeps its own projection. Review the **Pearl trails** and **Glaze
ribbons** stories with the same six infusions. Each pearl is an occurrence.
A row or pearl traces the aroma. A table cell focuses one observation.
Ribbons connect only adjacent numbers. Gaps stay open.

The well texture follows the current observations and selection. Camera
movement reuses it. The 3D canvas loads only for the lifted view and has
no input or accessibility role. Use the canvas with `role="img"` for
keyboard, pointer and mark comparisons. The panel and plan remain usable
after a graphics failure. See **Cup recovery** to exercise retry.

## Tasting wheels

In a live tasting, `ProfileWorkspace` passes `mode="live"` and the optional
`evolutionGuidance(mode, data)` key to `ProfileScene`. The unnumbered layer
and infusion 1 lie on the wheel. Later numbers retain their height through
filtering. Only settled 3D shows the polite caption above the wheel. Tracking
off prompts the taster to enable it. One recorded group prompts a second.
Use the complete profile before filtering. Reviews omit guidance and keep
their existing unnumbered placement.

In Taste evolution 3D, selecting a row, point or aroma across all tracked
infusions draws a fine line only between consecutive occurrences of that ID.
All, one infusion, a single cell and the overhead view show no trace lines.
The infusion label switch leaves the trace intact. The interactive stage
supplies the optional measured pairs to the projection. History stills and
gallery animations omit them. See **Profile scene / Fine lines**.

The `@/design-system/wheels` entry exports lightweight `designs` and
`wheelDesigns` metadata. Each design owns its definition, drawing and
specialized profile assets under `wheels/designs`. For example, to extend
Citrus, start at `wheels/designs/Citrus/definition.ts`. Check its SVG in
`wheel/Citrus`, profile pigment in `profile`, and camera and label adapters
in `wheels/rendering/scene.ts`. To register a new design, extend `DesignId`,
supply a definition satisfying `Design`, register it in `wheels/catalog.ts`
and implement the matching `FaceProps` entry in `wheels/rendering/faces.tsx`.
Keep specialized tower resources lazy. Register the immutable publication
contract in the shared wheel model before enabling that design for a collection.
Add an independent resolver test, a typed component story, all three catalog
views and a keyboard and touch journey.

Supply the pinned `edition` and `revision` to `ProfileWorkspace` for live and saved
tastings. Use `picker={{ options, activeId, previews, premiumOrder, refresh, choose }}`
on editable drafts. The shell enables the header slot through `ProfileHeaderScope`.
The tasting feature owns session access through `WheelAccessScope`. Pending drafts,
reviews and missing trees have no picker. The drawing remains pinned. Older records
without an edition keep the Tea Room layout on the original tree.

`StyleGallery` receives the current `edition` and `picker`. The trigger uses one
system sans label such as “Wheel: Cloudy Mountains” for visible text and its
accessible name. At 370 px and below only the leaf is visible.
The pure `wheelMenu` adapter groups enabled publications in server order.
Order by stable key and compare `activeId` to the publication ID. Two names
may use the same style and composition. Neither the active wheel nor the default
changes display order. A refresh updates the menu independently of the draft.

Glazed Cup, Lotus folio, Ink currents, Ripple pools and Mountain fan are
premium editions. With the grant and premium flag, choosing a card passes the
full publication to `choose`. Locked Lotus folio, Ink currents, Ripple pools and Mountain fan open a read-only sample with Full wheel, Taste profile and Taste evolution 3D. The sample opens on Full wheel and returns to the chooser through All wheels. Taste profile shows aroma names. Locked Glazed Cup retains its wheel specimen.
Current TeaWheel prints use Yunnan Dian Hong. Generate all 42 with
`STORYBOOK_PORT=6024 node verification/visual/editionPrints.mjs`.
Each branch that changes a wheel's design must regenerate that wheel's
current prints in the same branch. Set `PRINT_STYLES` to the relevant design ID
or comma-separated IDs. The capture uses the canonical eight-infusion record.
Earlier compositions keep their original fixed examples.
Only a hovered illustration above 740 px animates the sample. Phones,
touch, keyboard focus and reduced motion keep previews still.

Modern menus send an empty `previews` list. Legacy cached menus can supply
enabled temporary styles, or omit the list for all historical examples.
These legacy choices leave the saved edition unchanged. Use `premiumOrder`
when present. Hide the premium heading when no premium choices remain.

For `brush`, the 2D taste profile and 3D Brush wakes use translucent Watercolor
strokes in each aroma’s pinned color. Repeated tips at the same strength share
a wash in 2D and separate as the layers rise. The Full wheel keeps its Ink
currents artwork. See Organisms / Profile scene / Ink Currents, Watercolor,
Brush Wakes and Sparse Ink.

The second premium choice is `ripple` (Ripple pools). Its illustrated wheel
keeps the pinned leaves around the landscape, including a narrow band for
taste and character. In the flat scene the lake fades away. Each nonempty
infusion draws its own shore through measured stones. Contours scale evenly
about the common wheel center. Hatched stones have no recorded strength.
The same small, textured stones and blue water appear in Taste evolution 3D.
An ivory and gold edge follows the inspected stone without covering its grain.
In 3D, selecting an aroma keeps all the lakes visible. A short wash and three droplets
descend from the upper stone for each consecutive pair. Missing infusions leave a gap.
See Organisms / Profile scene / Beaded Fall.
The tower tilts the same Ripple pools rim used in Taste profile. See
Organisms / Profile scene / Ripple Wheel, Ripple Infusion, Ripple Overlay,
Ripple Phone, Ripple Empty, Ripple Pools, Ripple Evolution and Ripple Evolution
Phone, and Pages / Tasting wheels /
Ripple Pools for the live selection.

`SiteHeader` owns the shared brand, drawer, focus and navigation states.
The shell supplies language, account actions and the current path. Supply the
Next link and draft actions on application routes. The administration document
uses ordinary links and the same session discovery and sign-out services.
See **Organisms / Site header** for member, guest and checking states.

`NamedWheels` accepts confirmed rows, the available designs, a catalog token,
current collection versions and an asynchronous save callback. Use a stable
wheel ID for each row, even when two rows use identical artwork. Each dirty
row retains the original publication and collection versions. New wheel starts
with a blank name and the selected pairing. An unconfirmed write retains its
operation ID until the server confirms the retry. Use **Organisms / Named
wheels** for the empty state and **Pages / Administration / Named wheels**
for editing, creation, conflicts and lost acknowledgments.

`WheelAvailability` accepts `embedded` inside the named-wheel editor. It uses
a section and second-level heading there. It remains a standalone main
landmark when used on its own. Supply publication names, composition and tier
for current assignments, including disabled ones. Pass published rows, a
return URL, optional error, `onChange(id, action)`, `onReorder(move)` and
`onRefresh(conflict)`. The shell submits the protected form and reloads
authoritative rows on conflict or recovery. A move contains the section and
complete before and proposed ID lists including disabled rows. Each
`ReorderHandle` accepts a drag, two taps or vertical arrow keys within its
own list. The visible rank skips disabled rows. Switching visibility and
setting a free default remain separate actions. See Molecules / Records /
Reorder handle and Pages / Administration / Wheel availability.

`useEditionAppearance` resolves the artwork version for `AppearanceContext`.
`AromaCircle`, `ProfileScene` and `ProfilePanel` use the same tree. Minimalist
shares the wheel selection and intensity controls. `Result` shows the saved
wheel name and honors historical premium drawings independently of access.

Resolve the three-level drawing with `familyDrawing(edition, revision)`.
Pass its `face` to `AromaCircle` and `profileGeometry`. Public review uses
revision 3 for Flowing hues, 4 for Cloudy Mountains or 5 for Citrus and the frozen tree.
Private publications also require a matching key, style and artwork version.

For Full wheel, pass the measured circle width to `FlowingProvider`. It uses
the displayed artwork to tell its render function where category actions lead.
Pass `preview={{ edition }}` to the guest provider even while the edition loads. A passive family or subgroup has a
localized name, label-only hover and no activation or tab stop. Fan folds
retain their own list. Miniatures and projections do not inspect categories.

For Ink currents, pass the published tree and measured width to `AromaCircle`.
Grouped outer-only wheels use the shared wheel font and ink on paper-backed
curves. Above 620 px the names stay passive. At 620 px and below, each band
opens a `PaperDialog` with localized `Button` choices. The wheel focus stroke
marks the active band. A dot marks a group containing a visible pick. Pressed
choices use the selection tint, strong text and an underline. Supply `onPick`
and `intensity` for editing. In review pass the active `infusion` for recorded
strengths and omit it for All infusions. See Organisms / Aroma circle /
Ink currents. TeaRoom, miniatures and projections retain their original layout.

For Flowing hues (public revision 3), wrap `AromaCircle face="flowing"`
and `FamilyBrowser` in the same provider. Above 580 px the rim offers all
128 choices. Opening a group repeats its choices in the center while the rim
retains a single tab stop per aroma. At 580 px or less the 32 subgroups lead
to the compact list. The list shares the circle's tree, selected IDs, pick
handler and intensity editor. Omit both callbacks in review. Repeated activation
or Escape dismisses inspection. No dropdown or empty overview is rendered.

For Cloudy Mountains (revision 4) and Citrus (revision 5), use the same compact list through
620 px. Above 620 px the rim offers direct choices and category labels remain
passive.

Cloudy Mountains uses **Sea of mist** in both projections. The
[cloud painter](wheels/designs/CloudyMountains/profile/draw.ts) receives the
resolved profile geometry, published pigments and selection. Its overhead
bank combines all matching readings per aroma. The strongest sets the reach.
The optional relief module builds one filled cloud per populated infusion
for an active 3D view or gallery journey. Its rounded lobes overlap at a
common center. The crown uses the 2D painter's ink crests and pale washes
for that infusion's picks. **Ink rim** keeps the crest on the upper surface,
with a continuous dark contour and plain shaded sides and underside.
Orbit and lift use the same resolution as rest. The stage, gallery and guest
sample dispose their lazy 3D surfaces on replacement or teardown. Tracing a point keeps the full infusion body intact.
The shared scene owns projection, hit targets, annotation
and the reset camera. An isolated group keeps its original height. Orbit,
the tracing panel and retry leave observations untouched. Stills use the
same flat painter without initializing the volume.

Cloudy Mountains uses the local center cell in
`assets/paper/cloudy-mountains.png`, a single radial fade and the published
family and group colors. Image failure leaves an empty paper well. The
gallery and administrator preview share the compact miniature. The free
section wraps at narrow widths and shows one card per row on phones.

For Citrus, use `resolveDrawing(edition, revision) === 'citrus'` with key and style `citrus`,
artwork 1 and revision 5. Public reviews need only the revision and tree.
Both Orange peel projections always use the wide positions. The flat view draws one filled
segment per observation. In 3D the mesh starts hidden. Checking Mesh joins the leaf tips
on consecutive populated infusions. With an aroma selected, Mesh shows its segment
connections. Its trace breaks at missing readings in either display state. The fruit and paper are
decorative and allow pointer input to pass through.

See Organisms / Aroma circle / Citrus, Organisms / Style gallery / Citrus
and Templates / Citrus / Orange peel Profile and Orange peel 3D.

See Organisms / Aroma circle / Flowing hues, Family browser, Style gallery /
Flowing hues and Profile scene / Flowing hues Profile and Tower.
Shino uses its own published tree and versioned artwork. Put `ShinoShelf`
in the selection pane under `ProfileWorkspace` or the guest preview provider.
At 620 px or less a family or subgroup opens the aroma list. Larger wheels
offer direct picks and passive labels.
Reviews use the same shelf in read-only mode. The shared profile renderer
aligns measurements to the full Shino rim. Leave the clay layer visible as the bridge
and inner labels fade into the profile. Shino uses Painted Petals for Taste profile
and Kiln freckles for Taste evolution 3D in live, saved and shared tastings.
The 3D saucer carries the localized wheel artwork. Shino samples the unpainted
glaze above the bridge once for the profile floor, cup and saucer. On the full
wheel only the light and dark hairlines extend beneath the label rings.
Keep the bridge in the wheel center and preserve the published band colors.
See Organisms / Aroma circle / Shino for live, phone and review examples.

See Organisms / Profile scene / Minimalist, Minimalist Profile and Minimalist
Tower. Organisms / Style gallery covers Free, Select Lotus, Phone, Sample,
Czech Sample and Missing Image.
From frontend, start `npm run storybook` on port 6024 and run
`node verification/stylePrints.mjs` to reproduce the English, Ukrainian and
Czech Spring Mist stills. The script accepts a local STORYBOOK_PORT, uses an
empty browser context with API traffic blocked and checks the pinned wheel
and point counts. Publish materially changed images under a new version.

## Member navigation

Use the shared navigation styles with a full-height `Drawer`. Put
`LegalLinks layout="drawer"` in the final `documents` wrapper inside the
navigation region to keep the two-column group above the bottom safe area.
Use `layout="panel"` for links above a review illustration. In that case
`LegalFooter attributionOnly` keeps the rights statement below the page.
The default links and footer remain available for public pages and sign-in.

Use the `account` menu style with non-interactive profile information in the
list subheader. Give the active destination `aria-current="page"`. Use the
`signOut` style for the final separated command. The menu provides keyboard
navigation and a visible focus ring on each command.

Supply a visible localized `label` to `NavigationItem` and either
`icon="History"`, `icon="Leaf"` or `memberName={user.name}`. An empty or
missing name uses the label's initial. Screen readers hear the label once.
The parent link owns keyboard focus, destination and `aria-current="page"`.
Use `Button` with `Text tone="error"` for destructive confirmation and
place a focused Cancel button first. See the member navigation and Account
stories for examples.

## Informational terms updates

Place one controlled `TermsNotice` after the page content. Use `ready`, `saving`
or `failed` with the reviewed version and an explicit `onDismiss`. A failed
review uses `unavailable` with `onRetry`. On compact layouts the notice uses
a separate row. `LegalLinks` accepts `termsLabel` to show only the versioned
terms reader. Reading and dismissal are independent of agreement.

Use `phoneRows(diameter, footer)` for the live and saved tasting grids.
It preserves the normal wheel size when there is room. A wrapped notice
can use some of that space to keep the selection controls within reach.

### Lotus folio publications

Use `resolveDrawing` for current Lotus (artwork 2, revision 6) with the grouped
TeaWheel tree. Keep the historical edition (artwork 1) on its pinned tree.
`Organisms/Style gallery` includes current, locked and historical Lotus examples.
Both animated and stationary samples select the same membership. Illustrated
motifs use stable `family_key` values independently of labels or order.

### ActivityCalendar

Use `ActivityCalendar` for one always-open, Monday-first month. Pass a controlled
`month` (YYYY-MM), local `today` and optional `selected` (YYYY-MM-DD), `locale`,
localized `labels` and `summary`, and a `days` map keyed by local date. Each entry
provides a positive count, accessible date and count label, and a read-only
preview. Only marked dates call `onPick`. Handle toggling in the owner and
update the display in `onMonth`. Keep the same component mounted across widths.

## Saved profile preview

Import `ProfilePreview` and `wheelName` from
`@/design-system/organisms/ProfilePreview/ProfilePreview`. Pass the saved
`edition`, `revision`, tea `title` and complete read-only profile `data`.
Give the preview a square area. It paints all saved observations near the
viewport, with a localized image label and a passive fallback for missing
artwork. It adds no link, button, camera or selector. The parent card owns
navigation to the saved tasting.

For Taste profile, pass `plan` to `CameraControls` with the summary and the
applicable toggles. The camera bar keeps the toggles on the right and omits the
rotation hint. `ProfileScene` owns the adjacent numbered column and its All
button. The 3D infusion markers also place All above the numbered levels, clearing
the current selection to show every infusion. All is disabled when every infusion
is already shown. The profile controller remembers each view's display choices for the
open tasting.

### Sample wheel

Use `SampleWheel` to show the shared eight-infusion Dian Hong sample. Pass a `SampleDesign`, readonly selected aroma IDs and the shared projection time. Use `sampleSelection` for the default aromas and supply `onPick` to receive a leaf ID when a guest activates it in the flat view. At full 3D lift, drag or use the arrow keys to rotate each sample independently. Home restores its camera. The overhead stop uses the same ProfileDisk and painter as the tasting profile, including localized rim labels and Painted Petals for Shino. Shino uses Kiln freckles during lift. The caller owns stage navigation and selection. The preview owns geometry, the projected face and canvas, and unavailable-artwork feedback. Use Button with `aria-current="step"` for direct navigation and `aria-pressed` for sample toggles.

### Shino 3D

ProfileScene uses Painted Petals in the plan and lazy-loads Kiln freckles for the Shino tower. Supply the published tree and actual groups through the existing profile props. The ceramic uses the stage geometry, localized wheel sections and standard camera. Each measured occurrence anchors a fired mark on the outer wall. The wall returns toward the center in empty sectors. The final contour continues into a rolled open lip and shaded well. The lip and interior add no observations or targets. See the Shino Open Cup, Shino Turning and Shino One Note stories for directional examples. The table keeps hidden occurrences accessible. Taste profile always shows names without a Names checkbox. All 3D styles start with Names on. Both views start with Infusions on where applicable. ProfileWorkspace owns explicit toggles. The gallery uses only its fixed sample.

For a tracked Shino tower, select an aroma in the panel or tap a visible freckle.
The kiln draws Iron seam between consecutive measured freckles at that aroma’s
bearing. The larger freckles mark the observations. An empty infusion breaks the
line. Use the inspection table to reach a freckle hidden behind the wall.

## Membership invitation

Use `MembershipInvitation` for a gift invitation. Supply localized copy and account details. The caller owns proof, account confirmation and network requests. The composition uses the paper panel, terraces, shared controls and explicit loading state.

Use `SearchableSelect` for one choice from a list of unique labels. Pass `label`, `options`, `emptyLabel`, `value` and `onChange`. Typing narrows the menu. Selecting commits a value and clearing returns an empty string.
