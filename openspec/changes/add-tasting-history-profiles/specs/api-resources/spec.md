# Spec Delta

## ADDED Requirements

### Requirement: Private timeline profile data
A successful owner `GET /api/v2/tastings/` SHALL include a page-level `profile_faces` list and a `profile` on each result in both plain JSON and negotiated data. Each profile MUST reference its own saved publication and retain its own ordered groups. The response SHALL suffice to draw and inspect the page without fetching individual results or complete wheels.

#### Scenario: Equivalent timeline representations
- **WHEN** a signed-in member requests the same page as `application/json` and `application/vnd.tea-taster+json`
- **THEN** both return 200 with equivalent profile faces and per-result profiles in the plain body and vendor `data` respectively
- **AND** the existing filters, owner choices, total, row choices, ordering, page size of 20, private no-store policy, pagination and negotiated review controls retain their meanings
- **AND** an empty page has empty results and faces without losing the total or available filter choices

#### Scenario: One face for each saved publication
- **WHEN** two active results use one publication and a third uses a different publication of the same named wheel
- **THEN** the page has exactly two face entries keyed by distinct saved publication IDs and each result references the corresponding entry
- **AND** each face preserves its own revision, available edition identity, artwork version, composition, ordered layout, display labels and colors needed for the original drawing, including unpicked positions
- **AND** shared face data contains no ceremony observations, current alternatives or complete wheel resource

#### Scenario: Every group survives aggregation
- **WHEN** the same selected ID occurs at strength 2 in group 1 and strength 5 in group 3, with another selected ID lacking a strength
- **THEN** the result retains the actual numbers, picks and recorded strengths by group, with no group 2 or recorded value for the unset strength
- **AND** its distinct card choices still include each selected ID once
- **WHEN** a result is untracked or contains a recorded group with no outer pick
- **THEN** the untracked set has no number and the recorded groups with no outer pick remain distinguishable from absent groups

#### Scenario: Private scope and pagination
- **WHEN** the member filters by a historical aroma and navigates to another page
- **THEN** the profiles refer only to the returned active results and the face list contains only publications those rows reference
- **AND** all picks for each returned ceremony remain available regardless of which pick matched
- **AND** profile data excludes notes, brewing measurements, grant data, other owners’ observations, trash and observations from other pages
- **AND** no new profile fields appear on public results, detail, receipts or trash

#### Scenario: An unavailable face
- **WHEN** the server cannot provide a drawable face for an otherwise readable result
- **THEN** that publication has an explicit unavailable drawing and the result keeps its original reference, observations and available summary
- **AND** other publications remain usable and no current catalog or unrelated wheel is substituted

#### Scenario: Denied or invalid timeline request
- **WHEN** the caller is anonymous, supplies invalid filters or requests an unsupported representation
- **THEN** the existing 403, 400 or 406 problem response respectively contains no profile data
