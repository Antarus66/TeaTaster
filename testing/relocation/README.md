# Prove correction discovery with one browser build

Use Python 3.12, Node 24, Docker Compose and the project's Playwright Chromium.
Run the following command at the repository root.

```sh
python3 testing/relocation/verify.py
```

Add `--fixture` to check only Django, schema validation, generation,
pair freshness, incompatible aliases and Playwright test discovery.
The full command needs the v2 browser. It builds the strict web image
once and sets `TEA_API_VERSION=v2` at runtime.

The runner copies tracked frontend files into a temporary directory.
It publishes the two-target pair only in that copy, starts a new
loopback-only Compose project, mounts the mock OAuth adapter and
removes the project and temporary data at the end. Use a clean
candidate so the copied files include every intended change.

The alternate PATCH is registered in the test URLConf and schema only.
The browser test changes a file mounted read-only by the API to switch
the advertised correction and reorder the next timeline link. The
canonical GET stays available in every phase. Django tests require
405 on the inactive PATCH and 412 for a proof from the earlier phase.

Playwright signs in through mock OAuth, seeds 21 synthetic results via
v2, filters the timeline, follows the advertised continuation and
edits a rating. It repeats that journey with the moved PATCH, verifies
zero writes when the action is missing, and rejects a moved 200 that
omits only `data.saved_at`. An independent read checks the committed
result. The trace reports the web build identity, request counts,
control destinations and zero legacy calls. Any failed assertion
stops the run. Keep this evidence separate from production pair checks.
