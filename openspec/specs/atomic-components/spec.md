# atomic-components Specification

## Purpose

Provides reusable visual elements and interaction patterns for the bilingual Tea Taster interface.

## Requirements

### Requirement: Independent component composition
Consumers SHALL be able to compose typography, surfaces, links, actions, icons, avatars, inputs and status feedback into labeled fields, ratings, steppers, groups, records, menus and panels without page-specific styling or a live account.

#### Scenario: Consistent controls
- **WHEN** a consumer renders a primary, secondary, quiet or icon action in a panel and a dialog
- **THEN** each variant retains its theme, accessible name, focus indicator and disabled behavior in both locations
- **AND** a disabled action cannot invoke its callback and a non-submit action never submits an enclosing form

#### Scenario: Compact touch layout
- **WHEN** a user operates compact buttons, fields, rating stars or chip removal controls
- **THEN** standard 32 px control faces have independently operable targets of at least 44 by 44 CSS pixels
- **AND** adjacent targets do not overlap and dense controls can reflow for touch

#### Scenario: Labeled input and rating
- **WHEN** an input is invalid
- **THEN** the control exposes its label, invalid state and associated message below the field
- **WHEN** a keyboard user chooses the fourth rating star and chooses it again
- **THEN** the control announces four of five and then unrated without submitting

### Requirement: Flavor and filter variants
The component library SHALL distinguish removable live occurrences, informative history and review choices, and removable applied filters. Each removable chip SHALL be a single, content-sized removal button with a decorative trailing cross.

#### Scenario: Flavor sizes
- **WHEN** the same short choice is shown in live, review and history contexts
- **THEN** live and review use a 26 px face with 12 px text and history uses 22 px with 11.5 px text
- **AND** each displays the supplied wheel background, wraps long text and uses 6 px visual gaps between short chips in lists without intensity indicators
- **AND** lists with intensity indicators reserve clearance for the circles above and beside the faces while keeping the same face sizes
- **AND** only the live chip offers removal, named for its choice and infusion when tracked

#### Scenario: Applied filter
- **WHEN** a filter label is rendered
- **THEN** it shows criterion and value on one line in 13 px text with a celadon border and a named removal action
- **AND** activating removal reports only that criterion

#### Scenario: One target across the chip
- **WHEN** a user hovers over the label, padding or cross of a live choice or applied filter
- **THEN** the pointer cursor and hover border apply to the entire chip, with no separate cross highlight or movement
- **AND** the trailing cross stays vertically centered on the chip face, including when a flavor label wraps
- **WHEN** the user clicks or taps any of these areas
- **THEN** exactly one removal is requested for that chip, without submitting an enclosing form

#### Scenario: Keyboard and touch access
- **WHEN** a keyboard user tabs to a removable chip
- **THEN** the whole chip has one visible focus indicator and one tab stop, and its localized title and accessible name identify the removal action and target without announcing the cross
- **WHEN** the user presses Enter or Space
- **THEN** the chip requests the same removal exactly once
- **WHEN** adjacent chips are used on a touch screen
- **THEN** each touch target measures at least 44 by 44 CSS pixels without overlapping its neighbors

#### Scenario: Informative choices
- **WHEN** a user views saved history or review choices
- **THEN** those chips have no cross, removal action, removal title or independent tab stop

### Requirement: Controlled composition
Compound controls SHALL present values supplied by their consumer and report user intent separately from persistence.

#### Scenario: Two independent groups
- **WHEN** two groups show the same flavor and a user removes it from the second
- **THEN** the event identifies the second group and flavor and leaves the first group's presentation intact
- **AND** a read-only group exposes no mutation action

### Requirement: Icon-only actions
The interface SHALL provide compact centered icons with localized accessible names, visible focus, disabled states and independent touch targets of at least 44 by 44 CSS pixels.

