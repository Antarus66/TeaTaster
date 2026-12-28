# Account page review

The account feature owns the page controller, session checks, proof forms, download and confirmation. The Pages Router adapter in `frontend/src/pages/account/index.tsx` uses the existing shell from `_app`. The shell still owns navigation and the tasting feature still owns local drafts. No draft store or shared transport implementation changed in these two checkpoints.

## Review decisions

| Area | Decision |
| --- | --- |
| Readability | Keep the three panels in the selected order. Name the two verification purposes separately. Explain the effect of clearing browser data on other drafts. |
| Predictability | Hide details on session checks, failed reads, account changes and cached page restoration. Abort obsolete reads. Require a click after provider return and a separate confirmation for deletion. |
| Cohesion | Keep account action progress and the duplicate request guard in `useAccountActions`. Keep both actions in one panel composition so the same guard disables both controls. Keep the confirmation and its focus target together. |
| Coupling | Use the original account observation for every action. Use the existing HTTP helper to validate the provider form. Broadcast erasure after the acknowledged command and skip the ordinary sign-out cleanup preference. |
| TypeScript | Reuse generated response aliases. Narrow the optional controls, provider name, receipt and form inputs. Serialize only the validated export data and release the object URL on both success and failure. |

The architecture checker reported advisory size warnings for the panel, action hook, session hook and provider. The session hook owns one request sequence shared by focus, history and tab notifications. Keeping those event subscriptions together lets them invalidate stale responses in the same way. The provider owns the account completion message across the draft workspace remount. No size exception was added.

## Local checks

Worktree `implement-account-data-management` at `5854c41` and `278b5f7` used Node 24.17.0, the disposable `tt9member` gateway on port 8615 and local provider exchanges. The development identity uses a fixture address.

- TypeScript, scoped ESLint and the architecture checker passed. The account unit suite passed 21 tests. These included late responses from a prior owner, protected accounts, missing details, overlapping clicks, cancellation and object URL cleanup.
- The gateway passed 25 Playwright cases across the account authentication, draft and management journeys. Google, Facebook and GitHub worked from the header and tasting. The new journeys covered guest redirects, simulated history restoration with a failed session refresh, export retry and JSON contents, a failed deletion, a confirmed empty 204, a second open tab and an unchanged unconfirmed local save.
- The first browser run found that the dialog could focus its container instead of Cancel. The transition now moves focus to Cancel if focus remains on the container. Escape closed the dialog and returned focus to Delete account. Neither Escape nor the provider return issued a deletion.
- Storybook on port 6071 rendered all 13 `pages-account--` stories at 1440 × 900 and 390 × 844 in English, Ukrainian and Czech. Member, Missing, Long, Offline, Verification, Verified Export, Verified Delete, Unavailable, Staff, Loading, Failure, Pending and Deleted passed 78 horizontal overflow checks. The verification and dialog interactions passed.
- The gateway page used the selected A layout with the production header, separate proof controls, a privacy request disclosure and the configured public contact. All six language and viewport combinations passed the overflow check. Axe found no WCAG 2.0 or 2.1 A or AA violations in the page main region.

## Integration and release checks

The required-terms journey in `frontend/browser/account/member/management.spec.js` needs the shell gate change from the integration branch. It was excluded from the isolated 25-case run. Task 4.2 stays open for that check and confirmation of a monitored privacy address. No live mailbox or provider was contacted.

The coordinator retains the combined API, frontend and design suites, comparison against the shared selected prototype and its eventual cleanup. The permanent stories and temporary prototype remain available.
