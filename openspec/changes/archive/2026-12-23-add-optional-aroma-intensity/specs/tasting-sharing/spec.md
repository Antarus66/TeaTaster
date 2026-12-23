# Spec Delta

## ADDED Requirements

### Requirement: Public aroma intensity
An available public tasting SHALL expose the same saved per-occurrence intensities and read-only badges as its private result. The public response SHALL contain only the visible saved groups, with no draft information, hidden assignments or additional account data.

#### Scenario: Anonymous review
- **WHEN** a visitor opens a public link to a tasting with Lemon at 4 in infusion 1 and at 2 in infusion 2
- **THEN** the public groups and read-only chips show both values on their respective occurrences, and any unrated aroma remains plain
- **AND** changing language or filtering the wheel keeps those values intact without an intensity editor, private request or draft access

#### Scenario: Access follows the tasting
- **WHEN** a shared tasting is trashed or permanently deleted
- **THEN** the public link reveals no result or intensities under the existing availability rules
- **WHEN** a trashed tasting is restored
- **THEN** the original link shows its original strengths again
