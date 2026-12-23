# Spec Delta

## ADDED Requirements

### Requirement: Optional intensity in observation groups
The save API SHALL continue accepting a group's existing list of picked IDs and SHALL accept an optional `intensities` object mapping a subset of those IDs to integers 1 through 5. Only outer aroma leaves of the tasting's pinned wheel are eligible. The saved strength SHALL remain an immutable part of each observation.

#### Scenario: Mixed values and historical catalog
- **WHEN** an owner saves Lemon at 4 in infusion 1 and at 2 in infusion 5 with an unrated aroma in the same group
- **THEN** the detail response includes 4 and 2 under the matching Lemon ID in each group's map, omits the unrated ID from the map and retains every original pick
- **AND** a later rename, move or retirement in another wheel version cannot change eligibility or the stored observation

#### Scenario: Visible mode only
- **WHEN** the owner saves with tracking off after recording both session and numbered strengths
- **THEN** only the unnumbered group with its explicitly recorded session strengths is submitted and returned, with no hidden numbered values
- **WHEN** the owner saves with tracking on
- **THEN** only recorded numbered groups, their picks and their corresponding explicit strengths are submitted and returned

#### Scenario: Missing values and old clients
- **WHEN** a save omits the map or supplies an empty map
- **THEN** the request succeeds under the existing save rules without requiring any strength
- **AND** the response for an unrated group or older record omits the map, preserving the existing pick list and receipt format

#### Scenario: Save after a reset
- **WHEN** a taster moves a selected aroma to 0 and saves
- **THEN** the aroma remains in the group's picks and its strength is omitted from both submission and response
- **AND** a literal zero remains invalid as an API strength

#### Scenario: Invalid map
- **WHEN** a new save supplies a non-object map, a malformed or unpicked ID, an ID picked only in a different group, a category, an inner descriptor or a foreign leaf
- **THEN** the entire save fails validation without creating a tasting, inline tea or partial observation
- **WHEN** a supplied value is 0, 6, fractional, a string, a boolean or null
- **THEN** the same atomic rejection occurs and the editable draft is retained

#### Scenario: Replays and corrections
- **WHEN** the same owner retries the original submitted draft after a lost response
- **THEN** the original receipt is returned exactly once per request with no duplicate tasting or tea
- **WHEN** the same saved draft ID is resubmitted with only an intensity changed
- **THEN** the API returns a conflict and the original strengths remain intact
- **WHEN** an owner corrects notes, rating or brewing values
- **THEN** all strengths remain unchanged and any correction request attempting to alter strengths is rejected atomically
