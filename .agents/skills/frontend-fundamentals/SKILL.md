---
name: frontend-fundamentals
description: Apply Toss Frontend Fundamentals when implementing, refactoring, or reviewing frontend code for readability, predictability, cohesion, and coupling.
---

# Frontend Fundamentals

Use the [English code quality guide](https://frontend-fundamentals.com/code-quality/en/code/) as the source for this project-local skill. It is maintained by the [Frontend Fundamentals project](https://github.com/toss/frontend-fundamentals). Follow repository instructions and existing design-system and verification requirements first.

## Workflow

1. Read the relevant code and understand its behavior, ownership, and existing tests before changing it.
2. Assess readability. Use descriptive names for complex conditions and domain concepts, keep execution paths easy to follow, and extract implementation details when that helps the reader.
3. Assess predictability. Make names, return types, and side effects match the expectations of callers. Avoid hiding unrelated actions inside a function.
4. Assess cohesion. Keep code that changes together close to its owner. Consolidate constants that represent the same domain rule while preserving independent concepts.
5. Assess coupling. Give modules clear responsibilities and avoid unnecessary dependencies. Small duplication can be preferable when sharing would bind unrelated behavior.
6. Choose changes appropriate to the task. Avoid reorganizing unrelated code, introducing abstractions solely to satisfy a rule, or applying fixed numerical thresholds mechanically.
7. Verify behavior using the checks appropriate to the change. For reviews, explain concrete findings, their consequences, and a suggested improvement.

Consult the guide's examples when a tradeoff is unclear, especially [naming conditions](https://frontend-fundamentals.com/code-quality/en/code/examples/condition-name.html), [colocating related files](https://frontend-fundamentals.com/code-quality/en/code/examples/code-directory.html), and [allowing duplication](https://frontend-fundamentals.com/code-quality/en/code/examples/use-bottom-sheet.html).
