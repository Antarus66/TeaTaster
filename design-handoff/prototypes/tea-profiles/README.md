# Tea profile prototypes

Keep the full research collection, including ideas set aside during design. The local branch `prototype/tea-profiles` holds the gallery at this same path. Its first preserved snapshot is `79747bb`. The branch is independent of the application catalog.

In the existing research checkout, open `design-handoff/prototypes/tea-profiles/index.html`. The gallery links to the original forms, Tea Atlas, projection and label studies, geometry experiments, sparse examples, comparison views and both panel revisions. Open `README.md` there for the source map. The interactive studies run offline.

To open another copy from a repository with the local research branch, run these commands from the repository root on macOS. They extract the prototypes into a new directory without changing your checkout.

```sh
study="$(mktemp -d)"
git archive prototype/tea-profiles design-handoff/prototypes/tea-profiles frontend/design-system/tokens/tokens.css | tar -xf - -C "$study"
open "$study/design-handoff/prototypes/tea-profiles/index.html"
```

The branch contains all 21 HTML exports, six animations, the story sources, fixtures, coordinates, selected stills and a checksum manifest. Extra diagnostic screenshots stay in the local research checkout. The original external study and all previous exports remain in place. Keep them through cleanup and archival of this change.

Only Mist study with shallow folds and the original Full wheel badges was selected. The application adds five intensity levels and draws unscored selections at level 4. Earlier studies retain their original behaviour.
