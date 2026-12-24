# Tasks

Use the [design](design.md) and [acceptance criteria](specs/backend-architecture-verification/spec.md). Paths below start at the repository root unless a group specifies a directory.

```text
             +--> 2 Architecture ----+
             +--> 3 Instructions ----+
1 Contract --+--> 4 Python style ----+--> 7 Integration --> 8 Acceptance
             +--> 5 Boundaries ------+
             +--> 6 Compatibility ---+
```

Groups 2 through 6 share a starting revision. Each group can run independently after group 1. Each owner reports task IDs, files, test results and gaps. Only the integrator edits this checklist, shared interfaces and reference files. Keep each group's temporary inputs separate. The Parallel Apply skill schedules one worker per change. The groups describe parallel work within that unit.

## 1. Establish the shared contract

Start here. The integrator owns `testing/backend/contracts.py`, `testing/backend/tests/test_contracts.py` and the shared instructions in `testing/backend/README.md`.

- [ ] 1.1 Check the worktree and revision against `4e25840`. Record any backend differences before selecting the reference. Exclude application edits from this change.
- [ ] 1.2 Define the finding fields and stage outcomes from design section 5. Test a valid result, a finding, a blocked stage and invalid data.
- [ ] 1.3 Document the command, both modes, function signatures, reference format and ownership table. Check that each group can test its interface with local fixtures.
- [ ] 1.4 Record the local starting revision for groups 2 through 6. Check that each owner uses the same contract tests and distinct paths.

## 2. Document the architecture

After group 1, the architecture owner edits only `openspec/architecture.md`. This group can run alongside groups 3 through 6.

- [ ] 2.1 Add a section named `Backend architecture`. Distinguish current paths from the target tree. Account for all ten models, five features and nested trash.
- [ ] 2.2 Document layer responsibilities, package growth, shared code and criteria for another Django app. Trace a simple tea edit and a complex history query.
- [ ] 2.3 Explain the dependency arrows and public interfaces. Trace trash through link revocation without a reverse dependency from the tasting core.
- [ ] 2.4 Document model discovery, admin registration, URLs, adapters, commands and seed paths. Check every compatibility path against migration 0007 and both external fixtures.
- [ ] 2.5 Document the save and replay sequence from design section 2. Check the sequence against rollback, concurrent submission and conflict tests.

## 3. Connect agent and OpenSpec instructions

After group 1, the instructions owner edits only `AGENTS.md`, `backend/AGENTS.md` and `openspec/config.yaml`. This group can run alongside groups 2 and 4 through 6.

- [ ] 3.1 Add the root instruction and backend entry point. Check that both direct contributors to the same architecture section and command.
- [ ] 3.2 Write concise backend rules with ASD-STE100. Include naming examples, manual reviews and the exception policy. Check each instruction for one action and clear scope.
- [ ] 3.3 Add backend context and rules for proposal, design and tasks. Inspect the corresponding OpenSpec instructions for feature ownership, dependencies and evidence.
- [ ] 3.4 Add Apply and Archive guidance. Inspect the Apply and Archive instructions in a disposable copy. Preserve the existing schema, skill scope and UI prerequisites.
- [ ] 3.5 Review backend-only, UI-only and mixed examples from both entry points. Record which rules apply. Give the link list to the integrator for task 8.4.

## 4. Configure Python style

After group 1, the style owner edits `backend/pyproject.toml` and the files below in `testing/backend/`. This group can run alongside groups 2, 3, 5 and 6.

- [ ] 4.1 Pin Ruff in `requirements-dev.txt`. Document installation in `style.md`. Test the pin in a clean Python 3.12 environment.
- [ ] 4.2 Configure the width and rule families from design section 4. Inspect the effective settings for backend and harness files. Explain each exclusion.
- [ ] 4.3 Implement `style.py` with separate lint and format results. Test read-only execution in `tests/test_style.py`. Compare input bytes before and after each run.
- [ ] 4.4 Test valid code, imports, naming, unused variables, line length, Django rules and formatting. Check migration exclusions and missing-tool errors.
- [ ] 4.5 Report findings from the original backend without applying fixes. Check that a repeated run produces the same identities and counts.

## 5. Enforce module boundaries

