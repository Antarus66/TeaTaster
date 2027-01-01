# Spec Delta

## Purpose

Provide a trusted entry point at teawheel.com and preserve human and application mail while moving DNS and registration to AWS.

## ADDED Requirements

### Requirement: Independent mailbox continuity

The migration SHALL preserve separate, monitored support@teawheel.com and privacy@teawheel.com mailboxes with recoverable history, secure access and authenticated sending. It SHALL preserve the application sender and its verification records independently of human mail. It SHALL establish working replacement mail before changing delegation.

#### Scenario: Mailbox transition

- **WHEN** the replacement provider is ready and the original DNS service remains authoritative
- **THEN** each mailbox has a verified initial copy or an independently verified empty inventory and the new signing records resolve before MX changes
- **AND** both stores remain accessible until late mail and sent items are reconciled without loss or duplicate imports

#### Scenario: Two-way delivery

- **WHEN** an independent sender contacts each address after MX or nameserver changes
- **THEN** each mailbox receives its own message, sends an authenticated reply and receives a reply back
- **AND** SMTP and webmail preserve the public sender, pass SPF, DKIM and DMARC checks and do not expose private addresses
- **AND** the root has one SPF policy, catch-all stays off and any active SES identity and its signing records still work

#### Scenario: Incomplete copy or failed delivery

- **WHEN** reconciliation or authentication fails or monitoring is unavailable
- **THEN** further cutover stops, the operator keeps both stores and preserves or restores working routing and valid signing records
- **AND** old mail services remain available until recovery and retesting succeed

#### Scenario: Empty mailbox during pre-launch migration

- **WHEN** a source mailbox has no messages in any folder
- **THEN** the operator may skip its initial copy and still verifies delivery, replies and any late arrivals before retirement

### Requirement: Route 53 delegation with equivalent service

The operator SHALL reconcile the complete active zone with the intended Route 53 public hosted zone, retain valid DNSSEC state and preserve all existing services except approved migration deltas. The operator SHALL keep DNS delegation separate from the apex web switch and registrar transfer.

#### Scenario: Safe nameserver change

- **WHEN** all old and target authoritative servers agree on intended records after mailbox migration apart from documented provider metadata
- **THEN** the registrar delegates to the four assigned Route 53 nameservers and both zones continue serving through cache expiry
- **AND** independent resolvers confirm the delegation, existing www CNAME, mail and certificate validation records before the apex web switch

#### Scenario: Drift or broken resolution

- **WHEN** there is a record conflict, an unplanned DS record, stale signer or failing dependency
- **THEN** the operator blocks the next change, repairs both serving zones or restores verified prior delegation if necessary and retests before proceeding

### Requirement: Trusted apex HTTPS

The endpoint SHALL present a publicly trusted, unexpired chain covering teawheel.com over IPv4 and IPv6 and automatically renew and deploy the certificate using AWS Certificate Manager.

#### Scenario: Preflight before alias activation

- **WHEN** the isolated CloudFront distribution is staged
- **THEN** normal apex hostname and chain verification succeeds on both address families and ACM reports an issued, attached, renewal-eligible certificate
- **AND** all required validation records remain resolvable, with expiry and renewal failures monitored

#### Scenario: Renewal evidence

- **WHEN** automatic renewal occurs
- **THEN** a replacement certificate with a new serial and later expiry is served on both families before the prior certificate expires
- **AND** eligibility alone is never reported as an observed renewal

### Requirement: Fixed destination

The apex SHALL send ordinary HTTP and HTTPS GET and HEAD requests directly to https://www.teawheel.com/ in one hop, discarding paths and queries. It SHALL reject login and callback routes, other methods and foreign authorities with a 4xx response without Location. It SHALL never proxy requests or reflect input into Location. The canonical application, authentication callbacks and release controls SHALL remain unchanged.

#### Scenario: Public navigation

- **WHEN** a visitor requests / or a public asset path on either protocol and family
- **THEN** the temporary 302 with Cache-Control no-store or approved permanent 301 with max-age=300 points to the exact www root
- **AND** following once returns 200 without a loop when the site is open

#### Scenario: Private query and external target

- **WHEN** GET /?token=synthetic&next=https://example.invalid/ reaches the apex
- **THEN** only the fixed root appears in Location and Referrer-Policy is no-referrer

#### Scenario: Authentication or writes

- **WHEN** a client requests /accounts/github/login/callback/?code=synthetic, an encoded login route, a foreign Host or POST /
- **THEN** the endpoint rejects the request without redirecting or replaying credentials or bodies

#### Scenario: Failed temporary verification

- **WHEN** TLS, routing, renewal eligibility, direct www or mail checks fail during temporary rollout
- **THEN** permanent caching stays disabled and the operator restores the affected web settings without changing unrelated services

### Requirement: Deferred registrar transfer

Registration SHALL move to AWS Route 53 Domains only after 26 February 2027 in Europe/Prague and after live eligibility, authority, stable delegation, redirect and mailbox checks pass. The transfer SHALL preserve the serving zone, nameservers, DNSSEC state and registrant ownership.

#### Scenario: Early, locked or pending

- **WHEN** the date is too early, another transfer restriction applies, authorization is missing or a request is pending
- **THEN** no new transfer is submitted and the operator preserves registration, renewal coverage, DNS and mail
- **AND** any pending operation is tracked to a definitive result before retry

#### Scenario: Completion and retirement

- **WHEN** AWS confirms the transfer
- **THEN** the operator verifies registrar control, expiry, auto-renewal, privacy, lock, recovery, delegation and repeat web and mail checks
- **AND** only approved obsolete services with no remaining dependencies are retired after final data reconciliation

### Requirement: Resumable authorized migration

The operator SHALL retain a private record of approvals, changes, observations, pending operations and recovery steps. The operator SHALL avoid duplicate purchases, DNS updates and transfer requests, and keep sensitive records out of repository evidence.

#### Scenario: Resume after interruption

- **WHEN** work resumes during propagation, a provider review or the transfer wait
- **THEN** the operator rechecks effective state against the last verified checkpoint, reuses valid authorization and performs only outstanding authorized work
- **AND** changed costs, scope or conflicting state block the affected action while independent preparation continues
