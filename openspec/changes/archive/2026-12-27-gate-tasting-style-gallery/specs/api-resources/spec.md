# Spec Delta

## MODIFIED Requirements

### Requirement: Session feature decisions

Successful GET `session/` responses SHALL include a `feature_flags` object with boolean `tea_taster_probe` and `tasting_styles` decisions. The browser MUST tolerate older responses without the object or without the newer `tasting_styles` key. The session MUST remain private and uncacheable.

#### Scenario: Equivalent session media
- **WHEN** a guest or authenticated client reads the v2 session with JSON or the vendor representation
- **THEN** the ordinary response and vendor data carry the same decisions for the same subject and rules
- **AND** identity, CSRF, controls and permissions retain their existing meaning

#### Scenario: Invalid flag value
- **WHEN** a supplied flag value is a string, number or null
- **THEN** strict validation rejects it in both session media and the browser cannot treat it as enabled

#### Scenario: Tasting styles release
- **WHEN** the server evaluates the session for a guest or member
- **THEN** only an affirmative `tasting_styles` decision enables the style picker
- **AND** the release decision does not change `premium_styles` or authorize access
