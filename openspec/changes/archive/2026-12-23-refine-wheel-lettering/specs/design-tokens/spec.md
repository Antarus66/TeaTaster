## MODIFIED Requirements

### Requirement: Wheel color provenance
The system SHALL expose the printed wheel style separately from interface type and permit a choice to supply its version-specific color to every flavor presentation.

#### Scenario: Historical palette
- **WHEN** the same choice has different colors on two wheel versions
- **THEN** the corresponding chips retain each supplied value even when the interface theme changes
- **AND** a choice without any color of its own or its ancestors resolves to white

#### Scenario: Preserved artwork
- **WHEN** the shared theme loads
- **THEN** the wheel uses uppercase Lora 400 for families and subgroups and uppercase Source Sans 3 for individual choices and retains its original sector colors, dividers and emblem

#### Scenario: Local wheel typography
- **WHEN** a wheel loads in English or Ukrainian in the application or offline catalog with third-party requests blocked
- **THEN** locally supplied Lora renders families and subgroups and locally supplied Source Sans 3 renders taste, character and outer aroma labels
- **AND** the wordmark, interface headings, controls and flavor chips retain their existing typography

#### Scenario: Font failure
- **WHEN** a wheel font file is unavailable
- **THEN** a local fallback for the affected role keeps labels visible, fitted to their sectors and operable without changing any selection
