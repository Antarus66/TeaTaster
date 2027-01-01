# tasting-history Specification

## Purpose

Chronological browsing, filters, repeat tasting and trash.

## Requirements

### Requirement: Personal timeline
The signed-in home page SHALL list the owner's active tastings by descending start time, with detail and metadata editing. Filters SHALL support tea name, type, producer, start date range, selected aroma and rating.

#### Scenario: Combined filters
- **WHEN** an owner chooses a date range, tea name and a retired aroma
- **THEN** only matching sessions appear in chronological order, including occurrences in older wheel versions

#### Scenario: No matches
- **WHEN** a filter combination matches nothing
- **THEN** the user can clear filters and recover their timeline

#### Scenario: Metadata correction
- **WHEN** the owner changes the rating from 3 to 5
- **THEN** the updated detail and rating filters reflect the correction

### Requirement: Taste again
Taste again SHALL start an empty draft with the same active tea preselected, a new start time and the latest wheel, respecting the existing draft prompt.

#### Scenario: Fresh session
- **WHEN** an owner chooses Taste again after publication of a new wheel
- **THEN** only the tea carries over and the original session remains intact

#### Scenario: Archived tea
- **WHEN** the referenced tea is archived
- **THEN** the original result remains readable and the action to reuse the archived tea is unavailable

### Requirement: Recoverable deletion
Owners SHALL reach deleted tastings through a raised circular bottom-right bin named View deleted tastings on history. Owners SHALL be able to move sessions to private trash, restore them and permanently empty their own trash after confirmation. The service SHALL also expire entries after 30 days in trash.

#### Scenario: Access from history
- **WHEN** a member opens the history bin or follows an existing /trash bookmark
- **THEN** a right drawer on history lists only that member’s deleted tastings with an icon-only Restore action on each row and confirmed emptying available for nonempty trash
- **AND** opening the drawer works even with no matching active results
- **WHEN** a restore or purge fails
- **THEN** the failure is reported without falsely removing recoverable items

#### Scenario: Undo deletion
- **WHEN** an owner trashes a session then restores it
- **THEN** the session disappears from active results and returns to matching history results with its original timestamp, observations and wheel

#### Scenario: Cancel emptying
- **WHEN** an owner dismisses the confirmation
- **THEN** the cancelled action deletes nothing and sessions remain recoverable until their independent expiry

#### Scenario: Confirm emptying
- **WHEN** an owner confirms emptying trash
- **THEN** the confirmed trashed sessions and dependent observations are permanently removed while active sessions, teas, wheels and other users' data survive

#### Scenario: Restore races expiry
- **WHEN** an owner restores an entry while scheduled expiration is running
- **THEN** a restore that commits first preserves the session and leaves it private
- **AND** an expiry that commits first produces the usual unavailable result on restore
- **AND** moving a restored tasting to trash starts a new period

### Requirement: History first on member home
The member home SHALL place a compact Tasting history heading, conditional Resume and primary Start a degustation action (Start on phones) above one filter bar, an open calendar and the most recent records. The timeline SHALL retain newest-first ordering, owner isolation and pagination.

#### Scenario: Scan recent records
- **WHEN** a member with results opens home at 1440 × 900 or 390 × 844
- **THEN** the first linked tea and date are visible without scrolling past a welcome banner or expanded form
- **AND** Resume appears only for an available draft and Start retains the existing replacement prompt

#### Scenario: Desktop history frame
- **WHEN** a member views three short records, an available draft and two applied filters at 1440 × 900
- **THEN** a centered 1244 px frame starts 28 px below the header, with the title on the left and Resume followed by Start on the right
- **AND** the ruled filter bar spans both columns with 16 px above and below it
- **AND** the 880 px left column shows two complete 432 px square cards with a 16 px gap and the third starts on the next row
- **AND** the 340 px calendar sits 24 px to the right, aligned with the top of the results

#### Scenario: Narrow history and long labels
- **WHEN** the viewport narrows below the desktop column width with long tea names, producers and Ukrainian actions
- **THEN** the column fits the page with side margins, heading actions wrap as needed and card text can wrap or stack without covering the date or rating
- **AND** the applied filters, current page, calendar month, selected day and records survive rotation

