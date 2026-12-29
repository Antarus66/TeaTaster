# Reviewing sensory descriptors

The private Django command runs in the API environment. Restrict command
access to authorized operators. A catalog reviewer decides which meanings
are equivalent. The reviewer and operator names in the file and command
record accountability. Access to the shell and database controls who can
run the command. There is no public review endpoint. In a separated-role
installation the API role has read-only access to the decision ledger and
archive. Use an authorized maintenance session with the migration role to
apply a signed-off batch.

## Audit first

Use an installation with the vocabulary and collection migrations applied.
Keep the report, input and results in restricted storage outside the checkout.
Use UTF-8. Exclude personal tasting data, credentials and links from evidence.

```sh
umask 077
python manage.py review_descriptors > inventory.json
python manage.py review_descriptors audit \
  --pair descriptor:seed:lime descriptor:seed:lime-fruit > nominated.json
```

Audit is read-only. Repeat `--pair` with exact descriptor keys or UUIDs to
nominate possible synonyms even if they share no spelling. Nominations leave
the inventory digest unchanged. Each candidate lists its canonical `ids`,
complete `subjects`, matching languages, earlier current decisions and
conflicts. Look up each subject in `descriptors` for its raw names, type,
seed, prior keys, family paths, local labels, rings, publication contexts
and usage count. Match each publication scope against `editions` for the
design, revision and historical translation sources. The report aggregates
saved observations across infusions,
including trash. It omits owner and tasting identities and private notes.

In the original fixture, TeaWheel has 136 choices and TeaRoom has 142.
The 48 shared UUIDs count once, giving 230 active choices. Seven more
appear only in historical material. The 237 physical descriptors initially
represent 237 meanings. A merge retains the physical rows as well as all
existing selection IDs. Use `summary.active_canonical` to count meanings in
active collections, `summary.canonical` to count all meanings and
`summary.unresolved` to count open pairs. A customized installation can
have different counts.

### Reading the evidence

The audit compares each language separately using Unicode NFC, case folding
and whitespace folding. It preserves accents, scripts and original labels.
Read the source and local names in all three languages alongside the family
path, ring, type, retired state, archives, published translations and prior
decisions. An approved translation alone cannot establish equivalence.

| Example from the original catalog | What to check |
| --- | --- |
| Sandal and Sandalwood | One UUID has two captions. There is no pair to merge. |
| Lime and Lime | Compare the fruit in `lime-fruit` with the mineral in `lime`. Keep the senses separate. |
| Muscat and Nutmeg | Check the Czech match between `muscat` and `sample-9-2` against grape and spice contexts. |
| Raw ground and Damp soil | Compare moisture and earth in `raw-earth` and `sample-11-3`. |
| Skin and Leather | Review `skin` and `sample-15-2` in context despite shared Ukrainian and Czech labels. |

These are prompts for review. No pair is preapproved. It is valid to stop
after audit with every descriptor unchanged.

## Prepare one reviewed batch

Copy `version` and `source_digest` from the exact audit. Assign a fresh UUID
to the batch and to each decision. Copy each candidate's entire `subjects`
array unchanged, including every previously absorbed alias. The context
digests bind the review to its expected memberships and aliases. The
following template is deliberately incomplete and unapproved.

```json
{
  "version": 1,
  "source_digest": "<inventory digest>",
  "batch_id": "<new batch UUID>",
  "decisions": [
    {
      "id": "<new decision UUID>",
      "subjects": [
        {"id": "<UUID>", "key": "<key>", "context_digest": "<digest>"},
        {"id": "<UUID>", "key": "<key>", "context_digest": "<digest>"}
      ],
      "outcome": "defer",
      "survivor": null,
      "reviewer": "<reviewer>",
      "rationale": "<why this outcome follows from the evidence>",
      "evidence": "<source and language checks>",
      "supersedes": [],
      "reserve": [],
      "approved": false
    }
  ]
}
```

- Use `distinct` to keep two meanings separate. A later merge must explicitly
  list each applicable distinction's decision UUID in `supersedes`, including
  stale distinctions. A change to the evidence reopens review.
- Use `defer` for uncertainty. The pair stays in the queue. Leave
  `supersedes` and `reserve` empty.
- Use `merge` only with independent evidence for equivalence. Set `survivor`
  to the canonical subject UUID that will receive future assignments. For
  every other outcome leave it null. A retired or provisional descriptor,
  incompatible type, collision in a collection, draft, archive, revision,
  publication or stored tasting blocks the merge.
- For a reviewed identity, `reserve` may list subject UUIDs whose exact
  authoring scope, parent, type and three labels the reviewer wants to
  protect in keyless entry. The binding expires if its evidence changes.
  Similar spellings and other contexts remain eligible for review.

Use canonical lowercase UUIDs. Include all fields and no extras. Each
descriptor may occur in only one decision per batch. Only the reviewer
should set `approved` to true after checking every subject and outcome.

## Preview and apply

Before any real application, verify the matching application and database
[backup and isolated restore](../deployment/HOSTING.md). Pause catalog edits.
Retain the original audit and the approved manifest. Run a dry run and
inspect canonical counts, redirects, changed memberships, local overrides,
conflicts and publication fingerprints.

```sh
python manage.py review_descriptors dry-run reviewed.json > preview.json
```

If review and preview agree, run the exact approved input with the
accountable operator's identifier. Never apply the example template.

```sh
python manage.py review_descriptors apply reviewed.json --actor "$OPERATOR" > result.json
python manage.py review_descriptors audit > after.json
```

Compare `changes` to the preview and `after.json` to the original audit.
Verify that each alias points directly at its survivor, physical counts
are unchanged, canonical counts match the projection and publication
fingerprints match exactly. Each existing membership keeps its original
selection UUID through `source_descriptor` when needed. Sparse overrides
preserve local names. New assignments use the surviving UUID. No edition is
published and no observations or receipts are changed.

## Failure, retry and correction

The catalog lock serializes applications. The command checks committed IDs
before source freshness. For a lost response retry the identical batch.
A successful replay returns the stored changes with `replayed` set to true.
Any invalid decision rolls back the entire batch. On stale evidence audit
again and obtain a fresh review. Never edit a committed record or reuse a
decision ID for another payload.

To correct a mistaken merge, run a new audit. Require an unchanged,
active merge record and separately review its stored before-state against
current usage. Create a fresh batch and decision with outcome `compensate`,
`subjects` copied from that merge's `changes.after`, `survivor` set to null
and `supersedes` containing only its decision UUID. Supply the new reviewer,
evidence, rationale and approval. Preview the restored redirects and exact
memberships before applying. Later dependencies can prevent a lossless
correction. Stop for renewed review if the command rejects the reversal.

For a failed schema cutover, pause writes and use the matching protected
application and verified backup in the recovery process. Reconcile later
writes and removals before resuming service. Preserve later user data and
use a reviewed correction for a committed identity decision.
