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

## Navigation and saved results

Use IconButton with a named glyph and a localized aria-label for a centered 20 px icon in a 44 px target. Include the tea name for row actions. Omit glyph for existing compact chip children. NavigationItem supplies a decorative History or Leaf icon beside a link label.
Pair the circular ArchiveButton with a controlled ArchiveDrawer. Use a trailing RestoreButton (ArchiveRestore glyph) in each recoverable TeaRow with a localized action and item name. The caller owns open state, loading, retries and mutations. TeaRow takes name, details and optional actions. ReviewRow owns pressed styling and accepts chips and a ReadingLine. Pass only recorded fields in display order. An empty array renders nothing.

Use `ArcLabel` inside an SVG centered at the origin. Pass the localized `label`,
`radius`, fitted arc `length` and font `size` in SVG units, plus numeric `weight`.
The label is centered at twelve o’clock. Set `rotation` in clockwise degrees
when the parent does not rotate. Set `reverse` for lower arcs. The parent
provides font, fill, accessible name and interaction.
