## MODIFIED Requirements

### Requirement: Explicit start from guest home
Guests SHALL start a tasting from home only through a Start action. Sample interactions MUST remain independent of draft storage, timing, access, wheel selection and replacement.

#### Scenario: Start after exploring
- **WHEN** a guest without a draft activates Start after changing the sample
- **THEN** the app opens `/new-degustation` with one empty local draft, tracking on and infusion 1 current
- **AND** the draft records the Start time and uses the validated current published default even if it changed after home loaded

#### Scenario: Initialization or persistence fails
- **WHEN** the current wheel cannot be loaded or validated, or a local write fails
- **THEN** the guest sees recovery actions without silently losing stored work, substituting sample data or starting a second tasting
