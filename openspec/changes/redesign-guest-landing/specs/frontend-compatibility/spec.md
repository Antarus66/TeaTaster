# Spec Delta

## MODIFIED Requirements

### Requirement: Guest home
The guest home at `/` SHALL introduce tasting with three equally prominent sample wheels, numbered stages, a visible downward cue, Start tasting without an account and header sign-in. Only an established guest session SHALL see this introduction.

#### Scenario: First visit
- **WHEN** a guest opens home at 1440 × 900
- **THEN** the header, Wheel, 2D profile and 3D evolution steps, “Name what you taste.” heading, sample instructions, aroma controls, three complete drawings with captions, Start tasting, no-account hint and next-step cue fit together in the first viewport
- **AND** Ripple pools, Citrus and Cloudy Mountains appear left to right at the same diameter regardless of the live default, with no Tea Room drawing, wheel picker or upgrade action

#### Scenario: Returning guest
- **WHEN** a guest with an available draft opens home
- **THEN** Resume is available alongside Start and opens the unchanged draft
- **AND** sign-in opens the existing provider chooser without starting a tasting

#### Scenario: Narrow guest home
- **WHEN** the guest visits at 320 × 568, 390 × 844 or 768 × 1024 in English, Ukrainian or Czech
- **THEN** Ripple pools and Citrus share the first row and Cloudy Mountains is centered below at the same size
- **AND** the localized steps, actions, sample controls and scroll direction stay clear without hover, overlapping targets or horizontal scrolling
- **AND** a short viewport allows vertical access to all content, including the legal footer

#### Scenario: Resolve a session
- **WHEN** the session is pending or unavailable
- **THEN** existing loading or recovery stays visible without a guest preview
- **WHEN** an authenticated member opens home
- **THEN** the member sees their history and existing actions without the guest introduction

## ADDED Requirements

### Requirement: Shared guest sample
The three designs SHALL depict the same six-infusion example from Choose a wheel. Guests SHALL be able to toggle aromas directly on any of the three flat wheels and see the resulting selection across all three designs. Jasmine, Pear and Light honey SHALL remain available as shortcuts in every pose. Sample edits SHALL stay on the guest page and remain independent of tasting drafts.

#### Scenario: Try removing and restoring notes
- **WHEN** a guest first opens the sample
- **THEN** the aromas from the original infusions are selected across the wheels, with accessible pressed states
- **WHEN** a guest toggles a note by keyboard, touch or pointer
- **THEN** all three designs remove or restore that note wherever it originally occurred, preserving the other points and infusion order
- **AND** turning all three shortcuts off leaves the other sample aromas selected
- **WHEN** a guest selects an aroma absent from the original sample
- **THEN** it appears in the first infusion across all three designs

#### Scenario: Revisit the example
- **WHEN** a guest changes stage, language, viewport or scroll direction
- **THEN** the same sample choices remain in effect with localized labels
- **WHEN** the guest loads the page afresh
- **THEN** the original sample returns regardless of personal tasting history, default edition or premium access

#### Scenario: Illustration unavailable
- **WHEN** a drawing cannot load
- **THEN** accessible localized feedback takes its place without substituting Tea Room or blocking navigation, Start, Resume or sign-in

### Requirement: Guest scroll sequence
Ordinary vertical scrolling SHALL move the three drawings together from wheel to overhead 2D profile to 3D evolution, then slowly rotate each 3D scene in proportion to further scroll distance. Guests SHALL also have keyboard and touch access to each stage.

#### Scenario: Discover and follow the sequence
- **WHEN** a visitor scrolls down from the wheels
- **THEN** the drawings stay aligned, transition through the same forms as the wheel chooser and settle on six layers with the earliest infusion at the bottom
- **AND** the current numbered step, heading, explanation and directional cue track the view, including a prompt to continue scrolling to rotate in 3D

#### Scenario: Pause and reverse the turn
- **WHEN** the visitor advances from the initial 3D pose to halfway and then to the end of the rotation
- **THEN** all three viewpoints turn by 37.5° and then 75° from their respective starting angles while retaining tilt and scale
- **AND** stopping holds the viewpoint, scrolling back retraces each angle and further upward scrolling restores the profile and wheels

#### Scenario: Navigate directly
- **WHEN** a guest activates a numbered step or the directional cue
- **THEN** the page reaches the requested stage or next stop, with a visible focus indication and an accessible current step
- **AND** the last cue returns to the wheels with the sample choices preserved and native scrolling can continue to the footer

#### Scenario: Reduce motion
- **WHEN** a guest requests reduced motion before or during exploration
- **THEN** scrolling and direct navigation show discrete wheel, 2D and 3D poses without tweening, smooth jumps, rotation or extra rotation travel
- **AND** the 3D cue offers a direct return to the wheels
