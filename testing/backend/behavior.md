# Backend behavior checks

Use the [verification environment](README.md) at the repository root.
Run the isolated settings tests separately from the Django suite.

```sh
PYTHONPATH=testing/backend python3 -m unittest discover -s testing/backend/tests -p test_configuration.py -v
```

Each job runs in a new interpreter with an explicit synthetic environment.
The fixture substitutes mounted credential reads and blocks opening environment
and secret files. The child reports only differing setting names and check
results. `mutated` identifies changes during import. `shared` identifies later
job mutations that reach the base through a shared object.

Use a disposable PostgreSQL project for the feature and integration tests.
The accounts suite intercepts provider requests and supplies synthetic profile
data. It requires no OAuth credentials or live provider.

```sh
PYTHONPATH=testing/backend python3 - <<'PY'
from pathlib import Path
from compatibility import fresh_stack

with fresh_stack(Path.cwd()) as stack:
    print(stack.manage(
        "test",
        "tea.features.accounts",
        "tea.features.tastings",
        "tea.features.sharing",
        "tea.tests.test_result_contracts",
        "tea.tests.test_contention",
        "--noinput",
    ))
PY
```

- `ProviderInventoryTests` checks the three supported providers independently
  and removes one from the login list as a negative control. `CallbackTests`
  builds fresh routes for each callback mode. Compare the authorization URL
  with the outgoing token request and check the returning identity.
  `ProviderTests` also covers missing credential fields and return paths.
- `ResultContracts` prepares saved data and authenticates before counting SQL.
  Each owner and public result requires three reads and zero additional
  queries during serialization. Omitting pick prefetch on five groups must
  trip that assertion. The rating check counts the row lock as a read and
  counts the rating update separately. The one, five and twenty group runs
  must have equal read counts, at most four, with a single batched pick read.
- `ReplayTests`, `ServiceTests`, `RevocationTests`, `SharingContractTests` and
  `TastingMoveTests` cover error precedence, retries, rollback and grant state.
  `ContentionTests` keeps the first transaction open until PostgreSQL reports
  the other connection waiting on it. A timeout fails the test.

Run both root verification modes for acceptance. Keep unexpected failures
visible and inspect diagnostics locally without copying raw logs or tokens.