#### Scenario: Empty history
- **WHEN** an owner has no active records
- **THEN** the page shows an empty state and keeps Start and any available Resume accessible
- **AND** a failed timeline request is reported separately from an empty result
- **AND** the calendar stays open with no marked dates after a successful empty month read

#### Scenario: Phone history frame
- **WHEN** a member without a draft opens history at 390 × 844
- **THEN** the 24 px page heading and compact Start action share a row within 16 px insets
- **AND** the collapsed bar uses 12 px vertical margins followed by the open calendar and then cards with 12 px vertical and 14 px horizontal padding and 16 px gaps
- **AND** the 12 px local date and optional rating precede the 19 px linked name, tea metadata, wrapping read-only chips and square profile

#### Scenario: Scroll a long history
- **WHEN** the member scrolls the results at a width of at least 960 px
- **THEN** the calendar stays beside them with a 16 px top offset within the history scroll area
- **WHEN** the viewport is narrower than 960 px
- **THEN** the same calendar scrolls with the page above the results and all seven weekday columns fit even at 320 px

### Requirement: Single-line filter bar
The timeline SHALL provide an icon-only funnel named Filters to edit all seven criteria together. Applying valid values SHALL close the editor and display each active criterion and value as one removable button covering the full label and trailing cross. Only the active labels SHALL scroll horizontally. Filters and, when applicable, Clear all SHALL stay reachable.

#### Scenario: Initial state and criteria
- **WHEN** the timeline is unfiltered
- **THEN** only the funnel appears in the bar with no exposed fields or clearing action
- **WHEN** the user opens Filters
- **THEN** tea name, producer, type, selected aroma, From, Through and rating appear together with their existing text, choice or date inputs prefilled from the applied query

#### Scenario: Combine and revise
- **WHEN** an owner applies Type Oolong and From 1 Nov 2026
- **THEN** both labeled values appear and page one shows records matching both
- **AND** each applied label includes a decorative trailing × and has a localized title and accessible name identifying the criterion and value, such as “Remove Type · Oolong”
- **AND** the labels stay between Filters on the left and Clear all on the right
- **AND** replacing a criterion updates only its value, cancelling preserves the applied query and removing one label retains the other criteria
- **AND** name and producer remain case-insensitive substring matches, type and aroma use IDs, rating matches exactly and both local calendar bounds are inclusive

#### Scenario: Overflow and no matches
- **WHEN** a phone user applies enough criteria to overflow the row and no records match
- **THEN** the bar remains one line and every label and removal action can be reached by touch and keyboard
- **AND** the no-results message leaves the applied filters available for correction
- **AND** at 320 px wide the two end actions stay visible while the labels scroll, and the combined editor fits the available width with its controls reachable
- **WHEN** the owner clears all or removes the final criterion
- **THEN** the unfiltered first page returns and Clear all disappears

#### Scenario: Paging and translation
- **WHEN** more than 20 results match and the owner changes pages and language
- **THEN** the same criteria remain applied, historical choices including retired ones remain selectable, and translated labels represent the same IDs
- **AND** any subsequent change to applied criteria returns to page one

#### Scenario: Remove an applied criterion
- **WHEN** Type Oolong and Aroma Lemon are applied and the user activates the Type label, its padding or its cross
- **THEN** only Type is cleared and the first page loads once with Aroma Lemon still applied
- **WHEN** the user switches languages
- **THEN** the remaining button's visible label, removal title and accessible name use the displayed criterion and value in the active language

### Requirement: Tasting cards
Each card SHALL show the local date opposite an optional accessible star rating, followed by an underlined tea name, type and optional producer. All distinct saved choices SHALL flow as read-only chips to the left of the square profile anchored at the top right of the body, then use the full width beneath it on every screen. A ruled footer SHALL name the saved wheel and, for tracked tastings, show the count of recorded infusions.

#### Scenario: History chip layout
- **WHEN** a user views short English chip labels at 1440 × 900
- **THEN** the chips are 22 px high with 6 px gaps and their labels are visible
- **AND** changing the available width reflows the same choices without losing labels, identities or colors

#### Scenario: Date and detail
- **WHEN** a session crosses a calendar boundary between UTC and the viewer's time zone
- **THEN** the card shows only the localized calendar date consistent with the date filter, without a clock time
- **AND** following the name opens its original detail with date and time and all recorded occurrences intact

