## ADDED Requirements

### Requirement: Switch an editable wheel
A taster SHALL be able to change the wheel before save even after picking flavors. A successful switch MUST reconcile all selections and strengths by stable aroma identity and persist the replacement edition with the draft.

#### Scenario: Partial overlap
- **WHEN** an editable draft switches to a wheel that lacks some selected aromas
- **THEN** only missing selections and their strengths disappear across all infusions, even when a retained aroma has moved families
- **AND** the taster sees the affected names and infusions with immediate undo, without a confirmation step or email
- **AND** undo restores the previous wheel and observations before another edit or save
- **AND** the tea, start time, draft identity, notes and brewing information remain intact

#### Scenario: Recovery and failure
- **WHEN** the target cannot be obtained or the source draft changes while waiting
- **THEN** the failed or stale switch does not overwrite the draft
- **WHEN** the taster resumes after a successful switch
- **THEN** the selected version and compatible observations return even after a default change
- **AND** pending retries keep their original payload and new submissions reject unavailable premium versions
