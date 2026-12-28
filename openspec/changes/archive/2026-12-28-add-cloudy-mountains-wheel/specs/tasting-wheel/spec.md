## ADDED Requirements

### Requirement: Cloudy Mountains paper wheel
Cloudy Mountains SHALL combine the family and subgroup palette of A · Quiet with the center painting size, soft mask and lettering of B · Morning mist. One ink landscape of misty hills, trees and water SHALL remain visible at the center during inspection, recording and review. Its soft edges SHALL fade into warm paper while family colors grow clearer toward the rim. The landscape MUST be decorative and leave all actions and focus targets unobstructed.

#### Scenario: Read the complete wheel
- **WHEN** a taster opens the standard Cloudy Mountains wheel
- **THEN** Floral is centered at noon, family captions curve around the outside in published order and subgroup names read radially
- **AND** narrow paper gaps separate families and fine internal lines distinguish adjacent subgroups on the detailed wheel
- **AND** the painted edges meet the inner color washes without a hard frame, repeated landscape, dark wash across the aroma labels, glaze swirl or mechanical markings

#### Scenario: Preserve readability if the painting is unavailable
- **WHEN** the center illustration fails to load
- **THEN** the paper, family colors, labels and selection markers remain visible
- **AND** browsing, recording where permitted and review keep their existing controls and focus order

#### Scenario: Inspect without recording
- **WHEN** the taster opens Fresh fruit and inspects Citrus by pointer, touch or keyboard
- **THEN** the family has a dark cap with light lettering, the subgroup has a stronger wash and bold label, and the companion choices show Lemon
- **AND** the painting remains in place and the wheel size, active infusion, observations and strengths remain unchanged
- **WHEN** the taster returns to All families or presses Escape while inspecting
- **THEN** the overview returns with accessible focus and the same recorded choices

#### Scenario: Record and remove one occurrence
- **WHEN** the taster activates Lemon on the detailed wheel or from its companion list
- **THEN** Lemon toggles once for the current infusion or untracked session and the wheel, list and Selections agree
- **AND** a selected detailed label has a tinted sector, bold dark lettering and an outer dot
- **AND** keyboard focus, hover, setting intensity and cancelling an intensity gesture do not cause an extra toggle
- **WHEN** the last visible pick in Citrus is removed
- **THEN** its recorded marker clears without closing inspection or changing another infusion

### Requirement: Cloudy Mountains history and privacy
A Cloudy Mountains tasting SHALL retain its pinned publication, artwork, localized hierarchy, recorded occurrences and strengths across reload, submission, retry and read-only review. Anonymous review MUST use only the permitted public result.

#### Scenario: Restore after availability changes
- **WHEN** the administrator disables Cloudy Mountains or changes the default after a taster saves a local draft
- **THEN** that draft resumes with its original wheel, including from its locally stored tree
- **AND** the taster can finish it and retry the same submission without changing publication or creating a duplicate result
- **AND** the owner can inspect the complete saved wheel after later catalog changes without controls to change the wheel or observations

#### Scenario: Inspect an anonymous result
- **WHEN** a visitor opens a valid share of a Cloudy Mountains result
- **THEN** the wheel revision and original tree identify the paper drawing even if another wheel uses an identical tree
- **AND** family inspection and infusion filtering change only the visible highlights
- **AND** the visitor receives no private wheel ID, edition metadata, owner controls, offers or draft data and needs no catalog lookup
- **WHEN** the grant is revoked
- **THEN** a subsequent request cannot retrieve the result

#### Scenario: Isolate editions
- **WHEN** a reader encounters a private publication with inconsistent artwork and revision, an unsupported revision or a malformed hierarchy
- **THEN** the existing recovery path preserves stored data and prevents recording against a different wheel
- **WHEN** earlier Minimalist, Glazed Cup, Tea Room or Lotus folio results are opened
- **THEN** each keeps its original drawing, composition, colors and recorded selections
