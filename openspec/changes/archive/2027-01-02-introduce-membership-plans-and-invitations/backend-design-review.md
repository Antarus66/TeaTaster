# Backend design review

## Scope and evidence

Reviewed commit `f58369c7` plus the query-scaling test in this change. Membership owns plan data, grant resolution, invitation issuance and proof. Accounts owns identity, sessions, export and erasure. Tastings checks the resolved benefit and the separate release flag. Tests use disposable PostgreSQL databases.

## Seven questions

| Question              | Caller and evidence                                                                                                                                                                                                                         | Decision                                                                     |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Single responsibility | Session and tasting validators call `get_membership` and `has_benefit`. Administration calls grant services. Invitation views call invitation and proof services. Policy tests cover expiry, priority and rollback.                         | Keep these boundaries.                                                       |
| Open/closed           | Matrix API changes each plan's stored benefit keys. `test_matrix_save_and_stale_write`, `test_invalid_benefit` and `test_only_highest_plan_benefits_apply` cover configuration and selection.                                               | Keep the supported feature registry in code and assignments in the database. |
| Substitution          | `test_session_and_private_membership_reflect_plan` and `test_vendor_inspection_and_invalid_query` exercise both response media. Disabled-mail tests check that issue or resend does not mutate state.                                       | Keep the two response adapters and the shared mail transport.                |
| Interface segregation | Staff search returns only identity and name. `test_staff_search_discovers_first_time_members` checks administrator, member and guest access. `test_membership_export_requires_proof_and_excludes_private_data` checks private export.       | Keep administrative records separate from owner session data.                |
| Dependency inversion  | `test_policy`, `test_invitations` and `test_concurrency` call domain services without HTTP. The backend boundary checker accepts the one-way account-to-membership edge.                                                                    | Keep HTTP translation in views.                                              |
| DRY                   | Session and tasting submission use the same membership policy. `test_session_and_private_membership_reflect_plan` and `test_premium_editions_require_both_a_grant_and_release` cover that shared decision and the independent release flag. | Keep one policy and independent release decisions.                           |
| KISS                  | `test_scheduled_gap_revocation_and_lifetime_extension` covers request-time expiry. `test_resolution_and_session_queries_do_not_grow_with_grants_or_plans` covers 1, 25 and 100 grants across 26 plans.                                      | Keep request-time resolution and avoid an expiry job.                        |

## Query and memory evidence

For one active finite grant, policy resolution used three SQL queries and the session used seven. For 25 and 100 grants across 26 plans, the same paths used two and six queries respectively. Each path ran twice at each size. The fallback to Free accounts for the extra query in the one-grant case. The test checks that query counts do not grow with the number of grants or plans.

`_effective` materializes every unrevoked grant whose end is future or unlimited, including scheduled grants. Its memory and Python processing therefore grow linearly with retained qualifying grants per identity. The test does not measure large histories or latency. This is a known scaling limit, not proof of bounded memory. Reassess it when observed per-account histories grow substantially or latency measurements warrant it. A streaming or database-side interval calculation must preserve overlapping and adjacent grants, priority and fallback before replacing it.

## Concurrency, privacy and rollback

Grant mutations lock user, identity and then grant or plan. The admin matrix serializes plan mutations. `test_same_operation_across_owners_has_one_winner`, `test_creation_before_save_forces_stale_matrix_rejection`, `test_replacement_retry_and_rollback` and `test_erasure_races_membership_writes` cover those boundaries.

Invitation acceptance locks the owner and invitation, verifies inbox evidence and creates a grant in one transaction. Proof is bound to the invitation, identity and session. `test_proof_bound_to_account_and_session_and_retry` and `test_valid_proof_accepts_once` cover the normal and replay paths. Synchronized PostgreSQL tests exposed and verified a fix for a stale joined-row race. Same-account contenders return one grant and one replay. Different-account contenders return one grant and one generic denial. The membership suite passed 54 tests after the fix.

The populated-upgrade harness at the earlier reviewed backend candidate checked granted and ungranted legacy users, protected saved data and the rollback refusal. It also checked that invitation proof and the migration ledger survive the refusal. Repeat it on the final candidate.

No exception or skip is approved. Record the final verifier, populated upgrade and strict gateway results separately. The source verifier's scenario inventory is not proof that each scenario ran.
