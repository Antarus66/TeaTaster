# service-notices Specification

## Purpose

Gives visitors and account holders accessible, accurate, dated legal information in each supported language.

## Requirements

### Requirement: Public notice access
The service SHALL expose `/legal`, `/privacy`, `/terms` and `/cookies` without sign-in in English, Ukrainian and Czech. It SHALL preserve the selected language and effective version.

#### Scenario: Read before sign-in
- **WHEN** a guest uses either provider entry point
- **THEN** privacy information and terms are available before any provider redirect
- **AND** reading and closing a document preserves the current location, draft and form state

#### Scenario: Reach a notice from a public result
- **WHEN** a visitor opens a footer link from a shared page or a legal URL directly
- **THEN** the reader works without a session and receives no share identifier or private owner data
- **AND** each text has a clear heading, effective date, version and language

#### Scenario: Verify publication
- **WHEN** a translation is missing, a placeholder remains or an approved version changes in place
- **THEN** publication fails and the last complete release remains available

### Requirement: Service and operator disclosures
The notices SHALL identify the operator and contact channels. They SHALL describe actual account, storage, sharing, deletion and privacy practices.

#### Scenario: Member reads privacy information
- **WHEN** a person reviews the policy
- **THEN** the notice describes data, sources, purposes, lawful bases, required fields and consequences, recipients, transfers, safeguards, retention, rights and complaints
- **AND** it includes provider data, private records, optional note sharing, logs, backups and instructions for device drafts and rights requests

#### Scenario: Operator and rights holder
- **WHEN** the operator runs the service as a business
- **THEN** the operator page displays the verified legal name, address, applicable register, identification number and contact
- **AND** the footer identifies the relevant copyright holder without claiming third-party rights

#### Scenario: Free service terms
- **WHEN** a reader opens the terms
- **THEN** the document covers accounts, acceptable use, restrictions, user ownership, limited service permission, closure, changes, availability, liability and governing law
- **AND** current access is free and future charges require a separate purchase
- **AND** the terms distinguish service access from permission to redistribute proprietary source

### Requirement: Browser storage disclosure and choice
The service SHALL disclose each client storage purpose and lifetime. It SHALL prevent any non-exempt optional access before affirmative permission.

#### Scenario: Exempt storage only
- **WHEN** the verified build uses only storage necessary for requested features
- **THEN** the user can read the storage inventory without encountering a consent prompt
- **AND** the inventory covers sessions, CSRF, language, panel state, cached labels, drafts and pending saves

#### Scenario: Optional access detected
- **WHEN** a feature would write or read non-exempt data before permission
- **THEN** that operation stays disabled until consent, with equivalent refusal and subsequent withdrawal available before activation
- **AND** denial or withdrawal preserves the core service and stops optional access
