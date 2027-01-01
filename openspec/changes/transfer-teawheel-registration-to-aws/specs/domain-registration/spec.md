# Spec Delta

## Purpose

Transfer teawheel.com to Route 53 Domains without disrupting existing DNS, mail, certificate renewal or web access.

## ADDED Requirements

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

### Requirement: Verified service continuity

The coordinator SHALL preserve the active hosted zone, all certificate validation and signing records, working mailboxes and application routes throughout the transfer. The coordinator SHALL keep credentials, authorization codes and contact information out of public evidence.

#### Scenario: Before submission

- **WHEN** the date and registry permit transfer
- **THEN** the coordinator verifies the January service handoff, current price, expiry extension, renewal coverage, recovery, contacts and approval before unlocking
- **AND** the four assigned AWS servers match the serving delegation and the operator records the attempt privately before submission

#### Scenario: Failure or interruption

- **WHEN** a request fails, expires or has an uncertain result
- **THEN** the coordinator reconciles both registrars before retrying and restores lock and renewal protection after a confirmed failure
- **AND** the existing zone and mailboxes continue operating

#### Scenario: Old service still needed

- **WHEN** an old service has unresolved deliveries, recovery, billing, retention or access dependencies
- **THEN** the operator keeps that service active and records the dependency until it is resolved
