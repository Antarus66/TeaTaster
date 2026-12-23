## MODIFIED Requirements

### Requirement: Frontend response protections
Production frontend documents SHALL prevent framing, disable MIME sniffing and introduce a report-only content security policy before full enforcement. Security reporting SHALL exclude share tokens, credentials, notes, nonces, style samples, raw policy strings and sensitive URLs. Frontend resource restrictions SHALL be reversible independently of the enforced framing ban.

#### Scenario: Effective headers
- **WHEN** a browser receives ordinary, shared or error pages through production ingress
- **THEN** the effective headers include X-Frame-Options DENY, enforced frame-ancestors 'none' and X-Content-Type-Options nosniff without conflicting overrides
- **AND** share pages retain private, no-store and no-referrer, other pages retain same-origin referrer protection and static caching stays intact

#### Scenario: Content policy rollout
- **WHEN** the candidate content policy is first enabled
- **THEN** the wider resource rules run in report-only mode while framing stays blocked
- **AND** promotion to live enforcement requires operator approval and candidate-specific evidence that hydration, themed styles, wheel views, allowed images, sign-in and public results work through the intended host with zero unexpected violations

#### Scenario: Policy regression
- **WHEN** the wider policy must return to report-only mode
- **THEN** framing, MIME, referrer and cache protections remain effective and both new and previously opened documents keep working

#### Scenario: Equivalent policy modes
- **WHEN** an operator switches a disposable production candidate between report-only and enforced modes
- **THEN** the browser receives one effective resource policy with identical restrictions apart from delivery mode and fresh document values
- **AND** neither a request header, query parameter nor cookie can choose a mode or supply a trusted policy value

#### Scenario: Enforcement evidence
- **WHEN** legitimate guest, owner, shared and error journeys execute in either mode
- **THEN** they produce zero policy violations and retain working hydration, styling, navigation and interactions
- **AND** deliberately disallowed style examples in an isolated control are reported in both modes and prevented from affecting the page under enforcement
- **AND** missing observations, failed controls or missing intended-host evidence cannot qualify a candidate for live enforcement

## ADDED Requirements

### Requirement: Document-specific style authorization
Production frontend documents SHALL permit same-origin stylesheets and authorize inline style elements only with an unpredictable nonce unique to the document. The policy SHALL prohibit inline style attributes without granting unrestricted inline style or script execution, dynamic script evaluation or additional resource origins.

#### Scenario: Initial render and navigation
- **WHEN** the server renders a styled document and the client hydrates it, navigates within it or opens an overlay
- **THEN** every required inline style element is authorized by the initial document policy and the application retains its intended appearance and keyboard behavior
- **AND** opening a new document uses a fresh value even for concurrent loads of the same URL

#### Scenario: Document isolation and caching
- **WHEN** a client reloads, revisits a shared page or repeats a conditional request
- **THEN** no cached nonce-bearing HTML is paired with a different policy or reused across independent responses
- **AND** client navigation data cannot replace the active document's authorization

#### Scenario: Missing authorization and error pages
- **WHEN** a response has a missing or malformed nonce or a static error page requires no inline style elements
- **THEN** the policy does not authorize inline styles through a fallback, echo a supplied value or relax any existing restriction
- **AND** intended error pages remain readable with correct status, privacy and framing protections

#### Scenario: Unexpected styling
- **WHEN** the enforced policy encounters an unapproved style element, an element using another document's nonce or a literal inline style attribute
- **THEN** the browser rejects that styling while approved styles continue to work
- **AND** diagnostics contain only bounded categories and counts
