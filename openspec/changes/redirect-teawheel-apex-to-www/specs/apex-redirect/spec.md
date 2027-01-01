# Spec Delta

## Purpose

Make the bare domain a safe entry point to the canonical website.

## ADDED Requirements

### Requirement: Trusted apex HTTPS
The endpoint SHALL present a publicly trusted, unexpired chain covering teawheel.com on every published IPv4 and IPv6 address and automatically renew and deploy the certificate.

#### Scenario: Initial connection and renewal
- **WHEN** a client connects with apex SNI before or after automatic renewal
- **THEN** normal hostname and chain verification succeeds on both families before any redirect
- **AND** the replacement certificate is served before the old one expires

### Requirement: Fixed destination
The apex SHALL send ordinary HTTP and HTTPS GET and HEAD requests directly to https://www.teawheel.com/ in one hop, discarding paths and queries. It SHALL reject login and callback routes, other methods and foreign authorities with a 4xx response without Location. It SHALL never proxy requests or reflect input into Location.

#### Scenario: Public navigation
- **WHEN** a visitor requests / or a public asset path on either protocol and family
- **THEN** the temporary 302 with Cache-Control no-store or approved permanent 301 points to the exact www root
- **AND** following once returns 200 without a loop

#### Scenario: Private query and external target
- **WHEN** GET /?token=synthetic&next=https://example.invalid/ reaches the apex
- **THEN** only the fixed root appears in Location and the response suppresses referrer disclosure

#### Scenario: Authentication or writes
- **WHEN** a client requests /accounts/github/login/callback/?code=synthetic or submits POST /
- **THEN** the endpoint rejects the request without redirecting or replaying credentials or bodies

### Requirement: Isolated rollout
The operator SHALL preserve registration, delegation, DNS hosting, DNSSEC, mail and automatic DKIM, www CNAME, existing validation records, application configuration and OAuth callbacks.

#### Scenario: Failed temporary verification
- **WHEN** any TLS, routing, renewal or isolation check fails during rollout
- **THEN** permanent caching stays disabled and the operator restores only changed settings and verifies the previous state