#### Scenario: Complete flavor list
- **WHEN** a tasting includes Lemon in two infusions, taste and texture descriptors, character descriptors and two distinct choices with the same translated name
- **THEN** the card shows Lemon once, includes all three rings and keeps the two distinct IDs separate
- **AND** even on a phone all labels wrap without truncation, removal controls, a hidden remainder or horizontal scrolling
- **AND** clicking a chip follows the card link without filtering or changing any draft or record

#### Scenario: Optional data and correction
- **WHEN** a tea lacks a producer or a tasting is unrated
- **THEN** the corresponding value and unused separators are omitted
- **WHEN** the owner updates the tea or corrects the rating
- **THEN** the card reflects the correction while saved flavor identities remain unchanged

#### Scenario: Scan an album
- **WHEN** three short records fill an 880 px results area
- **THEN** two 432 px square cards appear in the first row with a 16 px gap and the third starts the second row on the left
- **AND** reading and tab order follow the timeline across each row and then down the page
- **AND** the first card’s square profile is approximately 225 px wide

#### Scenario: Phones and long records
- **WHEN** a member views a short record at 390 × 844
- **THEN** the single column has a 358 px square card with an approximately 174 px square profile on the right
- **WHEN** a narrow column, a long tea name or thirteen localized chips need more room
- **THEN** the card grows vertically and chips can continue below the square without covering it
- **AND** the profile stays square and the footer remains after both the profile and all chips without clipping or horizontal page scroll at 320 px

### Requirement: Versioned choices in timeline results
The private timeline SHALL supply each result's distinct selected leaf IDs, labels in every configured language and resolved chip colors from that result's saved wheel. The page SHALL be renderable without fetching individual details or complete wheels.

#### Scenario: Change language after retirement
- **WHEN** a taster switches between English, Ukrainian and Czech with a retired leaf selected in the history filter
- **THEN** the selected ID stays fixed and both the option and saved card use their respective historical names in the selected language
- **AND** opening either the owner result or its public link preserves the saved names and intensities

#### Scenario: Catalog drift
- **WHEN** two records use the same ID before and after a rename, move or color change
- **THEN** each card displays the label and exact live chip background from its own version, even after retirement
- **AND** color resolution uses the leaf's own color, then its nearest colored ancestor through the root, then white

#### Scenario: Per-record isolation
- **WHEN** the owner filters by one historical choice
- **THEN** each matching result still includes every choice of that tasting, independently of the timeline's list of available filter options
- **AND** no picks from other records, trash or other owners are added to that result

#### Scenario: Mixed versions in the same list
- **WHEN** an owner has “Citron” and the later “Citronová kůra” under one ID on different saved versions
- **THEN** the Czech timeline supplies the original choice of each card with its matching `cs` field, all existing labels and its own resolved color
- **AND** the filter offers that ID once under the label on the newest wheel version containing that pick among the owner's active tastings
- **AND** the filter still finds both records after the leaf is retired and omits labels sourced only from other owners or trash

#### Scenario: Switch during filtering
- **WHEN** the owner changes to Czech while on a later page with an applied aroma criterion and a different tentative choice
- **THEN** labels, dates, removable filter names and options update while both IDs, local dates, page, order and visible result membership remain unchanged
- **AND** rendering these labels needs no extra wheel or detail request per tasting

### Requirement: Owner review actions
Private review SHALL keep Taste again for an active tea, Edit metadata, Privacy and Move to trash as accessible owner actions independent of the selected infusion. Only explicit Edit metadata SHALL open a correction dialog. Browsing the saved workspace SHALL leave both the tasting and local drafts unchanged.

#### Scenario: Actions in the saved workspace
- **WHEN** an owner opens an active tea’s result in three columns
- **THEN** the Details footer presents Edit metadata and Privacy as text actions beside a trash icon with the localized accessible name and tooltip Move to trash
- **AND** a single full-width primary Taste again action occupies the space below them where live tasting offers Save
- **WHEN** the owner uses the 390 × 844 or 320 × 568 phone layout
- **THEN** Taste again remains reachable as a separate full-width action at least 44 px high below the active pane in either view
- **AND** the secondary actions remain inside Details, with separate touch targets and visible keyboard focus
- **WHEN** the owner switches panes on a tablet or in short landscape
- **THEN** all applicable owner actions are reachable in Details without covering the wheel

