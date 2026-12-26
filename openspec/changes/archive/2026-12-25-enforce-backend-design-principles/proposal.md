# Proposal

## Why

The backend passes its current checks even though a query can import a write service and the test inventory would accept the loss of 64 of today's 102 Django tests. A rating edit also reads picks once per infusion, increasing total SQL statements from 9 to 28 between one and twenty groups.

## What Changes

- **Build the safeguards first.** Extend the [backend verifier](../../../../testing/backend/verify.py) with mandatory checks for dependency direction, narrow interfaces, policy ownership, duplicated logic and complexity. Add behavioral tests for substitution and a repeatable review of the design decisions that require judgment.
- Protect existing application and harness tests by identity. Retain the original references, every assertion and the empty legacy list. Demonstrate that each new check catches a broken example before editing production code.
- Audit the entire backend and its verifier against all five SOLID principles, DRY and KISS. Resolve every confirmed violation, including findings beyond the initial review. Record the evidence for intentional differences.
- Start with the verifier itself. Then isolate production settings, simplify database jobs and wheel seeding, centralize provider policy, separate observation input and output, reuse result loading and clarify sharing and trash writes. Keep changes small enough to test and revert separately.
- Require the same external behavior on fresh and populated installations. Preserve every existing specification and the unmodified client. Block integration on any unresolved violation, regression or missing required check.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `backend-architecture-verification` gains enforceable design checks, protection for additional regression tests, bounded result loading and evidence requirements for architecture reviews. All existing requirements and scenarios remain in force.

## Impact

The verification owner maintains `testing/backend/`, `backend/pyproject.toml`, `backend/AGENTS.md` and the backend section of [the architecture](../../../architecture.md#backend-architecture). The infrastructure owner handles `backend/config/`. Within `backend/tea/features/`, accounts owns sign-in, wheels owns publication and seeding, collection owns tea inputs, tastings owns saves and results, sharing owns grants and public reads, and tastings/trash owns deletion. Review `tea/common/`, discovery, commands and tests with their callers.

Preserve Django Admin, the browser client, `testing/mock_wsgi.py`, deployment jobs and fixtures, OAuth callbacks, API and OpenAPI contracts, sessions, signed cursors, saved data and all migration and seed identities. Keep the existing dependencies, design system, Storybook stories and visual references. This change introduces no user interface, deployment or business rule change.

**Parallel implementation.** No active change is a prerequisite. Finish harness integration before production edits. Independent feature work can then use the verified contracts in [the design](design.md). Serialize edits to `backend/config/` with `harden-production-deployment`, which retains deployment policy, launch scripts, Compose and staging evidence. This change owns internal restructuring and compatibility checks. `enforce-frontend-architecture` owns frontend code and its root guidance changes. Test each client against its recorded backend revision and coordinate any combined comparison. `extend-selected-wheel-segments` owns renderer geometry and stories. It consumes unchanged wheel data. Leave those changes and their specifications intact.
