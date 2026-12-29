## ADDED Requirements

### Requirement: Wheel design ownership
The frontend SHALL provide one typed registry of supported wheel designs in the design system. Contributors MUST be able to find a design by name, then locate its full wheel, profile, evolution, preview and supported historical versions together. The registry MUST keep wheel presentation independent of composition ownership, publication identity, authorization and offer order.

#### Scenario: Locate a design
- **WHEN** a contributor opens the registered Citrus design
- **THEN** its entry identifies the wheel renderer, 2D and 3D rendering behavior, pigments, camera settings, assets and examples
- **AND** shared rendering behavior can be referenced by multiple designs without copying the implementation
- **AND** the design owns no competing copy of the active aroma hierarchy

#### Scenario: Register a supported renderer
- **WHEN** a contributor adds a design using an existing rendering contract
- **THEN** the design and its typed registration supply all required view behavior without adding design-name branches to the gallery, administration, common stage or other designs
- **AND** an unregistered reference, duplicate identifier, missing required view or invalid version mapping fails verification with the offending design and view
- **AND** a drawing retained solely to reopen past results never becomes selectable through registration alone

#### Scenario: Separate the contract from rendering
- **WHEN** the dependency verifier checks wheel-related imports and lazy entry points
- **THEN** the pure publication and geometry models remain independent of React, design-system internals, feature state, requests and story fixtures
- **AND** the tasting feature can perform a permitted switch and undo independently of any header element or portal
- **AND** importing the registry metadata alone does not load optional 3D renderers, archived artwork or Storybook examples

### Requirement: Wheel rendering continuity
The frontend SHALL use the same version-aware presentation rules for equivalent wheel data across the catalog, picker, administration, live tasting, owner review and public result. Source moves MUST preserve existing behavior and supported historical versions. Verification MUST detect drift in registration, public entry points, identities and visible output.

#### Scenario: Compare a fixed sample with the same observations
- **WHEN** a preview and a workspace render identical data with the same version, projection, placement, locale and dimensions
- **THEN** they agree on design, group membership, colors, observation positions, initial camera and point identity
- **AND** the preview retains its fixed sample, motion policy and isolation from personal data

#### Scenario: Resolve versions before rendering
- **WHEN** named designs share one composition or two publications share a historical style key
- **THEN** the renderer follows the validated publication and version, independent of the display name and number of aromas
- **AND** unknown or failed renderers retain their existing unavailable or recovery behavior without mutating drafts or waiting for unrelated drawings

#### Scenario: Move a design
- **WHEN** a design changes directory
- **THEN** verification checks exact story, component, route, test and visual reference identities against the reviewed baseline, allowing only explained source path moves
- **AND** public imports, versioned colors, keyboard and touch behavior, profile transitions, point inspection, access decisions, saves and replay remain unchanged
- **AND** a missing study, lost scenario or newly eager rendering dependency fails the corresponding continuity check