#### Scenario: Correct a filtered result
- **WHEN** an owner filters to infusion 3 and edits their rating, notes and brewing values
- **THEN** the labeled dialog receives focus and exposes every recorded brewing group, including those outside the filter
- **AND** the original tea, tracking mode, timestamp, wheel, picks and assignments cannot be edited there
- **AND** applying changes updates the review while retaining the filter, original timestamp, wheel, picks and assignments
- **AND** the dialog closes on success and focus returns to Edit metadata when visible
- **AND** returning to history shows the corrected rating

#### Scenario: Cancel or fail
- **WHEN** a correction fails
- **THEN** the dialog retains the entered values and shows an accessible error, with retry and cancellation reachable
- **WHEN** the owner cancels or dismisses the idle dialog with Escape
- **THEN** the dialog closes, the saved values remain displayed and the same infusion remains selected
- **AND** focus returns to the opener or the visible pane switch if the opener is hidden after rotation

#### Scenario: Retain owner safeguards
- **WHEN** the tea is archived
- **THEN** Taste again is absent with no empty primary action area, while sharing, editing and moving to trash remain reachable
- **WHEN** Taste again is invoked on an active tea while another draft exists
- **THEN** the usual draft replacement choice appears before any replacement
- **AND** selecting a review row alone never starts a draft, issues a link, edits data or moves a tasting to trash

#### Scenario: Existing Share and trash actions
- **WHEN** the owner opens Privacy
- **THEN** the drawer shows sharing above local draft controls and explains public fields without creating a link or changing any setting
- **WHEN** the owner activates Move to trash
- **THEN** success returns the owner to history with the result in private trash
- **AND** a failed request keeps the review, selection and actions available with an accessible error

### Requirement: Staged history filter editing
The history editor SHALL keep tentative values separate from the applied filters, results and page until the owner applies changes. Clear within the editor SHALL reset the tentative values. Clear all on the bar SHALL immediately remove all applied filters.

#### Scenario: Wide editor
- **WHEN** an owner opens Filters at 1440 × 900
- **THEN** a bordered inline panel below the bar pushes records down and shows Tea name, Producer, Type and Aroma on the first row and From, Through and Rating on the second
- **AND** Apply and Clear appear below the fields
- **WHEN** the owner changes several fields and applies
- **THEN** trimmed nonempty values replace the applied query together, blank criteria drop out and the first page loads once for the resulting filter set

#### Scenario: Dismiss or reset
- **WHEN** an owner changes fields or chooses Clear and then dismisses with Escape or the Filters toggle
- **THEN** the applied filters, page and results remain unchanged and focus returns to Filters
- **WHEN** the owner reopens the editor, clears and applies
- **THEN** the editor closes and the unfiltered first page appears

#### Scenario: Phone sheet and reflow
- **WHEN** a user opens Filters at 390 × 844
- **THEN** a bottom sheet dims the page, moves focus inside and provides a heading, Close, full-width name and producer fields, paired Type and Rating, paired dates, full-width Aroma, Apply and Clear
- **AND** the sheet scrolls as needed with the keyboard open, keeps focus inside and supports dismissal by Close, backdrop or Escape without applying
- **WHEN** a user rotates across the inline layout boundary with pending edits
- **THEN** the same values remain editable and no duplicate editor, stale backdrop or premature search remains

#### Scenario: Invalid bounds
- **WHEN** the owner applies a From date later than Through
- **THEN** an associated localized error keeps the editor open with the previous results unchanged

### Requirement: No matching tastings
An empty successful filtered search SHALL keep the applied bar, explain how to recover and present Clear all as the primary recovery action alongside Start a degustation.

#### Scenario: Recover without losing the draft
- **WHEN** a filter combination yields zero results
- **THEN** the user sees the centered heading “No tastings match these filters” and guidance to remove one filter or clear all, localized for their language
- **AND** clearing the filters from the message restores the unfiltered first page without changing a draft
- **AND** Start uses the same replacement prompt as the heading action when a draft exists

