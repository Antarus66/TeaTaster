# Wheel languages and historical coverage

Keep the previous client in service and pause catalog edits. Take a database
backup. Run the following in the new API environment. A fresh seed publishes
each edition with all configured names. Every new publication stores the names
together. Existing snapshots stay untouched. Migration 0011 keeps each mapping
from 0010 and identifies its language. The old command name `wheel_czech`
remains an alias for operators upgrading from that release.

```sh
python manage.py migrate --noinput
python manage.py seed_wheel
python manage.py wheel_translations export review.json
```

The export is catalog-only. Retain the reviewed file as the current-row audit
record. Match each UUID path to the names on its own publication. Compare the
ring, siblings, existing names and the use of the label as a chip.
The bundled mapping requires an exact match to the frozen edition. For each
other batch fill every missing label, set reviewer to the responsible person and decision
to a description of the meaning checks, including changed paths. Resolve
ambiguous senses with the catalog owner before setting approved to true.
Review retired and hidden catalog rows too. Preserve source, order, version,
path, publication, revision and existing approvals. The current visible labels
must match the head. Use NFC, no surrounding whitespace and at most 100
characters. Never resolve a historical rename by copying today's name.

```sh
python manage.py wheel_translations dry-run review.json
python manage.py wheel_translations import review.json
python manage.py wheel_translations check
```

If an installation still has only the original edition and missing labels,
the first seed waits at that edition. Run `seed_wheel` again after the import
to add the print edition. Repeat `wheel_translations check` and review the new head.

If a restored database has lost an editable name that survived in the
published snapshot, the export proposes the name from that exact snapshot.
Review it and import it as above. A conflicting nonempty name blocks export.
Rows outside the publication still require individual review.

On failure keep the old client. Export to a new file, reconcile the reported
version and ID, then repeat validation. Import locks the head and commits all
mappings together. An identical retry is safe. For later catalog edits inspect
the whole affected subtree in the new context before saving. Saving publishes
immediately. A correction belongs to a new version.

The project owner accepted the documented desktop and phone AI review for
[task 5.7](../openspec/changes/archive/2026-12-26-add-czech-language/evidence/ceremony-walkthrough.md).
It covers the recorded resources and both standard editions only. Deployment
requires separate approval, full stored coverage on each target, contextual
review of changed labels and custom versions, and successful private, public
and pre-upgrade draft checks.
Resume publication with upgraded writers only. Roll back the client first,
leave the additive migration in place and pause edits if reverting the server.
Run coverage again before re-enabling Czech. Leave migrations 0010 and 0011 in place on live data.