#### Scenario: Discover and operate an action
- **WHEN** a user hovers over or keyboard-focuses an icon action
- **THEN** a localized tooltip explains its purpose and the accessible name includes the record name for row actions
- **AND** the icon is centered with no permanent text label or redundant spoken glyph
- **WHEN** an action is disabled
- **THEN** activating it causes no change

### Requirement: Independent ink landscapes
The design system SHALL offer a standalone, decorative landscape with at least the ten approved scenes. Consumers SHALL choose a scene by a stable name without supplying panel markup, tasting data or private styles.

#### Scenario: Render a named scene
- **WHEN** a caller renders any of hills, valley, sail, bridge, pagoda, bamboo, terraces, pine, village or plum outside a panel
- **THEN** the corresponding artwork scales proportionally across the available width with soft edges and the underlying paper showing through
- **AND** the same scene keeps its composition across redraws, language changes and reloads without external network access

#### Scenario: Decorative behavior
- **WHEN** an illustration is present, omitted or unavailable
- **THEN** it adds no announcement, tab stop, interactive target, broken image indicator or obstruction to nearby controls
- **AND** the content remains readable and operable without the illustration

### Requirement: Self-contained hanging scroll panel
The design system SHALL provide an opt-in hanging scroll that accepts a localized heading and arbitrary content, with optional controls, decoration and footer. A caller SHALL be able to place it as one unit without adding separate rollers, importing private styles or reproducing internal structure. The panel SHALL accept Rolled paper, Pale bamboo and Celadon silk via `appearance` and retain Woven by default.

#### Scenario: Mount one panel independently
- **WHEN** a caller provides only a title and content in a bounded desktop region
- **THEN** the panel provides its own light paper, woven bands, shaded edges, stationary rollers and centered title with leaf divider
- **AND** omitted controls, artwork and footer leave no reserved rows
- **AND** an ordinary panel beside it retains its plain presentation

#### Scenario: Resize a scroll
- **WHEN** a caller switches any appearance to compact presentation
- **THEN** slim green rules frame the active paper and the rollers and woven bands are absent
- **AND** the caller can omit the decoration and keep the panel accessible by its localized name
- **AND** switching presentation preserves content, edits and keyboard access

#### Scenario: Choose Rolled paper independently
- **WHEN** a caller chooses Rolled paper for one noncompact scroll beside a default scroll
- **THEN** the chosen scroll shows a flat, lightly textured sheet with fine vertical rules and slim ivory rolls above and below, each with a short exposed wood tip at each end
- **AND** only the rolls show relief, with no woven bands, shaded sheet edges, dark bars or cast shadow on the sheet
- **AND** the default scroll retains its woven finish, just like a scroll explicitly set to Woven
- **AND** the same bounds and content give both finishes the same heading, leaf divider, spacing, usable area and scroll distance

#### Scenario: Switch the roller material
- **WHEN** a caller switches a desktop panel from Rolled paper to Pale bamboo or Celadon silk
- **THEN** both rolls change together to pale bamboo with sage edging or green silk with brass rings respectively
- **AND** the ruled sheet, scroll position, input value, focus and neighboring panels remain unchanged

#### Scenario: Operate a flat paper panel
- **WHEN** a user scrolls overflowing content or navigates from the first control to the last by keyboard or touch
- **THEN** both rolls stay fixed to the frame, leaving the content, focus indicators, scrollbar and footer reachable
- **AND** the decoration has no accessible name, tab stop, pointer target or motion
- **AND** the localized panel name remains available even when the visible title is hidden

#### Scenario: Missing decorative assets
- **WHEN** either roll, both rolls or the paper texture fail to load for any flat paper panel
- **THEN** the light sheet and fine side rules remain visible with readable content and no broken image indicator
- **AND** the content bounds, scroll position, focus, edits and available actions remain unchanged

### Requirement: Closing wash yields to content
When given a landscape, a hanging scroll SHALL place it in spare space below the content and above any footer. The decoration SHALL shrink independently in each panel without changing space available for controls or increasing scroll distance.

