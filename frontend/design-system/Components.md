# Component API

Import the following visual exports from `design-system` after loading the root theme. Callbacks receive user intent and the parent supplies the resulting state. Pass localized labels, including the infusion number in tracked removal labels.

- Atoms — Button, IconButton, Link, Text, Heading, Input, Select, Textarea, Checkbox, Avatar, Icon, Star, Divider, Surface, Chip
- Molecules — FormField, Rating, NumberStepper, FlavorChip, FilterChip, ChipList, InfusionSelector, InfusionGroup, BrewingFields, BrewingSummary, EmptyState, Alert
- Compositions — Panel, RecordCard, ActionRow, Menu, Dialog, ListingLayout, WorkspaceLayout

```tsx
<Panel>
  <Heading level={2}>Selections</Heading>
  <ChipList>
    <FlavorChip variant="live" label="Lemon" color={choice.color}
      id={choice.id} infusion={2} removeLabel="Remove Lemon · Infusion 2" onRemove={remove} />
  </ChipList>
  <FormField label="Tea" error={error}><Input name="tea" required /></FormField>
  <Button type="submit" variant="primary">Save</Button>
</Panel>
```

Live FlavorChip and FilterChip each render one non-submit button. The whole chip removes the choice or filter, and the trailing X is decorative. Supply the localized removal action in `removeLabel` for both the title and accessible name. Include the displayed criterion and value for filters (for example, “Remove Type · Oolong”). The filter callback receives only the criterion. Use the read-only review and history variants inside selectable cards.

Dialog and Menu accept Material UI props. WorkspaceLayout places the left and right slots around its children. The caller owns breakpoints specific to the route.

## Assignment controls

Use `CheckboxCell` with the same props as Checkbox, including a localized
accessible name containing the aroma and number. Its label provides at least
44 × 44 px around the 18 px native checkbox. Pair it with a separate
`<IconButton glyph="Trash2" compact />` and supply an accessible name explaining
the removal scope. The compact action keeps the 44 px target and uses a muted
16 px glyph with destructive hover feedback.

`InfusionRanges` receives a localized group `label`, an offset `start` of 0, 5,
10 or 15, and four `occupied` flags in that order. Each occupied range displays
a dot with the localized `occupiedLabel` as its accessible description.
`onChange` returns the new offset. The parent owns selection and occupancy.

## Typography

Use `<Heading size="brand">Tea Taster</Heading>` in compact headers and
`<Heading size="display" wordmark>Tea Taster</Heading>` for the large wordmark.
Brand links use the same `--tt-font-wordmark` role at `--tt-weight-heading`.
Reserve Shippori Mincho for the product name.

Ordinary headings, including display headings, use Lora at weight 500.
Choose the semantic level separately from the size. Use `size="card"` for
a tea title and `size="panel"` for section headings. TeaRow titles and
DialogTitle inherit the same typeface through shared styles and the theme.
Keep labels, controls, measurements and notes in system sans. Use
`--tt-font-wheel-category` (Lora 400) for family and subgroup arcs.
Use `--tt-font-wheel` (Source Sans 3) with `--tt-tracking-wheel-choice` for
aroma, character and taste choices. Use the wheel choice, hover and selected
weights (450, 585 and 720). Selection keeps the sector border without outlining letters.

## Navigation and saved results

Use IconButton with a named glyph and a localized aria-label for a centered 20 px icon in a 44 px target. Include the tea name for row actions. NavigationItem supplies a decorative History or Leaf icon beside a link label.
Pair the circular ArchiveButton with a controlled ArchiveDrawer. Use a trailing RestoreButton (ArchiveRestore glyph) in each recoverable TeaRow with a localized action and item name. The caller owns open state, loading, retries and mutations. TeaRow takes name, details and optional actions. ReviewRow owns pressed styling and accepts chips and a ReadingLine. Pass only recorded fields in display order. An empty array renders nothing.

Use `ArcLabel` inside an SVG centered at the origin. Pass the localized `label`,
`radius`, fitted arc `length` and font `size` in SVG units, plus numeric `weight`.
The label is centered at twelve o’clock. Set `rotation` in clockwise degrees
when the parent does not rotate. Set `reverse` for lower arcs. The parent
provides font, fill, accessible name and interaction.

## Hanging scrolls

Use `<Panel variant="scroll">` with a direct `Heading` and a form or tray.
Import `Scroll.module.css` for the slots. Place a decorative
`<span aria-hidden className={scroll.rollers} />` in the same positioned grid cell
as the panel so the rollers stay fixed while its contents scroll. The caller
owns the grid and which panels are visible. Leave 8 px clearance at the sides.

Apply `scroll.form` to a column form with a fieldset and footer, or `scroll.tray`
to a scrollable selection list. Each uses remaining space for ink landscape art.
Use `<InfusionGroup variant="ruled">` with a heading and one ChipList or empty
message. The current group keeps its tint. Use `scroll.steps` on number controls
and `scroll.folded` on the wrapper of a collapsed disclosure button. At phone
widths the summary button (`scroll.summary`), form fieldset, guest guidance
(`scroll.guest`) and tray use narrow green edges and omit the rollers and art.
See Organisms / Scroll for the interactive examples.

## Compact entry

Use `density="compact"` on Input, Select, Textarea and Rating for 28 px controls
and a vertically resizable 48 px note on wide fine-pointer screens. Touch and
phone targets remain at least 44 px. Leave density unset for standard forms.
Pass an adjacent action to FormField via `action={<Button variant="quiet">…</Button>}`.
Use `<BrewingFields inline min={0.000001} … />` for one measurement per row and
right-aligned values. Pass an empty unit when the localized label already includes it.
