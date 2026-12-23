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

## Navigation and saved results

Use IconButton with a named glyph and a localized aria-label for a centered 20 px icon in a 44 px target. Include the tea name for row actions. NavigationItem supplies a decorative History or Leaf icon beside a link label.
Pair the circular ArchiveButton with a controlled ArchiveDrawer. Use a trailing RestoreButton (ArchiveRestore glyph) in each recoverable TeaRow with a localized action and item name. The caller owns open state, loading, retries and mutations. TeaRow takes name, details and optional actions. ReviewRow owns pressed styling and accepts chips and a ReadingLine. Pass only recorded fields in display order. An empty array renders nothing.

Use `ArcLabel` inside an SVG centered at the origin. Pass the localized `label`,
`radius`, fitted arc `length` and font `size` in SVG units, plus numeric `weight`.
The label is centered at twelve o’clock. Set `rotation` in clockwise degrees
when the parent does not rotate. Set `reverse` for lower arcs. The parent
provides font, fill, accessible name and interaction.
