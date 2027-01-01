# Spec Delta

## MODIFIED Requirements

### Requirement: Start and recovery
Start SHALL capture a unique local draft, the click timestamp and the current complete wheel. The browser SHALL autosave each edit locally and automatically resume the unexpired active draft on return. Before a new tasting replaces an active draft, the app SHALL obtain explicit confirmation through the shared `PaperDialog`.

#### Scenario: Refresh after a catalog update
- **WHEN** a guest picks an aroma in a live tasting and within 30 days reopens the app after the catalog changes
- **THEN** the original time, version and picks return without a server tasting being created

#### Scenario: Explicit second start
- **WHEN** a user with an active draft chooses Start or Taste again
- **THEN** the shared paper dialog asks “Continue the current tasting?” in the selected language
- **AND** the primary Resume action precedes the destructive Discard and start new action in the visual and keyboard order
- **AND** the two actions stay separate and wrap as needed on narrow screens

#### Scenario: Keep the current tasting
- **WHEN** the user dismisses the prompt with Close, Escape or the backdrop
- **THEN** the app stays on the current page and preserves the draft
- **WHEN** the user reopens the prompt and chooses Resume
- **THEN** the app opens the unchanged draft without applying the requested tea or any sample choices

#### Scenario: Replace the current tasting
- **WHEN** the user chooses Discard and start new
- **THEN** the app replaces the draft only after successfully initializing the new tasting
- **AND** if initialization fails, the app reports the failure and keeps the original draft available

#### Scenario: Inspect the replacement prompt in Storybook
- **WHEN** a contributor opens the Desktop or Ukrainian Phone example under Pages / Live tasting / Continue tasting
- **THEN** the production dialog shows the localized heading and both actions with initial focus on Close

#### Scenario: Storage unavailable
- **WHEN** a local write fails
- **THEN** the app reports the failure and keeps the in-memory work available for retry

## ADDED Requirements

### Requirement: Explicit start from guest home
Guests SHALL start a tasting from home only through a Start action. Sample interactions MUST remain independent of draft storage, timing, access, wheel selection and replacement.

#### Scenario: Exploring before a start
- **WHEN** a guest with or without a draft changes the sample, scrolls, uses the step controls or touches the artwork
- **THEN** no tasting starts, no replacement prompt appears and no draft is read for sample content, created or changed by the interaction

#### Scenario: Start after exploring
- **WHEN** a guest without a draft activates Start after changing the sample
- **THEN** the app opens `/new-degustation` with one empty local draft, tracking off, timed from Start, on the validated current published default even if it changed after home loaded
- **AND** the first real choice in the workspace is recorded once and survives refresh with the pinned wheel and original start time without a server tasting

#### Scenario: Existing work
- **WHEN** a guest starts with an active draft and dismisses the prompt or chooses Resume
- **THEN** the original draft and time remain unchanged without any sample picks
- **WHEN** they confirm Discard and start new
- **THEN** successful initialization replaces it with an empty draft timed from confirmation

#### Scenario: Initialization or persistence fails
- **WHEN** the current wheel cannot be loaded or validated, or a local write fails
- **THEN** the guest sees recovery actions without silently losing stored work, substituting sample data or starting a second tasting

## REMOVED Requirements

### Requirement: Start from a guest wheel choice
**Reason**: The three illustrations show an editable example that can differ from the live wheel. Activating a sample must be safe with an existing draft.
**Migration**: Use Start on home and make the first real pick in the workspace. Existing drafts continue to use Resume and require no conversion.
