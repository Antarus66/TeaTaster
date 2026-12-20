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
