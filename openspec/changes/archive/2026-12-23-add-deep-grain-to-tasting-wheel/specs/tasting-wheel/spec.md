## ADDED Requirements

### Requirement: Deep paper grain on the tasting wheel
Live, saved and publicly shared tasting wheels SHALL show the same paper fibres as the page at the stronger Deep grain intensity approved in revision 1. The treatment SHALL cover only the colored category and outer aroma bands, preserve each wheel version’s segment colors and opacity, and leave the underlying wheel usable when the texture is unavailable.

#### Scenario: Consistent grain at both sizes
- **WHEN** a viewer opens a wheel on desktop or phone in English or Ukrainian
- **THEN** the grain continues across segment boundaries at the page fibre scale with the stronger appearance shown in the approved design
- **AND** the center, taste and character rings, outer margin and surrounding page retain their existing appearance
- **AND** the wheel fits in the same space with unchanged labels and dividers

#### Scenario: Interactive wheel
- **WHEN** a taster previews, focuses, selects or deselects a choice by pointer, touch or keyboard
- **THEN** the same choice responds and the applicable focus, preview and selection indicators remain legible above the grain

#### Scenario: Historical palette
- **WHEN** a viewer filters a saved or shared tasting by infusion after catalog colors have changed
- **THEN** the wheel retains the recorded version’s colors and fill opacity, shows the corresponding highlights with the same grain and stays read-only

#### Scenario: Missing paper asset
- **WHEN** the paper tile cannot load
- **THEN** the wheel retains its original segment fills, labels, size and interaction behavior without an opaque covering