#### Scenario: Content grows and contracts
- **WHEN** two panels show different scenes and one fills with selections, expanded fields or errors
- **THEN** its painting recedes to zero if necessary while the other panel retains its own painting
- **AND** controls, errors, focus indicators, the last item and any footer remain reachable
- **AND** removing the painting from the crowded panel leaves its scroll extent unchanged
- **WHEN** the content becomes shorter again
- **THEN** the same scene returns without resetting form values or changing the active infusion

#### Scenario: Live tasting uses the shared panel
- **WHEN** a member uses the full tasting workspace with spare room in both panels
- **THEN** the mountains and sun sit above Save and the bird valley sits below the choices without a scene selector
- **AND** switching infusions, removing a flavor or opening validation preserves wheel geometry and the current responsive control arrangement

#### Scenario: Desktop tasting landscapes reach the paper edges
- **WHEN** a desktop tasting workspace or saved tasting review shows landscapes in its hanging scrolls
- **THEN** each landscape spans the width of the paper and fades smoothly to transparency at its lower edge
- **AND** the panel heading, selection rows and form controls retain their content insets

### Requirement: Optional intensity indicator
The shared live and review flavor chips SHALL show a single digit from 1 to 5 in an 18 px pale green circle with a fine green outline at the upper right when an intensity is supplied. The digit SHALL use bold dark green caption text. Chips without a value SHALL keep their plain appearance.

#### Scenario: Mixed selections
- **WHEN** a rated Lemon and unrated Light honey appear next to one another on paper or in the highlighted group
- **THEN** Lemon shows just its digit without a denominator and Light honey has no marker, placeholder or reserved marker width
- **AND** the original chip colors, wrapping labels, focus rings and live crosses remain visible and separate from the indicators

#### Scenario: One announcement and no extra action
- **WHEN** a user inspects a rated chip in English or Ukrainian
- **THEN** the accessible description or name conveys the aroma and intensity out of five once, with the appropriate infusion context
- **AND** the digit adds no tab stop, edit action or removal control
- **WHEN** a user touches the digit on a live chip
- **THEN** the selection and intensity are unchanged even if the device targets a nearby removal button

### Requirement: Compact aroma intensity slider
The shared control SHALL expose one stepped horizontal slider from 0 to 5. It SHALL show endpoint labels 0 and 5, a single digit in the green thumb and one centered tasting phrase below the track. The visible panel SHALL omit the heading and aroma name. Its accessible name SHALL identify both the aroma and the intensity control. The slider SHALL distinguish its current preview from the committed observation.

#### Scenario: Describe the aroma in the tea
- **WHEN** a taster moves through positions 0, 1, 2, 3, 4 and 5 in Ukrainian
- **THEN** the respective captions are “Не вказано”, “Ледь відчутний”, “Легкий відтінок”, “Виразна нота”, “Провідна нота” and “Домінує в настої”
- **WHEN** the same positions are displayed in English
- **THEN** the captions are “Not set”, “Barely perceptible”, “Subtle hint”, “Distinct note”, “Leading note” and “Dominates the infusion”
- **AND** in both languages the digit and caption follow the preview without moving or resizing the panel

#### Scenario: Preview before committing
- **WHEN** a taster drags the thumb from 2 to 4
- **THEN** the slider shows 4 with the matching localized phrase while the existing chip still shows 2
- **WHEN** the taster releases on 4
- **THEN** the slider reports 4 once without submitting a surrounding form
- **WHEN** the taster selects 4 again
- **THEN** the strength remains 4
- **WHEN** the taster selects 0
- **THEN** the slider reports an unset value

#### Scenario: One accessible slider
- **WHEN** a taster focuses the slider with the keyboard
- **THEN** it has one tab stop, a visible focus indicator, a touch area at least 44 CSS pixels high and an accessible value containing the number and localized phrase
- **AND** arrow keys move one step, Home and End reach 0 and 5, Enter or Space commits and Escape cancels the tentative change