#### Scenario: Distinguish loading and failure
- **WHEN** a filtered request is pending or fails
- **THEN** a loading or failure indication is separate from the successful zero-result state
- **AND** an unfiltered empty history offers Start without a filter recovery prompt

### Requirement: Card and detail continuity
History SHALL carry the same choice identities and saved colors into detail while presenting different levels of aggregation and timestamp precision.

#### Scenario: Same tea across three infusions
- **WHEN** Lemon occurs in infusions 1 and 3 of a tasting with choices in all three rings
- **THEN** its history card displays Lemon once with every distinct choice and the localized date only
- **AND** following the tea link reveals a localized timestamp through seconds and Lemon in both original groups, each with the card's saved background color

### Requirement: Bounded trash review and confirmed purge
Private trash SHALL list deleted tastings in descending deletion time and descending ID order. Emptying SHALL bind the complete owner-confirmed list to the current entry_version for each ID. Each `POST /api/v2/trash/purges/` SHALL accept 1 to 100 positive integer IDs and their entry_versions, deleting only matching entries still trashed by that owner at execution.

#### Scenario: Invalid batch
- **WHEN** the submitted array is empty, contains invalid IDs or exceeds 100 entries before deduplication
- **THEN** the service responds with 400 before deleting anything

#### Scenario: Large confirmation
- **WHEN** the owner confirms emptying 201 items
- **THEN** the client submits the original ID and version pairs in batches of 100, 100 and 1 under one confirmation
- **AND** each successful batch returns 204 while restored, newly added, already absent and other owners' records remain unaffected

#### Scenario: Interrupted purge
- **WHEN** a batch fails or its outcome is unknown
- **THEN** the client stops further submissions, reports the failure and refreshes the bin before another confirmation
- **AND** retrying a read never issues a deletion and no unconfirmed IDs enter a retry

#### Scenario: Incomplete bin
- **WHEN** any page of the bin fails to load
- **THEN** the owner cannot confirm emptying a partial list and can retry the read

#### Scenario: An entry is restored and trashed again
- **WHEN** a submission contains the earlier version of a currently trashed owner record
- **THEN** the service rejects that entire batch with 409 and preserves the new entry
- **AND** completed earlier batches stay complete and the client reloads before a new confirmation

#### Scenario: Missing evidence or account change
- **WHEN** the server receives IDs without exactly one valid version per distinct ID
- **THEN** it returns 400 and deletes nothing
- **WHEN** the owner changes during traversal or deletion
- **THEN** the browser discards the old results and sends no further batches for that confirmation

### Requirement: Square masonry in tasting history

The album SHALL place results in newest-first timeline order. Above 758 px of available results width, it SHALL use two equal columns separated by 16 px. Each card SHALL start at the next free position in the shorter column with 16 px between successive cards in that column. Ties SHALL favor the left. Cards SHALL be at least as tall as they are wide and grow to fit their contents. Reading and keyboard order SHALL follow the original timeline even when successive cards occupy the same column.

#### Scenario: Unequal neighbors
- **WHEN** an 880 px album starts with a 599 px tall card on the left and a 432 px square card on the right
- **THEN** the third card starts on the right 448 px below the album top
- **AND** the fourth starts on the left at 615 px, with the first card’s complete chips and footer visible

#### Scenario: Equal neighbors and repeated placement
- **WHEN** the two columns are level
- **THEN** the next card goes on the left and the following card goes on the right
- **WHEN** one column still has the lower occupied height after a card is added to it
- **THEN** the next card also goes in that column
- **AND** each tasting has one tab stop in chronological display order and opens its own saved tasting from anywhere on the card

#### Scenario: Resize or content change
- **WHEN** the album width, language, font metrics or visible results change
- **THEN** placement reflects the current card heights and visible results without overlap, truncation or duplicate cards
- **AND** the square profile stays at the upper right with chips flowing beside and below it
- **AND** pagination and subsequent content follow the taller column
- **AND** resizing alone preserves focus on the same tasting and does not reload its profile

