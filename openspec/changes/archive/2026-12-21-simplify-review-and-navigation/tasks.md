# Tasks

## 1. Shared design system

- [x] 1.1 Inspect Components.md, token guidance and existing atom and overlay stories. Add lucide-react and update the frontend lockfile. Extend Icon and IconButton with the named glyphs, tooltip, accessible name and focus states in design.md. Verify typed atom stories, keyboard operation, centering, disabled behavior and nonoverlapping 44 px targets including existing chip controls.
- [x] 1.2 Compose reusable archive triggers, right drawer and icon navigation rows using the themed overlay primitives. Document the API and add typed stories showing both lists with matching circular bins, selected navigation, focus return, scrolling, loading, failure and empty states. Check Escape and backdrop interaction.
- [x] 1.3 Add shared compact review and tea row presentation and optional measurement formatting. Verify deterministic stories with long bilingual labels, wrapping chips, partial readings and no readings. Document composition in Components.md. If tokens change, update Foundations, run npm run tokens and verify generated CSS is included.

## 2. Full-wheel interaction

- [x] 2.1 Remove application zoom, reset, drag and family activation from AromaCircle, including hidden keyboard targets, gesture suppression and obsolete copy and CSS. Update guest and live stories and app and phone journeys to verify stable geometry, hover hints, keyboard and touch picks, removal and draft start only on a selectable leaf.
- [x] 2.2 Verify the fitted wheel at phone, landscape and desktop sizes and with 200% browser zoom. Check rotation and language changes preserve editing and selections, and compare the original lettering and versioned colors in the affected stories.

## 3. Saved and public tasting review

- [x] 3.1 Update Result and its review styles to render the label-only All infusions reset and compact numbered rows without totals, repeated summaries or left Brewing block. Test sparse groups 1 and 3, repeat picks, all three rings, pressed state and changing highlights without mutation.
- [x] 3.2 Render recorded readings once under each group or the unnumbered selection set. Test unit order, missing fields, no stray dots, no placeholder and no empty spacing. Verify owner editing still exposes every saved group and preserves the active filter.
- [x] 3.3 Add permanent typed private and public review stories for combined, individual, partial, missing and untracked results. Update review and share browser journeys to check fixed wheel behavior, public request isolation and the absence of private controls.

## 4. History and tea archives

- [x] 4.1 Replace the HistoryFilters text trigger with the funnel. Update filter and history stories and history browser tests to verify all seven criteria, draft versus applied values, mobile dismissal, keyboard focus return and clear actions without changing cards.
- [x] 4.2 Move trash access into history’s right drawer and support direct /trash bookmarks. Verify history and share journeys for empty or filtered history, restoration, share availability, nested purge confirmation, cancellation, failure and focused dismissal. Add permanent drawer stories including loading and retry.
- [x] 4.3 Convert collection rows to compact ruled rows with named pencil and bin actions. Update collection stories and browser tests to check add, edit, cancel, preserved year, failed archive and safe handling of long names.
- [x] 4.4 Replace the collection footer with the fixed bin and right drawer with icon-only restore. Cover populated, empty and failed archive requests in stories. Verify the explanation, pending edits, owner isolation, last-row reachability and restoration without deletion.

## 5. Navigation and integration

- [x] 5.1 Once both bins work, update Header and the member drawer to the two icon links and leading X and linked brand. Replace obsolete drawer stories and responsive assertions. Verify current destination, guest and pending session behavior, focus return, preserved filters and language switching.
- [x] 5.2 From frontend run npm run storybook. Inspect the permanent atom, overlay, guest, live, review, history, collection and drawer stories in English and Ukrainian at 1440 × 900 and 390 × 844 plus 320 px reflow. Compare with approved Revision 2 and document any differences. Retire only the disposable ReviewPrototype stories, styles and icon fixture once equivalent permanent coverage is verified.
- [x] 5.3 Run npm run verify:design and the affected app, phone, responsive, review, history, collection and share journeys with npm run browser. Review expected, actual and difference images per verification/README.md. Document justified reference changes, rerun affected checks and report stories, results and any unavailable integration coverage separately.
