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

## ADDED Requirements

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