### Requirement: Controlled view and panel tabs
The shared design system SHALL offer controlled, named tab groups suitable for the three top views and the two scroll tabs. Each group SHALL expose one selected tab, a linked panel, visible focus and keyboard navigation. Activation SHALL be independent of any form submission. Hover feedback on a tasting view tab SHALL leave the group baseline, selected tab and active view unchanged.

#### Scenario: Keyboard and touch navigation
- **WHEN** focus enters a tab group
- **THEN** the selected tab is the single tab stop and assistive technology can identify the selected tab and its labelled panel
- **WHEN** the user presses Left or Right, Home or End
- **THEN** selection and focus move together within that group, wrapping at either end for arrows and reaching the first or last item for Home or End
- **AND** touch and pointer activation select the same panel and neither group implicitly changes the other

#### Scenario: Borderless tasting header
- **WHEN** the three tasting views are available
- **THEN** the header has no full-width border or enclosing pill and the fine baseline extends only across the three tabs
- **AND** each tab retains its visible wheel, radar or layers icon and its label is centred within the tab independently of the icon
- **AND** the selected tab uses stronger green lettering, a translucent green wash and a 3 px green underline at the group baseline
- **AND** the keyboard focus indicator remains distinct from selection and each target is at least 44 px high

#### Scenario: Narrow view and independent panel tabs
- **WHEN** the viewport cannot accommodate inline icons and centred names
- **THEN** the icons move above the complete centred names without clipping, overlap or a divider between header rows
- **AND** choosing Table or Infusions retains the active view and the panel's own tab treatment

#### Scenario: Hover an inactive view tab
- **WHEN** a pointer hovers over any part of an inactive view tab in a live tasting, owner review or public review
- **THEN** the label turns green and a light translucent green wash appears inside the tab with rounded top corners
- **AND** the wash stops immediately above the 1 px baseline, leaving the line and the area below it unchanged in both inline and stacked layouts
- **AND** the icon, label, focus indicator and neighbouring tabs stay in place
- **WHEN** the pointer leaves without activating the tab
- **THEN** the tab returns to its resting appearance and the current view retains its selection and focus

#### Scenario: Hover the selected tab or activate another tab
- **WHEN** the pointer moves onto the selected view tab
- **THEN** its lettering, wash and 3 px underline keep their original appearance without extra tint above or below the tab face
- **WHEN** the user activates another tab with the pointer still over it
- **THEN** the new tab shows only the selected treatment and the previous tab returns to its resting appearance

#### Scenario: Motion and touch preferences
- **WHEN** a hover-capable pointer enters or leaves an inactive tab
- **THEN** the wash fades over 140 ms, or changes immediately when reduced motion is requested
- **WHEN** the user taps anywhere in a view tab’s target on a device without hover
- **THEN** the view activates on the first tap with no lingering hover feedback

### Requirement: Shared projection controls
The shared design system SHALL compose the trace selector, numeric and aroma selection controls, a manual All action for tracked infusions and camera controls from the themed control set. Callers SHALL supply localized labels, selection, availability and actions.

#### Scenario: Inspectable states
- **WHEN** a consumer presents an empty, traced, selected or disabled state
- **THEN** visible and accessible names and pressed or disabled states agree and a disabled action has no effect
- **AND** the same interactions remain usable without relying on colour alone

#### Scenario: Permanent examples
- **WHEN** a contributor opens the permanent tab and projection control examples in Storybook
- **THEN** the production controls demonstrate selection, keyboard focus, translated wrapping, long lists and unavailable actions using deterministic data and the shared theme on phone and desktop
- **AND** live and review page examples demonstrate their composition with the wheel, Selections and the projection scroll

