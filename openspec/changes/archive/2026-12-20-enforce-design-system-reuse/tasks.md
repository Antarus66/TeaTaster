# Tasks

Start section 1 independently. Own verification tooling, baselines and final package changes. Run frontend commands from `frontend/`. Use the [proposal](proposal.md) for scope and the [design](design.md) for integration decisions.

Complete local sections in order. A task ending in .3 publishes the output of that section only after its checks pass. Make the tested changes available to dependents. Before crossing a dependency check, confirm all tasks through each named milestone are checked in the active or archived tasks.md and the tested output is present in this checkout. If anything is missing, leave the check open and pause only this section and its dependents. Planning completion alone does not count.

## 1. Verification rules and board inventory

- [x] 1.1 Build independent source-boundary fixtures for CSS, JSX, vendor imports, fonts, SVG and bypassed controls. Verify expected violations and valid token, inherited paint and catalog data cases in isolated tests.
- [x] 1.2 Define the visual manifest with the 19 board IDs, viewports, locales, deterministic inputs and owners from design.md. Test uniqueness, missing-case failures and coverage of the updated export.
- [x] 1.3 Prepare isolated regression fixtures for one changed pixel region, one missing story and one inaccessible control. Verify actionable separate reports without changing package configuration or writing baselines.

## 2. Verification command and regression harness

- [x] 2.0 Verify prerequisites — `add-design-system-storybook` 2.3. Confirm the corresponding outputs and passing checks before continuing.
- [x] 2.1 After the tooling handoff, integrate source checks with lint and npm run verify:design. Verify an intentional violation identifies a file, line and remedy and that legitimate dynamic wheel colors pass.
- [x] 2.2 Connect the existing Storybook coverage report and pinned browser harness in reporting mode. Test the comparison and diff path against fixtures and confirm expected images are unchanged on failure.
- [x] 2.3 Document environment setup, approved baseline updates and separate authenticated checks. Verify the commands run from a clean checkout, reporting missing feature cases as outstanding until final integration.

## 3. Final integrated release checks

- [x] 3.0 Verify prerequisites — `define-design-tokens` 3.3, `build-atomic-components` 3.3, `add-design-system-storybook` 3.3, `migrate-frontend-to-design-system` 3.3, `redesign-tasting-review` 3.3, `redesign-mobile-tasting` 3.3, `redesign-history-filters` 3.3, `refine-history-cards-and-empty-results` 3.3, `refine-infusion-selection-states` 3.3, `align-ukrainian-tasting-copy` 3.3. Confirm the corresponding outputs and passing checks before continuing.
- [x] 3.1 Reconcile every board against the implemented stories and browser views. Check intended adaptations explicitly, record the approved reference comparison and version the deterministic baselines. Verify all 19 cases have reviewed evidence.
- [x] 3.2 Enable strict reuse and story coverage checks, then run npm run verify:design, npm run lint, npm run typecheck, npm test, npm run build and npm run build-storybook. Require passing reports with no outstanding bypasses or missing examples.
- [x] 3.3 Run browser journeys against the disposable authenticated stack plus the additional size, keyboard, touch and bilingual checks. Confirm all required comparisons and journeys passed, list skipped or device-only checks separately and preserve failure evidence before sign-off.

## Read-only scheduling check

Run this from the repository root with Python 3.9 or later before choosing parallel work and after sharing completed milestones. It reads the implementation map and task lists, including archived predecessors. It rejects missing references, dependency cycles and out-of-order completions. NEXT indicates an available task, WAIT lists unmet prerequisites and DONE indicates a completed list. Verify the actual outputs in the target checkout before marking any prerequisite check. OpenSpec planning status does not enforce these cross-change dependencies.

```sh
python3 - <<'PY'
from pathlib import Path
from graphlib import TopologicalSorter
import re
root = Path("openspec/changes")
def read(name, file):
    path = root / name / file
    if not path.is_file():
        path, = (root / "archive").glob("????-??-??-" + name + "/" + file)
    return path.read_text()
plan = read("define-design-tokens", "proposal.md")
names = re.findall(r"^\| [A-Z] \| `([a-z-]+)` \|", plan, re.M)
assert len(set(names)) == len(names) == 11
edges, done, order = {}, set(), {}
for name in names:
    tasks = read(name, "tasks.md")
    order[name] = []
    for mark, number, line in re.findall(r"^- \[([^\]]*)\] (\d+\.\d+) (.+)$", tasks, re.M):
        key = (name, number)
        assert key not in edges
        parents = order[name][-1:]
        if number.endswith(".0"):
            gates = re.findall(r"`([a-z-]+)` (\d+\.\d+)", line)
            assert gates, key
            parents = parents + gates
        edges[key] = set(parents)
        order[name].append(key)
        if mark.strip().lower() == "x":
            done.add(key)
    assert order[name] and order[name][-1][1] == "3.3", name
for key, parents in edges.items():
    assert parents <= edges.keys(), (key, parents - edges.keys())
    if key in done:
        assert parents <= done, (key, "out of order", parents - done)
list(TopologicalSorter(edges).static_order())
for name in names:
    task = next((k for k in order[name] if k not in done), None)
    if task is None:
        print("DONE", name)
    else:
        missing = sorted(edges[task] - done)
        print("WAIT" if missing else "NEXT", *task, *("needs " + " ".join(k) for k in missing))
PY
```

## Integrated verification

On 20 December 2026 the final Node 24 run passed lint, type checking, 48 frontend unit tests, the production build, static Storybook build, 79 catalog checks and all 19 reference comparisons. The clean checkout also completed installation, design verification and production build. See frontend/verification/README.md for fixture adaptations and rendering bounds.

The disposable Compose project passed 66 browser journeys with mock OAuth and a temporary publication account. No browser tests were skipped. Django passed 24 tests, migration drift and schema validation. Touch and reduced keyboard space used Chromium emulation. No physical keyboard on a phone or external OAuth service was exercised.
