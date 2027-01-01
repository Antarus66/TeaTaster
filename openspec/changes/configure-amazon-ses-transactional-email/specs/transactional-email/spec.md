# Spec Delta

## Purpose

Deliver Tea Wheel account verification and recovery messages at metered cost while preserving existing mailboxes and access controls.

## ADDED Requirements

### Requirement: Resumable provider setup

The setup process SHALL identify existing resources and report proposed changes, permissions and costs before mutation. It SHALL preserve progress across interruptions and require human action only for unresolved authority, access or decisions.

#### Scenario: An external step is pending
- **WHEN** a provider challenge, missing authorization, DNS propagation or SES review blocks one operation
- **THEN** independent checks and authorized operations can finish and the affected operation stays pending
- **AND** the operator receives only outstanding decisions or required manual steps, with affected resources and costs

#### Scenario: Resume after partial success
- **WHEN** setup resumes after a timeout or interrupted session
- **THEN** it reads current provider state, reuses verified matching resources and stops conflicting changes
- **AND** it never blindly repeats a send, credential creation, access request or DNS update
- **AND** the progress report reveals no secrets or recipient data

### Requirement: Metered account delivery

Production account mail SHALL use Amazon SES in Frankfurt on effective à la carte pricing with shared IPs and the verified sender `accounts@notify.teawheel.com`. It SHALL preserve the existing human mail routes.

#### Scenario: Review the provider before activation
- **WHEN** the operator prepares outbound delivery
- **THEN** the operator verifies the account, region, effective pricing, shared IPs, sender identity and DKIM status
- **AND** an unknown plan, a pending switch or a paid bundle prevents activation

#### Scenario: Authenticate the sending subdomain
- **WHEN** the sending identity is configured
- **THEN** test mail passes aligned DKIM and DMARC checks
- **AND** existing nameservers, website routing, root mail records and two-way support and privacy mail continue unchanged

### Requirement: Isolated mail credentials

Only the serving API among application workloads SHALL receive the approved regional sending credential and only while delivery is enabled. Delivery SHALL require authenticated SMTP with verified TLS and sender-restricted permissions.

#### Scenario: Inconsistent configuration
- **WHEN** delivery is requested without password authentication, with an unapproved sender or endpoint, or with missing, conflicting or invalid credentials
- **THEN** the candidate is rejected before serving traffic without disclosing credential values

#### Scenario: Inspect a deployment
- **WHEN** a managed candidate is inspected with delivery enabled
- **THEN** the credential version matches the approved configuration and unrelated workloads have no mail credentials
- **AND** unauthorized historical access or disclosure in logs, artifacts or evidence blocks release

### Requirement: Private proof of delivery

Public mail-dependent actions SHALL require SES production access and current delivery evidence for the closed candidate. Production verification SHALL remain mandatory.

#### Scenario: Verify both account journeys
- **WHEN** an authorized tester signs up and later requests a password reset on the closed candidate
- **THEN** both messages reach the controlled inbox from the approved sender with working HTTPS links on www.teawheel.com
- **AND** verification is required before login and the reset permits login with the new password
- **AND** evidence excludes recipients, message content, credentials, link tokens and complete URLs

#### Scenario: Proof is insufficient
- **WHEN** only sandbox or simulator results exist, a send was merely accepted, or evidence is stale or mismatched
- **THEN** the candidate cannot open mail-dependent actions to public users

### Requirement: Delivery safeguards and rollback

The operator SHALL monitor cost, send volume, bounces and complaints, suppress hard bounces and complaints, and be able to stop delivery independently of password login.

#### Scenario: Delivery health degrades
- **WHEN** an agreed volume, cost or reputation threshold is crossed
- **THEN** the designated operator receives an alert and can disable sending and revoke the credential
- **AND** suppressed recipients are excluded from subsequent delivery attempts by the provider

#### Scenario: Delivery is disabled
- **WHEN** password login remains enabled and delivery is disabled or rolled back
- **THEN** the serving configuration requires no SMTP credential, signup and reset cannot send, and verified password users can still sign in
- **AND** unverified users gain no access and social authentication remains unchanged