### Requirement: Reusable paper dialog surface
The design system SHALL offer a flat, textured paper dialog with an optional decorative ink illustration, a labeled heading, a content region and a close action. It SHALL use shared theme and accessible modal behavior.

#### Scenario: Open and dismiss the paper dialog
- **WHEN** a caller opens a paper dialog
- **THEN** a flat sheet presents a title and content above its optional decorative illustration, with no scroll hardware
- **AND** keyboard focus starts on Close and stays inside the modal while it is open
- **WHEN** the user dismisses with Close or Escape
- **THEN** focus returns to the initiating control when it remains available

#### Scenario: Initial focus and the Close tooltip
- **WHEN** the paper dialog automatically focuses Close
- **THEN** the Close tooltip stays hidden so the heading remains readable
- **WHEN** the user moves focus to another control while the dialog opens
- **THEN** the end of the opening transition leaves focus on that control
- **WHEN** the user tabs back to Close
- **THEN** the localized tooltip appears

#### Scenario: Limited viewport
- **WHEN** a paper dialog opens on a narrow or short screen, including in Ukrainian
- **THEN** its content and actions stay reachable within the viewport and the decorative art does not obstruct them

### Requirement: Shared provider icon actions
The design system SHALL offer equally prominent provider marks on white circular faces with a visible boundary inside transparent, borderless targets of at least 44 × 44 CSS pixels. Each action SHALL have a localized accessible name, a visible keyboard focus ring and a matching tooltip on pointer hover and keyboard focus. Displaying the row SHALL require no request to a provider.

#### Scenario: Recognize and activate a provider
- **WHEN** a person encounters a provider action with pointer, keyboard, touch or assistive technology
- **THEN** its icon identifies the provider, its accessible name describes the sign-in action and the target can be activated with the current input
- **AND** hover or keyboard focus reveals the localized action name, such as “Sign in with Google”
- **AND** activating any part of the target selects that provider exactly once

#### Scenario: Identify providers in either guest entry point
- **WHEN** the guest chooser or the tasting Details footer offers sign-in
- **THEN** the visual and keyboard order is Google, Facebook and GitHub
- **AND** each face measures 40 × 40 CSS pixels and shows only its mark at rest
- **AND** the faces use Google's multicolor light icon button, the primary blue Facebook logo with white letter and the black GitHub Invertocat
- **AND** focus, hover and press leave the artwork's colors, proportions and boundary intact

#### Scenario: Use a narrow viewport or a translated interface
- **WHEN** a guest uses either entry point at 320 or 390 CSS pixels wide in English, Ukrainian or Czech
- **THEN** all three targets remain reachable without horizontal scrolling or overlap
- **AND** the localized action name is available without relying on color or pointer hover
- **AND** notices precede the actions and the provider row does not cover the tasting controls

### Requirement: Shared compact data table
The design system SHALL provide a themed semantic Table reused by the plan-benefit matrix and grants list. It SHALL support a caption, column and row headings, compact density and accessible overflow. Domain filtering, pagination and mutations SHALL remain with the caller.

#### Scenario: Consistent compact presentation
- **WHEN** administration renders plan benefits or grants
- **THEN** both use the same Table with paper surfaces, themed rules and focus states
- **AND** cells, headers and captions use 8px vertical and 16px horizontal padding through shared tokens
- **AND** the matrix offers a checkbox at each supported feature and plan intersection

#### Scenario: Narrow viewport and keyboard access
- **WHEN** content exceeds phone width or region height
- **THEN** the table scrolls within a labeled focusable region without horizontal page overflow
- **AND** sticky matrix headings retain feature and plan context
- **AND** controls retain names, visible focus and usable pointer targets

#### Scenario: Explicit edits and permanent examples
- **WHEN** the administrator changes checkboxes, filters rows and discards or saves
- **THEN** filtering preserves edits, Discard restores saved values and Save reports its result
- **AND** deterministic production stories cover empty, loading, failure, stale-save and translated layouts on phone and desktop
