# Backend verification

Run the following commands at the repository root. Use Python 3.12 and Docker Compose v2 with a running engine.

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r testing/backend/requirements-dev.txt
PYTHONPATH=testing/backend python3 -m unittest discover -s testing/backend/tests
python3 testing/backend/verify.py
python3 testing/backend/verify.py --strict
```

The default command rejects all findings. The explicit `--strict` form has the same effect.
Keep `legacy.json` empty of findings. The command rejects a restored entry, including an obsolete one.
Both modes require every stage to run. Neither mode updates the reference.

## Interfaces

Use absolute pathlib paths for the repository root and reference directory.
Import `Finding`, `Stage` and `fingerprint` from `contracts`. Return a list of stages.
Test each interface with local fixtures. Use the same contract tests in every worktree.

| Owner | Interface | Stage names |
| --- | --- | --- |
| Style | `style.check(root)` | lint, format |
| Boundaries | `boundaries.check(root)` | boundaries |
| Compatibility | `compatibility.check(root, reference)` | build, database, migrations, seed, system, drift, tests, schema, cleanup |
| Integrator | `verify.py`, contract tests and reference files | harness, reference, scenarios and combined report |
| Architecture | [System design](../../openspec/architecture.md) | Manual review |
| Instructions | Agent files and OpenSpec configuration | Manual review |

Use `Stage(name, outcome, diagnostics=(), findings=())`. Supply tuples for messages and findings.
Use `pass`, `fail` or `blocked`. Explain each failure or missing prerequisite.
Report source violations as failures with findings only. Use diagnostics for tool failures.
Use `Finding(path, rule, correction, identity, line=None)`. Use a relative POSIX file path.
Use the fingerprint of the exact source line or offending syntax. Use file bytes for formatting.
Use the source line number when available. It does not affect the identity.

## Reference format

Use UTF-8 JSON files in `reference/`. Keep the original application revision
`4e258406b4abc115227e2259398ab947a5edc74b`. Store the parsed API in `schema.json`.
Record the migration files, seed identifiers, test IDs, versions and commands in `runtime.json`.
Index the original specification scenarios in `scenarios.json`. Preserve the revision and tool versions in `legacy.json`.
Keep raw logs, credentials and private URLs outside version control.

## Results and recovery

- Read the [style](style.md), [boundary](boundaries.md) and [runtime](compatibility.md) procedures.
- A PASS result covers the named stage. Read the location and correction for each source finding.
- A FAIL result indicates a violation or failed command. A BLOCKED result indicates an incomplete check.
  Check the reported prerequisite. Repeat the failing command in isolation. Repeat the full command after a fix.
- The scenario index uses capability, requirement and scenario as the key.
  A passing inventory check proves that the original headings remain present.
  Record the test or manual steps, revision, result and gap for each scenario.
  Treat absent execution evidence as unverified. Keep later additions and harness scenarios separate.

## Review and maintenance

Follow the [manual review](../../openspec/architecture.md#review-a-change) for behavior that static checks cannot prove.
Follow the [verification requirements](../../openspec/specs/backend-architecture-verification/spec.md).
Compare the [HTTP contract](http_contract.py) with the original code. Check documentation and non-schema paths too.
Record each exception with its owner, scope, reason, evidence and removal condition.
Never add an exemption to pass a check.

Use the original Git commit for independent reference checks. Compare the observed files in a temporary directory.
Keep the original reference files and digests intact during the refactor.
A future intentional contract change requires a separate specification and explicit review of the reference diff.
Never accept a new snapshot solely because the current implementation produced it.


## Populated installations

Run `python3 testing/backend/upgrade.py` from the repository root.
Use the same prerequisites as the main command.
The check creates synthetic data with the original code and copies it into an isolated PostgreSQL project.
It checks model metadata, permissions, migration records, signed state and saved results.
The candidate then writes to the copy. A third project checks the result with the original code.
Each project removes its own volume. Keep the source revision available in local Git.

## Compatibility exceptions

The backend maintainer owns these narrow directives. Review each one with the associated tests.
Do not widen them to a file or a directory.

| Location | Reason and evidence | Removal condition |
| --- | --- | --- |
| `tea/features/wheels/models.py` DJ001 | Seeded nodes need unique keys. Many custom nodes need SQL NULL. Registration tests insert two custom nodes. Migration checks preserve the field. | Remove if Ruff recognizes this case or a separately approved data change replaces the field. |
| `config/deployment.py` N818 | The original exception type identifies invalid settings in preflight and startup diagnostics. Deployment tests check invalid inputs. | Remove after explicit review of a diagnostic name change. |
| `config/production.py` E402 | Check the host and job credentials before loading shared settings. Test both production jobs in the release rehearsal. | Remove if startup can keep the validation order with top-level imports. |
| `tea/models.py` import groups | Preserve the registration order and fresh permission IDs. See `test_registration.py` and the populated check. | Remove if import sorting preserves the original discovery order. |
