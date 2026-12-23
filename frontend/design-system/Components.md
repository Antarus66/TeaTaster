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

Use a read-only review chip inside selectable cards. Dialog and Menu accept Material UI props. WorkspaceLayout places the left and right slots around its children. The caller owns breakpoints specific to the route.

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
`--tt-font-wheel` (Fira Sans Condensed) for all wheel lettering, including
curved labels. Inherit it from the SVG so selection and hover weights still apply.

## Navigation and saved results

Use IconButton with a named glyph and a localized aria-label for a centered 20 px icon in a 44 px target. Include the tea name for row actions. Omit glyph for existing compact chip children. NavigationItem supplies a decorative History or Leaf icon beside a link label.
Pair the circular ArchiveButton with a controlled ArchiveDrawer. Use a trailing RestoreButton (ArchiveRestore glyph) in each recoverable TeaRow with a localized action and item name. The caller owns open state, loading, retries and mutations. TeaRow takes name, details and optional actions. ReviewRow owns pressed styling and accepts chips and a ReadingLine. Pass only recorded fields in display order. An empty array renders nothing.

Use `ArcLabel` inside an SVG centered at the origin. Pass the localized `label`,
`radius`, fitted arc `length` and font `size` in SVG units, plus numeric `weight`.
The label is centered at twelve o’clock. Set `rotation` in clockwise degrees
when the parent does not rotate. Set `reverse` for lower arcs. The parent
provides font, fill, accessible name and interaction.
