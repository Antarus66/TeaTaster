# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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