After group 1, the boundary owner edits only `testing/backend/boundaries.py`, `testing/backend/boundaries.md` and `testing/backend/tests/test_boundaries.py`. This group can run alongside groups 2 through 4 and 6.

- [ ] 5.1 Define placement rules for the app root, feature layers and shared code. Test valid registration and new misplaced files, packages, serializers and views.
- [ ] 5.2 Resolve imports from syntax without running application code. Test absolute, relative, aliased and local imports in single modules and nested packages.
- [ ] 5.3 Reject forbidden dependencies from common code, models, services and queries. Test a permitted public interface and a forbidden import of another feature's view.
- [ ] 5.4 Detect cycles with a distinct node for trash. Test the graph in design section 2. Add a reverse edge to a fixture. Check the reported cycle.
- [ ] 5.5 Document each rule and correction. Test diagnostic locations, new untracked files, invalid syntax and dynamic imports. Report original findings without exemptions.

## 6. Check runtime compatibility

After group 1, the compatibility owner edits `compatibility.py`, `compatibility.md` and `tests/test_compatibility.py` in `testing/backend/`. This group can run alongside groups 2 through 5. Use disposable references only.

- [ ] 6.1 Document the isolated Compose procedure. Build the current backend. Test unique project names, local credentials, cleanup after failure and unchanged developer services.
- [ ] 6.2 Replay the nine original migrations on fresh PostgreSQL. Run the seed command twice. Check identifiers, published version and unchanged historical imports.
- [ ] 6.3 Run Django system checks. Run the migration dry run. Test pending model changes and changes to migration history in disposable copies.
- [ ] 6.4 Run the full Django suite on the original and current revisions. Compare the 38 original test identities. Test failure, missing tests and skipped tests in controlled fixtures.
- [ ] 6.5 Export the OpenAPI schema with warnings fatal. Compare all 23 original operations. Test a reordered mapping and changes to fields, authentication and component names.
- [ ] 6.6 Return separate results for each stage. Test missing Docker, unavailable PostgreSQL and invalid reference data. Check that diagnostics omit secrets and share paths.

## 7. Integrate the command and references

Wait for groups 2 through 6. The integrator owns `verify.py`, `reference/`, `tests/test_verify.py` and `README.md` in `testing/backend/`. Return defects to the original owner.

- [ ] 7.1 Combine the three check interfaces. Test deterministic reports, nonzero failure codes and incomplete stages. Include the harness tests in the documented procedure.
- [ ] 7.2 Generate the sanitized reference from the original revision. Compare the migration inventory, tests and parsed schema with the results from group 6. Check that no machine-local input is necessary.
- [ ] 7.3 Record only original style and boundary findings in `reference/legacy.json`. Check paths, rules, source identities and occurrence counts. Reject broad exclusions.
- [ ] 7.4 Test both modes with unchanged, duplicate, replacement, removed and recurring findings. Check exact formatting matches. Prove that neither mode updates the reference.
- [ ] 7.5 Index the original scenarios by capability, requirement and scenario. Check 17 specifications and 396 headings at the reference. Test that missing evidence stays unverified.
- [ ] 7.6 Document setup, failure recovery, exception review and reference maintenance. Check each command against the final file paths. Link the manual behavior review to the subsequent refactor.

## 8. Check the combined result

Wait for group 7. The integrator owns the acceptance record in `verification.md` beside this checklist. Keep the second change separate.

- [ ] 8.1 Run `python3 testing/backend/verify.py` from a clean checkout after setup. Require success with only reviewed legacy findings. Compare the references before and after the run.
- [ ] 8.2 Run the same command with `--strict`. Match its failures to the remaining legacy findings. Require both modes to pass on a clean fixture.
- [ ] 8.3 Introduce a forbidden import and a style violation in a disposable copy. Check that the default command rejects both. Check that a compatibility failure also stops acceptance.
- [ ] 8.4 Follow the final instructions from both directories. Check all links and OpenSpec guidance. Run `openspec validate establish-backend-architecture --strict`. Record any unrelated validation failures separately.
- [ ] 8.5 Compare the final diff with group 1. Require unchanged application code, migrations, application tests, runtime dependencies and UI. Record evidence or a gap for each harness scenario.
- [ ] 8.6 Record the revision, commands, results, remaining allowances and coverage gaps. Reserve full application review and strict enforcement by default for `refactor-backend-by-feature`.
