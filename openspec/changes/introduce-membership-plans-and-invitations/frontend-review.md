# Frontend review

## Ownership and contracts

Memberships owns the account card, administration screens, invitation page and feature services. Shell owns account and administration placement. Accounts owns the session and sign-in controls. The design system owns Table and MembershipInvitation. Generated API operation types define the transport. Shared navigation validates controls, subjects and same-origin destinations.

## Quality decisions

- Readability: named feature, plan and grant labels appear in focused components. The caller supplies membership data and callbacks. The matrix and grant stories demonstrate the production compositions.
- Predictability: matrix edits wait for Save. Discard restores the last server state. Stale validators require a refresh. Account changes hide previous membership and invitation data.
- Cohesion: membership request types, services and views stay together. The shared Table owns only layout and accessibility. Plan policy remains on the backend.
- Coupling: screens follow observed links and actions. They do not import provider code or calculate plan priority. The account feature supplies the current session to the membership card.
- TypeScript: generated operation aliases define service responses. UUID and plan-key navigation validates observed subjects. Scoped lint and typecheck passed on the design candidate. The final integrated frontend checks remain under task 6.1.

## Visual and interaction evidence

The approved B card and revision 3 tables were compared with the production gateway in English and Ukrainian at 390px and 1440px. See [gateway review](visuals/gateway-review.md). Permanent stories cover current membership, table and invitation states in English, Ukrainian and Czech. The temporary selected studies were removed after the production comparison and the full design pass.

The full pre-cleanup design run on candidate `eaa301c5` passed lint, typecheck, 847 unit tests, 981 Storybook browser checks and 19 visual boards. No baseline changed. The post-cleanup full rerun is tracked in task 6.3. Native email-client rendering remains unverified.
