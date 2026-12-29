# Let administrators reorder the wheel picker

## Why

Administrators can hide a wheel or make it the default, but they cannot choose which wheel people see first in **Choose a wheel**. The server and gallery both put Shino first, even when an administrator wants to feature a different wheel.

## What Changes

- Use the selected [A · Inline handles](evidence/desktop.png), revision 1 (`pages-prototypes-wheel-order--a`). Add a numbered drag handle to each row on the existing **Administration → Wheels** page. Save each completed move immediately. Support touch, two taps and keyboard arrows.
- Reorder two groups independently, Free wheels and Premium wheels. Every premium item can move anywhere in the premium group. Number the visible choices in each section and keep disabled rows in place with a dash. Re-enabling a row restores it in the chosen sequence.
- Apply the installation-wide order the next time a taster opens the picker and refreshes the catalog. Keep the existing order until the first edit. Moving Citrus first can leave Shino as the default and a draft on Cloudy Mountains.
- Keep publication, visibility, default selection, premium access and historical tastings independent. Reject invalid or stale moves without losing a newer order.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `wheel-catalog` gains protected, persistent administration of picker order.
- `tasting-styles` uses that order for enabled choices and preview navigation. Shino first and Ripple pools second among previews become initial positions.

## Impact

**Backend.** The wheels package in `backend/tea/features/wheels/` owns a small additive migration on the catalog head, order resolution, validation and the existing CSRF-protected form at `/admin/tea/wheel/availability/`. Seeding, publication and default selection retain their existing policies. No new public write operation.

**Frontend.** Extend the shared `WheelAvailability` organism and handle behavior first. The shell's `WheelAdministration` entry submits the form. Tasting's `useWheelOptions` already refreshes the menu. `StyleGallery` must preserve the supplied order within sections. Use the existing theme, controls and previews, add permanent admin and gallery stories and verify both layouts and the gateway flow.

**Contract.** `GET /api/v2/wheels/current/` (`v2_current_wheel`) conveys order in `alternatives` and `previews`, with optional `premium_order` public keys for a customized premium group. Keep the default edition and pinned reads (`v2_pinned_wheel`) unchanged. Exercise both media through strict `npm run api:verify` and verify a real admin move through the picker.

**Parallel implementation.** No known prerequisite change. Keep the administration write and its picker read in one change. Backend work owns the wheels package, migration and admin template. Shared UI work can proceed independently in `frontend/src/design-system/organisms/{WheelAvailability,StyleGallery}/` once the section and identity contracts agree. Integrate the shell, tasting tests and browser journeys after those boundaries are verified. Coordinate component guide edits with current local artwork work. Serialize generated API files with `complete-production-authentication` and `verify-public-launch-readiness` if regeneration overlaps. Those changes retain their account and launch responsibilities.
