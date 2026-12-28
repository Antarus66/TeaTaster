# Citrus tasting layout

## ADDED Requirements

### Requirement: Responsive Citrus overview
The Citrus wheel SHALL fit the available space as a complete circle in the existing tasting and review workspaces. Its family browser MUST be usable alongside the current selections, with an independent scroll area where necessary. The current header, details, infusion controls and save or review actions MUST remain available.

#### Scenario: Wide Citrus wheel
- **WHEN** a viewer has more than 620 CSS pixels of available wheel diameter
- **THEN** the inner band contains radial subgroup names, a narrow middle band carries curved family names and the outer band shows every localized aroma exactly once
- **AND** opening a family exposes its groups in the companion region without resizing the wheel or covering the selected chips

#### Scenario: Compact Citrus wheel
- **WHEN** the available diameter is 620 CSS pixels or less, including on a 390 by 844 phone
- **THEN** the outer family captions surround all subgroup names and the fruit remains visible
- **AND** every aroma is reachable from the localized family or subgroup list below the wheel in portrait, with complete names and visible selection states
- **AND** the viewer can return to the family list by touch or keyboard without losing the current infusion or highlights

#### Scenario: Change language or size
- **WHEN** a taster switches between English, Ukrainian and Czech, rotates a phone or crosses the width threshold
- **THEN** the same selected identities, recorded strengths and active infusion remain visible or reachable
- **AND** long names and accents fit without overlapping neighboring labels, obscuring actions or introducing horizontal page scroll
- **AND** compact reflow leaves the underlying full-size angle for every aroma unchanged in both projections
