# Flowing hues verification

## Reference and base

Original checkout `tea-taster` on main at a02b5ed. Isolated integration uses `codex/parallel-integration-flow-d28` with `select-versioned-tasting-wheels` at 6328e17 and availability code through 8a39df1. The source checkout and the wheel team's branch retain their local changes. Baseline OpenSpec validation passed 37 items in main and 38 on the integrated base. The 10 original catalog tests and three Minimalist tests passed with the disposable PostgreSQL stack and Vitest jsdom environment.

| Fixture | Families | Subgroups | Unique seed keys | Fresh fruit | Artwork | Revision |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Original Minimalist from `backend/tea/seed/minimalist.json` | 16 | 0 | 144 | 20 | 1 | 1 |
| [Successor](references/vocabulary.json) | 16 | 44 | 136 | 12 | 2 | 3 |

The retained keys map to the same aroma UUIDs, including sample-3-9 for Peach and bergamot for Bergamot. Resolve them on each installation. The public wheel exposes only revision and root. Full reads pair revision 3 with key minimal and style minimalist. Revision 3 was unused at this baseline. The availability migration is 0019. Use 0020 for a successor migration if needed.

All vocabulary labels were compared with the English, Ukrainian and Czech study in sequence and matched the original seeds. The eight captures in design.md record the acceptance states. Expect 16 white seams and 28 internal wash boundaries. On the original live Storybook, opening Sweet blossoms and pressing Escape restored the overview on wide English and compact Ukrainian and Czech. No application deployment or change to the original catalog is part of these checks.

## Ownership

One change with asynchronous tasks. The wheels owner handles publication and backend tests. The artwork owner handles SVG rendering. The model owner handles shared coordinates, eligibility and previews. The coordinator integrates the companion browser, screen usage, API and gateway checks, and owns the OpenSpec checklist. Keep the approved live study in its original checkout while verifying replacement.
