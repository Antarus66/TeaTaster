# Python style checks

## Setup and checks

Use Python 3.12. Run these commands at the repository root.

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r testing/backend/requirements-dev.txt
ruff --version
python3 testing/backend/verify.py
python3 testing/backend/verify.py --strict
```

Check for Ruff 0.14.10. Keep the environment active.
Use the [verification guide](README.md) for all prerequisites and results.

For a local style check, run both commands.

```sh
ruff check --config backend/pyproject.toml --no-cache --no-fix backend testing/backend
ruff format --config backend/pyproject.toml --no-cache --check backend testing/backend
```

The lint check reports a rule and a source line. Its fingerprint includes all lines of the violation.
The format check reports each affected file. Its fingerprint includes every byte in the file.
Neither check edits the source. If Ruff cannot run, install the pinned version and check the configuration.
Correct syntax errors before you repeat the checks.

## Rules and scope

The [configuration](../../backend/pyproject.toml) applies to backend code and the verification harness.
Include settings, commands, tests and new Python files. Use the same configuration for both directories.

| Rules | Purpose |
| --- | --- |
| E, W | Check Python style, including 88 columns for code and 72 for standalone comments and docstrings. |
| F, I | Check name use and import order. Treat `config` and `tea` as first-party packages. |
| N | Check Python names. |
| B, UP | Detect common errors and check Python 3.12 idioms. |
| DJ | Check Django conventions. |
| C901 | Allow McCabe complexity up to 10 per function. |
| PLR0912 | Allow up to 12 branches per function. |

Use four spaces per level. The project uses the [PEP 8 team agreement](https://peps.python.org/pep-0008/#maximum-line-length) for 88 columns.
Review long URLs, single words and directive comments manually. Ruff can exempt them from its length checks.
The stable rules need no formatter exceptions.

The only project exclusion covers `backend/tea/migrations/`. Keep generated migration history intact.
The compatibility stage still checks this directory. The exclusion does not cover commands, models or tests.

## Review

- Use lowercase package names and snake_case modules and functions.
- Use CapWords for classes and uppercase names for constants.
- Use explicit imports. Spell `serializers` in full.
- Include the role in names such as `TastingDetailView` and `TastingSubmissionSerializer`.
- Name operations for their effect. Prefer `save_tasting` to `process`.
- Check schema component names before you rename serializers.
- Compare the generated API and runtime behavior after each change.
- Record the owner, scope, reason, evidence and removal condition for each exception.


Check the decision behind each finding. Extract cohesive policy or a
separate traversal with its own test. Long declarations can express one
schema. Short hooks and repeated limits can have independent owners.
Review length and similarity by responsibility and caller. Keep the
same limits for application code, fixtures and the verification tools.
