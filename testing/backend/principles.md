# Backend implementation and policy checks

Run `python3 testing/backend/verify.py` from the repository root.
Follow the [setup and design review](README.md#design-review) and the
[feature boundaries](boundaries.md). To repeat the focused tests, run

```sh
PYTHONPATH=testing/backend python3 -m unittest discover -s testing/backend/tests -p test_principles.py
```

The `principles` stage reads Python files in `backend/` and `testing/backend/`
without importing or changing them. Files outside version control count too.
The existing compatibility checks protect `backend/tea/migrations/`. Keep its
historical files unchanged.

A missing directory or a read error blocks the stage. Restore the named
input and repeat the run. A **SYNTAX** finding identifies the file and
line to correct, including malformed source encodings. Check supported
Python versions and review any dynamic imports separately.

## Duplicate bodies

**DUPLICATE_BODY** lists each copy and a short shared fingerprint.
The check covers functions, methods, nested functions and async definitions,
including tests and verification code. It removes one leading docstring,
then requires at least five top-level statements in the body. It compares
the complete syntax under those statements, including nested branches.
A match requires both the same fingerprint and equal syntax. Moving
lines, renaming the enclosing function or changing spacing leaves the
match intact. Identifiers, literal values, order and control flow matter.

Keep one implementation for the shared decision. Review shorter code and
different implementations that could drift together. Keep independent
test expectations, distinct permissions and unrelated limits separate.
For example, page size and purge limits have different callers and risks.

## Shared helpers

**COMMON_CONSUMERS** requires at least two production feature consumers for
each public module-level function or class under `backend/tea/common/`.
Move a single-use helper to the reported feature. Remove unused helpers
after checking framework registration and external callers.

The stage follows explicit absolute and relative imports, local aliases,
qualified references, named import re-exports in common modules and calls
between common helpers. Only features reached through those dependencies
count. Importing a module alone gives no credit to its members. Private
support functions can connect a caller to a helper. They do not count as
additional consumers. Multiple uses from one feature count once. Trash
has its own identity, `tastings.trash`. The harness and application tests
under `tests/` or named `tests.py`, `test_*.py` or `*_test.py` are excluded
from consumer and policy counts.

Check the actual uses when reviewing a change. Static imports alone cannot
prove runtime use. Review wildcard imports, rebinding, type-only imports,
dynamic registration, string references and computed attributes manually.
Check shared constants and declarations separately.

| Public helper | Production consumers to review |
| --- | --- |
| `InspectionAdmin` | Tastings and wheels admin registration |
| `page`, `page_schema` | Collection and trash list views |
| `filter_by_owner` | Collection views, tasting queries and trash queries |
| `StrictFieldsMixin` | Collection, sharing and tasting metadata serializers |

## Policy owners

The following rules report every site when a production decision has
multiple owners. They recognize specific syntax. Review renamed symbols,
indirect calls and other equivalent decisions with the affected tests.

| Rule | Detection and correction | Manual review |
| --- | --- | --- |
| **PROVIDER_INVENTORY** | Use one literal tuple, list or set named `PROVIDERS` for preflight and settings. Import it at other sites. | Compare installed providers, credential pairs, choices and explicit callback bindings against independent expectations. |
| **GITHUB_SELECTION** | Keep the conjunction of the GitHub comparison and `LOCAL_GITHUB_CALLBACK` in one accounts decision. | Check both login and callback dispatch. Preserve the separate request host check and test the other providers. |
| **SHARE_REVISION** | Assign `uuid4()` to `share_revision` at one sharing site. The check recognizes attribute assignments, keyword values and UUID import aliases. | Verify generation and save counts under the caller's lock, including withdrawal and trash. Keep the model default and persist existing revisions without rotating them. |

Record the caller, evidence and disposition for each review. A clean
source check still needs the behavioral tests and design review.
