## ADDED Requirements

### Requirement: Check maintenance at replacement boundaries

For each routine single-service image replacement, including a rollback that replaces images, the workflow SHALL verify the same closed gate, deployment identity, gate revision and public denial immediately before the write and after confirming the expected active service configuration. The workflow SHALL retain independent closure, recovery, private validation and reopening checks.

#### Scenario: Lightsail takes several polls

- **WHEN** a forward or rollback write succeeds and the expected service eventually becomes active
- **THEN** the workflow performs one full check at each boundary regardless of poll count
- **AND** each pending poll checks service progress, ownership, expiry and conflicting operations without a CloudFront inspection or public request

#### Scenario: Uncertain result

- **WHEN** a boundary check fails, ownership changes, the deadline expires or the service state is unexpected
- **THEN** the workflow stops normal progression without reopening traffic or repeating an uncertain write
- **AND** recovery must independently establish ownership, gate state and the actual live version before further mutation

### Requirement: Explain planned maintenance to visitors

While admission deliberately denies public access for a release, the edge SHALL serve an accessible, self-contained Tea Wheel page to visitors requesting public HTML documents. It SHALL return HTTP 503 with private, no-store, no-referrer and noindex protections.

#### Scenario: Visitor opens the site while containers are unavailable

- **WHEN** a visitor requests a public page during valid closure or private testing
- **THEN** the visitor sees the steaming cup, update explanation, an estimate of about ten minutes and a keyboard-accessible retry control without contacting the application
- **AND** English, Ukrainian and Czech layouts work on phones and desktops with English fallback

#### Scenario: Visitor tries again

- **WHEN** the visitor activates Try again
- **THEN** a fresh public homepage request shows a still-updating message if maintenance continues or loads the site if open
- **AND** the page never polls automatically or promises a fixed completion time

#### Scenario: Other requests and failures

- **WHEN** a machine probe, API request, HEAD, non-document request, staff request or authorized private test reaches the edge
- **THEN** existing status, body and access rules remain in effect
- **AND** invalid or unreadable admission data still fails closed without a planned maintenance message
