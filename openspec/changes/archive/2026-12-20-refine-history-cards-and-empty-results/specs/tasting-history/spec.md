# Spec Delta

## MODIFIED Requirements

### Requirement: History first on member home
The member home SHALL place a compact Tasting history heading, conditional Resume and primary Start a degustation action (Start on phones) above one filter bar and the most recent records. The timeline SHALL retain newest-first ordering, owner isolation and pagination.

#### Scenario: Scan recent records
- **WHEN** a member with results opens home at 1440 × 900 or 390 × 844
- **THEN** the first linked tea and date are visible without scrolling past a welcome banner or expanded form
- **AND** Resume appears only for an available draft and Start retains the existing replacement prompt

#### Scenario: Desktop history frame
- **WHEN** a member views three short records, an available draft and two applied filters at 1440 × 900
- **THEN** an 880 px centered column starts 28 px below the header, with the title on the left and Resume followed by Start on the right
- **AND** the ruled filter bar has 16 px above and below it and the three cards fit in view with 10 px gaps

#### Scenario: Narrow history and long labels
- **WHEN** the viewport narrows below the desktop column width with long tea names, producers and Ukrainian actions
- **THEN** the column fits the page with side margins, heading actions wrap as needed and card text can wrap or stack without covering the date or rating
- **AND** the applied filters, current page and records survive rotation

#### Scenario: Empty history
- **WHEN** an owner has no active records
- **THEN** the page shows an empty state and keeps Start and any available Resume accessible
- **AND** a failed timeline request is reported separately from an empty result

#### Scenario: Phone history frame
- **WHEN** a member without a draft opens history at 390 × 844
- **THEN** the 24 px page heading and compact Start action share a row within 16 px insets
- **AND** the collapsed bar uses 12 px vertical margins followed by cards with 12 px vertical and 14 px horizontal padding and 10 px gaps
- **AND** the 17 px linked name sits opposite the 12 px local date with optional metadata, rating and wrapping read-only chips below

## ADDED Requirements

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