#### Scenario: Single column and recovery
- **WHEN** the results area is 758 px wide or narrower
- **THEN** cards occupy one centered column at most 490 px wide in timeline order with 16 px gaps
- **AND** at 390 px viewport width short cards remain 358 px square and longer cards grow without horizontal scrolling
- **WHEN** results become empty or unavailable and later recover
- **THEN** the existing empty or error state has no leftover card space and the restored album starts at the top

### Requirement: Browse tasting months
Member history SHALL open a single Monday-first calendar on the viewer’s current local month. The member SHALL be able to browse earlier months and return to the current month without opening a picker or changing the applied history criteria.

#### Scenario: First visit and navigation
- **WHEN** the member opens history in January
- **THEN** the calendar shows January of the current local year, leaves adjacent-month cells blank, distinguishes today and disables forward navigation
- **WHEN** the member goes back one month
- **THEN** December of the previous year appears with forward navigation and a This month action
- **AND** returning to January hides This month and prevents navigating beyond January

#### Scenario: Browse while reading history
- **WHEN** the member changes months with no day selected while reading page two
- **THEN** the list remains on page two with the same records, sort and criteria
- **AND** an empty month shows zero tastings and zero tasting days with navigation still available

#### Scenario: Change language
- **WHEN** the member switches between English, Ukrainian and Czech
- **THEN** the month, weekdays, navigation names, counts, previews, selection and status messages use the active language
- **AND** the viewed month, selected date, applied filters and list page stay the same

### Requirement: Complete private monthly activity
The calendar SHALL mark each local start date with active tastings matching the owner’s applied history filters across all pages. It SHALL show the full tasting total and distinct tasting-day count for the displayed month, independently of any temporary day selection.

#### Scenario: More results than one page
- **WHEN** 41 matching tastings fall on nine dates in the month and only 20 records fit on the current list page
- **THEN** all nine dates are marked and the summary reports 41 tastings on nine days
- **AND** each marked date has a tinted surface, one to three dots and an accessible full count even for four or more tastings
- **AND** today retains a distinct outline whether empty, marked or selected

#### Scenario: Local midnight and inclusive filters
- **WHEN** tastings fall near midnight, a month boundary or a daylight saving transition
- **THEN** each tasting appears once on the same local date as its card, including matching dates at both applied bounds
- **AND** dates outside the applied range remain unmarked

#### Scenario: Activity changes
- **WHEN** the member returns to history after saving a tasting, moving it to trash or restoring it
- **THEN** both views reflect the current matching active records
- **AND** trashed records and other owners’ tastings never contribute to dates, counts or previews

#### Scenario: Incomplete or stale activity
- **WHEN** the month is loading or a later page of that month fails
- **THEN** the panel distinguishes loading and a retryable failure from a completed empty month and never presents partial totals as complete
- **AND** the member can continue using the history list and month controls
- **WHEN** a superseded response arrives after navigation, a filter change, sign-out or an owner switch
- **THEN** it cannot populate the current calendar or expose a previous owner’s activity

### Requirement: Preview a tasting day
The calendar SHALL provide the same compact, read-only tasting preview on hover and keyboard focus without changing history. Dates without matching tastings SHALL have no preview or selection action.

#### Scenario: Inspect several sessions
- **WHEN** a member hovers over or focuses a marked date
- **THEN** a tooltip shows the localized date and matching sessions newest first with local times and tea names, including repeated tastings of the same tea
- **AND** the preview stays within the viewport, with a remaining count if a long list exceeds the available space
- **AND** Escape, moving focus away or leaving the trigger and preview dismisses it without changing selection, filters or page

#### Scenario: Navigate without a pointer
- **WHEN** a keyboard user enters the calendar
- **THEN** navigation controls have localized names, focus is visible and arrow keys allow the member to reach marked dates
- **AND** the member can distinguish today, activity count and selection without relying on color and can leave the calendar by keyboard

### Requirement: Read history for a selected day
Activating a marked day SHALL narrow the results to matching tastings on that local date, with a distinct selected state, removable Day chip and count above the cards. The day SHALL remain separate from the seven applied filters and their draft values.

#### Scenario: Choose or replace a day
- **WHEN** a member clicks, taps or presses Enter or Space on a marked day
- **THEN** page one of that day’s results appears newest first with access to every matching session through normal pagination
- **AND** on a short phone the first matching card comes into view without requiring hover
- **AND** the month keeps its other marks and totals and the original From and Through values remain intact
- **WHEN** the member selects another marked day
- **THEN** it replaces the previous selection and shows its first page

