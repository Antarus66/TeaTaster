# Spec Delta

## MODIFIED Requirements

### Requirement: Cloudy Mountains choice and previews
Cloudy Mountains SHALL appear as a free choice with its own name, recognizable miniature of the single painted landscape and botanical rim and accessible selection state wherever the current catalog permits that choice. Its previews MUST respect the existing fixed sample, motion and access rules.

#### Scenario: Four local free choices
- **WHEN** a guest or member opens Wheel with all four local free choices enabled
- **THEN** each is reachable once without clipping, horizontal overflow, payment or a premium badge
- **AND** keyboard and touch users can choose Cloudy Mountains and return to the same live view
- **AND** the active indicator identifies Cloudy Mountains independently of Glazed Cup even though both use the same aromas

#### Scenario: Choose after recording
- **WHEN** a taster with access switches between the stock Glazed Cup and Cloudy Mountains editions after recording Lemon across two infusions
- **THEN** both occurrences retain their strengths and assignments without a removed-aroma warning
- **AND** the change stays with this draft and leaves the configured default and other drafts unchanged

#### Scenario: Preview and default
- **WHEN** an authorized administrator inspects Cloudy Mountains in wheel availability
- **THEN** its miniature shows the same Morning mist painting as the free gallery choice and its enabled and default states reflect the catalog
- **WHEN** Cloudy Mountains is the configured default and a visitor opens the home preview
- **THEN** the landing still features Shino with Citrus and Ripple pools, none of those three is labeled Default, and Start uses the current Cloudy Mountains publication
- **WHEN** the picker decision is absent or false
- **THEN** neither choosing a default nor resuming a Cloudy Mountains tasting enables the picker

#### Scenario: Recognize the featured editions
- **WHEN** Citrus is the current default and the guest examines the captions in any of the three stages
- **THEN** the localized captions identify Citrus as free and default, Shino as free and Ripple pools as premium
- **AND** exploring the illustrations uses the fixed sample without an edition-picker or upgrade action

#### Scenario: Another configured default
- **WHEN** a different wheel is the configured default and a guest opens home
- **THEN** the same three sample drawings remain visible, only a displayed edition confirmed as the configured default can carry the Default label, and Start uses the current default publication
- **AND** the demonstration discloses no personal access decisions, grants no access to Ripple pools and leaves the chooser, locked sample viewer and live wheel availability unchanged
