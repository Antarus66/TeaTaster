# Public identity review

The frontend shell owns the public profile under `src/shared/constants`.
Header, PublicReview and the Pages Router head use its display name. No
control, layout, style, API contract or private setting changed. The legal
publisher owns versioned text and uses a frozen substitution snapshot.
Authentication and deployment retain ownership of callbacks and the gateway.
See the [build inputs](../../../../frontend/ARCHITECTURE.md#public-identity).

## Inventory

- The two production brand literals were in Header and PublicReview. The
  application had no default product title. Error pages keep their own titles.
- Preserve historical plans, prototypes, documentation and isolated specimens
  in ProfileWorkspace, Atoms, Foundations and their tests. Preserve font
  attribution and third-party licences.
- Keep package and container identifiers, the vendor media type, problem
  URNs, cookies, account IDs, `tea.drafts`, provider IDs and share paths stable.

## Decisions

| Review | Decision |
| --- | --- |
| Readability | Use field names that distinguish the operator, display name and rights holder. |
| Predictability | Next.js serializes the same validated allowlist for server and browser. Partial profiles fail. |
| Cohesion | Keep profile validation, local defaults and document substitutions together. |
| Coupling | The two features share a value through the constants entry point. Neither imports the other. |
| TypeScript | Narrow unknown inputs before using strings or parsed objects. Freeze the profile, business details and flat snapshot. No casts or suppressions were needed. |

The architecture checker flags the existing length of Header. Keep the shared
brand element in place because both the drawer and main navigation use it.
This change replaces its text without adding another responsibility.

## Checks

- The five identity tests covered defaults, required inputs, origins, contacts,
  optional business fields, secret isolation and unchanged draft and document
  bytes across a rename. Release preflight also rejected an example contact
  and a gateway mismatch at the command line.
- Inspected `pages-history--desktop`, `pages-history--phone` and
  `pages-review--public` in the development Storybook. The 1440 × 900 and
  390 × 844 views kept Tea Taster and the existing design system components.
- A second production build used synthetic Tea Archive data. The standalone
  server and Chromium showed the alternate title, application name, site name
  and headers on the home and public share routes. A fake private variable
  was absent from browser assets, server output and rendered pages. A separate
  Docker production build served the alternate title without runtime overrides.
- In Chromium, sign in through the local mock provider with a selected Lemon
  draft. Route the next page load and its assets to the alternate build at the
  same browser origin. The profile, selected taste, session cookies and stored
  draft bytes survived the change. Opening an unavailable share kept the draft
  intact. All 104 gateway journeys passed, including live shared results.
- `npm run verify:frontend` passed architecture checks, formatting, lint,
  type checking, 357 unit tests and 325 Storybook checks. The first board
  run differed on a thin strip of paper at the far left of board 18. Each
  affected channel differed by one level. Preserved the comparison locally
  and reran all 19 boards successfully with unchanged references. The default
  production build and continuity check passed separately.

These are local checks with synthetic contacts. Domain control, mail delivery
and approved business details still need confirmation at release. The snapshot
test covers the publisher input. Persistence of actual notice versions and
acceptances belongs to the legal and account changes.
