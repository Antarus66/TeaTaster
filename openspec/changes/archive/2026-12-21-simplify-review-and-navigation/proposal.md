# Proposal

## Why

Saved tastings repeat brewing information across two panels and spend space on missing values and counts. Text actions crowd narrow lists, and the menu separates deleted tastings from their history. The approved [Revision 2 Storybook preview](http://127.0.0.1:6024/?path=/story/pages-prototypes-review--combined) (`pages-prototypes-review--combined`) brings each action and reading closer to the record it describes.

## What Changes

- Extend the shared IconButton with centered Lucide icons, localized names and tooltips, visible focus and generous touch targets.
- Use compact, ruled infusion rows without selection totals. Show each recorded measurement once below its chips, with middle dots between values. Omit missing readings and the left Brewing section.
- Keep the entire wheel visible on guest, live, private and shared screens. Remove all in-app wheel magnification, pan and reset interactions while preserving browser zoom.
- Limit member navigation to Tasting history and My teas with icons and a leading close button. Make the drawer brand link home just like the navbar. Keep history cards and use a funnel to open the existing filters.
- Use compact tea rows with pencil and bin actions. Open each list’s own right drawer from matching circular bottom-right bins. Offer icon-only restore on both lists and permanent emptying only for deleted tastings.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `atomic-components` — accessible icon-only actions.
- `frontend-compatibility` — navigation, responsive archive drawers and wheel interaction parity.
- `aroma-tasting-layout` — full-wheel interaction without magnification.
- `tasting-drafts` — guest preview and first selection on the fixed wheel.
- `tasting-wheel` — compact review, selection behavior and optional measurements.
- `tasting-sharing` — matching public review with existing privacy guarantees.
- `tasting-history` — filter trigger and access to recoverable deletion.
- `tea-collection` — compact rows and owner-only archive drawer.

## Impact

Extend the owner-scoped tea PATCH operation to restore archived teas. No database migration is needed. Add lucide-react behind the design system, update localized UI, permanent stories, browser journeys and reviewed visual references. Preserve existing APIs, stored data, sharing lifecycle, metadata editing, all seven filters and draft behavior. The prototype’s simplified forms and disabled actions are fixture limitations. No production dependency on the temporary stories.