#### Scenario: Leave a day
- **WHEN** the member activates the selected date again, removes the Day chip or changes month
- **THEN** the temporary selection clears and page one under the original applied filters returns

#### Scenario: Edit history criteria
- **WHEN** the member edits and cancels the filter form
- **THEN** the applied query, day, month, page and activity remain unchanged
- **WHEN** the member applies criteria, removes a criterion or clears all filters
- **THEN** the day selection clears, the list returns to page one and activity reflects the resulting criteria
- **AND** a newly applied or changed Through date before today reveals its month

### Requirement: Saved profile on each history card
Each active record SHALL show its own saved wheel with the overhead Taste profile for all recorded observations. The wheel, highlighting and plotted positions MUST agree with the corresponding owner review at the same selection. The chips MUST remain distinct by saved ID regardless of the number of occurrences.

#### Scenario: Same tea on different publications
- **WHEN** two ceremonies used the same tea on different wheel publications and the catalog later changes, retires an aroma or withdraws a premium choice
- **THEN** each shows its own saved name, design, artwork version, composition, ordered sectors, historical labels and colors, including unpicked sectors
- **AND** the current wheel, live style preferences, gallery samples and later access decisions cannot replace either drawing or confer new access
- **AND** a supported legacy record without a stored style uses its original tree and the same Tea Room presentation as review

#### Scenario: A single chip and two measurements
- **WHEN** Lemon was recorded at strength 2 in infusion 1 and strength 5 in infusion 3 with no infusion 2
- **THEN** one Lemon chip accompanies two observations at the original Lemon angle at 40% and 100% of that wheel’s maximum radius
- **AND** the footer reports two infusions, with no averaging, invented intermediate group or renumbering
- **AND** filtering by Lemon retains every other recorded observation on that card

#### Scenario: Coincident points and empty groups
- **WHEN** a selected outer aroma has no strength in one group and an explicit 4 in another
- **THEN** both observations remain present at the level 4 radius and the saved tasting distinguishes unset from recorded 4
- **WHEN** the current selection contains only inner taste or character choices or no drawable aromas
- **THEN** the original wheel remains visible with localized empty feedback and no invented points
- **AND** saved chips and other recorded groups remain available

#### Scenario: Untracked tasting
- **WHEN** a ceremony has a single unnumbered set
- **THEN** its profile uses the saved session picks and strengths, the footer retains the wheel name and no numbered count, zero, first infusion or infusion selector appears

#### Scenario: Language or size changes
- **WHEN** the member changes between English, Ukrainian and Czech or rotates the device
- **THEN** the card uses the corresponding historical labels, localized dates and counts
- **AND** the applied filters, page, order, record identity and underlying positions stay unchanged

### Requirement: Open a saved tasting from the entire card
Each history card SHALL provide one native link to the corresponding private tasting. The profile SHALL be a passive drawing. History MUST NOT open a preview dialog or expose its own infusion controls.

#### Scenario: One destination
- **WHEN** a member taps or clicks the title, metadata, chips, square, padding or footer
- **THEN** the browser opens that card’s saved tasting with the original measurements
- **AND** the card introduces no other action, mutation or popup

#### Scenario: Keyboard navigation
- **WHEN** the member tabs through the album
- **THEN** each card is a single focus stop named by its tea, with a visible focus outline around the whole card
- **AND** Enter activates the same saved tasting link

#### Scenario: Many aromas at any width
- **WHEN** the aromas need more lines than fit beside the square
- **THEN** the remaining chips continue underneath the square across the full body width in their saved display order
- **AND** the footer follows the taller of the drawing and the complete list without overlap

#### Scenario: Unavailable drawing
- **WHEN** a saved drawing is unavailable or fails to render
- **THEN** the card retains its link, labels and chips with localized feedback in the square and no replacement wheel or extra control
- **AND** a failed page read still offers a page retry

#### Scenario: A different owner or page
- **WHEN** the member signs out, switches accounts or changes pages
- **THEN** stale work cannot place the previous drawing on another record or expose it to another owner
