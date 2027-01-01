# Spec Delta

## MODIFIED Requirements

### Requirement: Guest home
The guest home at `/` SHALL introduce tasting with Shino as the largest of three sample wheels, numbered stages, a visible downward cue, Start tasting without an account and header sign-in. Only an established guest session SHALL see this introduction.

#### Scenario: First visit
- **WHEN** a guest opens home at 1440 × 900
- **THEN** the header, Wheel, 2D profile and 3D evolution steps, “Name what you taste.” heading, sample instructions, aroma controls, three complete drawings with captions, Start tasting, no-account hint and next-step cue fit together in the first viewport
- **AND** Citrus, Shino and Ripple pools appear from left to right. Their complete square artworks occupy 27%, 46% and 27% of their combined width, excluding gaps, within pixel rounding
- **AND** the same order and size relationship holds above 820 CSS pixels in Wheel, 2D profile and 3D evolution, including after resizing or moving between stages

#### Scenario: Returning guest
- **WHEN** a guest with an available draft opens home
- **THEN** Resume is available alongside Start and opens the unchanged draft
- **AND** sign-in opens the existing provider chooser without starting a tasting

#### Scenario: Narrow guest home
- **WHEN** the guest visits at 320 × 568, 390 × 844 or 768 × 1024 in English, Ukrainian or Czech
- **THEN** at widths up to and including 820 CSS pixels Shino is centered across the first row, with Citrus below on the left and Ripple pools below on the right, each about 42% of Shino’s artwork width
- **AND** all three stages preserve the arrangement, square artwork bounds and visible captions
- **AND** the localized steps, actions, sample controls and scroll direction stay clear without hover, overlapping targets or horizontal scrolling
- **AND** a short viewport allows vertical access to all content, including the legal footer

#### Scenario: Resolve a session
- **WHEN** the session is pending or unavailable
- **THEN** existing loading or recovery stays visible without a guest preview
- **WHEN** an authenticated member opens home
- **THEN** the member sees their history and existing actions without the guest introduction

### Requirement: Shared guest sample
The three designs SHALL depict the same fixed eight-infusion Yunnan Dian Hong example. Guests SHALL be able to change Dark honey, Malt and Cocoa together across all three designs without choosing a wheel or accessing private data.

#### Scenario: Try removing and restoring notes
- **WHEN** a guest first opens the sample
- **THEN** all three notes are selected, with accessible pressed states, text and corresponding aroma colors
- **WHEN** a guest toggles a note by keyboard, touch or pointer
- **THEN** the control visibly changes beyond color and all three views remove or restore that note wherever it originally occurred, preserving the other points and infusion order
- **AND** turning all three off leaves the other sample data intact and each control available

#### Scenario: Revisit the example
- **WHEN** a guest changes stage, language, viewport or scroll direction
- **THEN** the same sample choices remain in effect with localized labels
- **WHEN** the guest loads the page afresh
- **THEN** the original sample returns regardless of personal tasting history, default edition or premium access

#### Scenario: Illustration unavailable
- **WHEN** a drawing cannot load
- **THEN** accessible localized feedback takes its place without substituting Tea Room or blocking navigation, Start, Resume or sign-in

### Requirement: Guest scroll sequence
Ordinary vertical scrolling SHALL move the three drawings together from wheel to overhead 2D profile to 3D evolution. Further scrolling SHALL reveal the footer without changing camera angles. Guests SHALL also have keyboard and touch access to each stage.

#### Scenario: Discover and follow the sequence
- **WHEN** a visitor scrolls down from the wheels
- **THEN** the drawings stay aligned, transition through the same forms as the wheel chooser and settle into their distinctive 3D forms with the earliest infusion at the bottom and all eight infusions represented
- **AND** the current numbered step, heading, explanation and directional cue track the view, with a return cue in 3D

#### Scenario: Rotate one sample
- **WHEN** a guest drags one fully lifted model or focuses it and uses the arrow keys
- **THEN** only that model rotates, with the same sensitivity and tilt limits as tasting and review
- **AND** release holds the angle, hover leaves it unchanged and Home restores that model’s initial viewpoint
- **AND** scrolling upward retraces the profile and wheel stages

#### Scenario: Navigate directly
- **WHEN** a guest activates a numbered step or the directional cue
- **THEN** the page reaches the requested stage or next stop, with a visible focus indication and an accessible current step
- **AND** the last cue returns to the wheels with the sample choices preserved and native scrolling can continue to the footer

#### Scenario: Reduce motion
- **WHEN** a guest requests reduced motion before or during exploration
- **THEN** scrolling and direct navigation show discrete wheel, 2D and 3D poses without tweening, smooth jumps or automatic rotation
- **AND** the 3D cue offers a direct return to the wheels
