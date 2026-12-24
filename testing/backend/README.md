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

The default command accepts only exact reviewed source findings. Strict mode rejects all findings.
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
Index the original specification scenarios in `scenarios.json`. Store reviewed source findings in `legacy.json`.
Keep raw logs, credentials and private URLs outside version control.
