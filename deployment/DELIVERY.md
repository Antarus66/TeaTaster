# Rehearse a release without a provider account

The hosting branch already includes the reviewed launch work. It can build
and test with preview notices and synthetic data. No workflow in this
checkout is enabled on GitHub by a local commit. Keep both privileged
switches off until [provider setup](HOSTING.md) and its denial tests pass.

## Offline checks

Run these commands from the repository root with Python 3.12 and Node 24.
The policy check also needs PyYAML 6.0.3 and jq. The first command only
reads Git, selected source files and the public profile. It reports the
cached origin/main, the local revision, missing field names, preview status,
workflow hashes and cost inputs. Null prices are unknown. It never logs in,
reads a private settings file, prints contact details or authorizes a release.

```sh
python3 -B deployment/preflight.py
python3 -B -m unittest discover -s testing/deployment
python3 -B testing/deployment/workflows.py
actionlint .github/workflows/*.yml
```

For a clean, committed checkout, create an offline review bundle in a new
private directory. The output path must be outside the checkout. The ZIP
contains an explicit allowlist of Python modules, without settings, keys,
images, account code or evidence. The test extracts it into an isolated
directory and verifies a missing provider layer blocks execution.

```sh
review=$(mktemp -d)
python3 -B deployment/preflight.py --bundle "$review/controller.zip" > "$review/checkpoint.json"
python3 -B deployment/evidence_policy.py --bucket example-tea-evidence --service tea > "$review/policies.json"
```

Use [the recovery rehearsal](DRILL.md) and [the edge tests](EDGE.md) for
database and container checks. These use separate disposable projects. Keep
the review bundle and the results out of production evidence.

## Release the current main

Sign in as the repository owner. Open **Actions → Deploy production → Run workflow**.
Choose **main**, leave **release** selected and leave the revision and candidate
fields blank. Starting the run authorizes the maintenance window and publication
of this revision once its production checks pass.

The workflow pins the dispatch revision, waits for its protected push CI and
validates both release artifacts. During registration the current release
continues serving. Before maintenance the controller renders the replacement
with the protected inputs and compares the ledger, candidate, CloudFront
gate, Lightsail version, gateway identity and registry digests. It also
requires the recovery monitor to be reporting healthy observations.
An open gate with an empty ledger requires independent reconciliation.
Never initialize the ledger again or infer approval from a working site.

The controller closes only the checked gate version. An uncertain first
close leaves a durable lock. Check the actual gate and reconcile the lock
before retrying. After confirmed closure it drains writers, takes the
recovery point, migrates, prepares the service privately, waits
for the independent candidate evidence and passes the fingerprint to admission
in the same run. The separate evidence writers still supply performance,
host observations and the submitted and verified launch checklists.
Admission revalidates the live candidate, current recovery, checklist and
authority. Its public smoke test must pass within the existing opening window.
The final summary must show **Verified publish** and `admission-verified`.
Measure [public availability](AVAILABILITY.md) independently of run duration.

A first installation that returns `private-recovery-pending` stops after
private preparation. Complete the [first-install recovery procedure](DRILL.md#first-installation)
before using the existing candidate-specific **publish** operation. An expired
or interrupted attempt requires reconciliation before a fresh run.

## Manual preparation, admission and rollback

1. **Prepare release** requires the full successful main revision and explicit
   maintenance consent. The controller checks the owner, trusted workflow
   and latest push run for the selected SHA. It verifies both CI downloads
   and registers all three
   images before downtime. Follow the [pinning checks](HOSTING.md#owner-decisions). It closes the gate, drains writes, requires a new
   backup or an independently verified empty installation, runs provision
   and migrate in order and starts the private service. Existing databases
   require a recovery check here. A verified empty first installation
   [requires recovery after this workflow finishes](DRILL.md#first-installation).
   It returns `private-recovery-pending` and cannot open the service.
   A failed preflight leaves the existing service alone. A failed migration
   leaves access closed. The summary gives the candidate, run, revision,
   checks, pre-change backup age, estimated bills, risk and recovery target.
2. **Deploy production** requires the displayed candidate and revision, with
   publish or rollback selected explicitly. The protected checks must predate
   this new decision. The controller re-reads the live service, CI, evidence,
   private readiness and current authority. No build or migration runs here.
   After approval the edge allows public traffic for up to 120 seconds for
   the final smoke check. Normal admission requires a successful check and
   the same store version. Failure requests immediate closure. An interrupted
   smoke check expires at the edge even without a cleanup callback. Verify
   actual propagation on the authorized host.
3. For rollback, prepare a reviewed, compatible reversal from protected main
   as a distinct rollback candidate. Repeat all checks and select rollback
   in the second decision. Never restore over newer writes. Follow the
   [recovery procedure](../docs/privacy/recovery.md) if data must be recovered.

Every attempt is single-use, including failures and collisions. A crash may
leave a persistent target lock. Close access, verify edge state and source
writes, reconcile the lock, versioned decisions, migration status and latest
recovery point independently, then conditionally restore a **closed** state.
Never break the lock by age or reuse a dispatch. An ambiguous result needs
review before a new owner decision.

## Duties that still require protected setup

The tested controller is provider-independent. The account-specific
`tea_host.bindings()` layer is deliberately excluded from the controller ZIP.
Its [source](provider/tea_host) is separately packaged from the same
reviewed repository. The package alone cannot
run a deployment. Install and review that layer separately from application
code after the owner authorizes provider access. Never load a binding, policy,
credential or observation from a pull request or an image archive.

- Pin each numbered function, role and region separately. Use the handler
  `deployment.release_runtime.handler` with `TEA_ENVIRONMENT`,
  `TEA_CONTROLLER_VERSION_ARN`, `TEA_RELEASE_BUCKET`, `TEA_SERVICE` and
  reviewed `TEA_WORKFLOW_PINS` from the exact trusted main revision.
  Set `TEA_REVISION`, `TEA_CI_SHA256` and `TEA_BINDING_EXPIRES` from the
  [independent CI and source readback](PROVIDER-BINDINGS.md#numbered-installation).
  Bind the same revision, CI proof and expiry on both controllers.
  Recheck the controller ZIP digest and workflow hashes after any change.
  Test actual timeout, temporary storage, network and cost limits with
  synthetic data before using this path.
- Supply a read-only `github_token()` and `protections(revision, environment)`
  from independent provider readbacks. Verify every writer, reviewer rule,
  protected workflow, default branch, main-only environments, required CI
  and absence of bypass. If reviewers are unavailable the local fallback
  requires a verified sole owner, enforceable workflow protection and the
  same independently pinned hashes. Any gap blocks activation.
- Supply `storage` as a restricted S3 client. Use a separate private,
  encrypted, versioned evidence bucket. Render the proposed policy
  fragments with `evidence_policy.py`. Initialize once under setup authority
  with `Store.initialize()` and [the coordination records](DRILL.md#interrupted-preparation)
  after confirmed closure. For an existing site with an untouched original
  ledger, follow [manual adoption](MANUAL-BASELINE.md) instead. Never initialize on a
  failed read. Only conditional changes to the current lock are permitted.
  The two workflow roles can invoke their own controller only. They have
  no direct access to evidence or edge writes. Check effective permissions
  with the real provider before enabling either role.
- Supply `site` from independently reviewed configuration and live clients.
  The exact operations appear in [Controls](controller.py). Bind the
  reviewed manifest, cost approval, quota observations and alert delivery
  outside the request. Match the launch documents, current public profile,
  versioned credentials, database fingerprint and strict contract totals.
  Reject stale reviews. Fetch secret values only for the intended process.
  Keep configuration with secrets out of logs, state and workflow output.
- Connect the restricted registration worker in [image_worker.py](image_worker.py)
  through an isolated transport. Stream the verified bytes to a clean,
  disposable Docker daemon with only image registration authority. Do not
  try to run Docker in the controller. Check service image IDs, registry
  digests and the exact running deployment independently. Confirm the
  service history protects credentials and journal access is renewable.
- Connect gate readback, conditional closure, drain, emergency closure,
  private start, real backup and recovery verification, one-shot setup
  receipts and public smoke observation to the approved resources.
  Keep a separate restricted audit trail for failures. A test double or
  local timestamp cannot satisfy a provider check.

Store each independent record under
`releases/<service>/<kind>/<candidate>.json`. Use a separate writer for
each of `submitted`, `verified`, `bursts` and `observations`. Each object
carries the exact candidate, scope `host`, observation and expiry timestamps
with time zones, and its data. Checklist writers omit approval. The owner
decision supplies it. Do not mix independent database observations with
browser timings. Require the four [performance groups](HOSTING.md) and the
[combined launch checks](../testing/deployment/LAUNCH.md). A new version
during admission invalidates the decision.

## Cost review

Use integer USD cents for all lines from the checkpoint. Include the
first-year and renewal domain prices separately. Include the annual
mailbox charge in each alternative once. Exclude VAT already included
in these prices from the separate tax line. Use zero only for an
independently verified free item. The calculator reports first payment
and monthly cost using the higher annual price spread over twelve months,
rounded up. The review limits are $15 for hosting and $25 monthly overall.
Separate consent is required for every purchase, including one-time items.
Record storage, compute and transfer in comparable integer units per meter.
Warn at 70% and 90% and block projected exhaustion. Never enable paid
overages automatically. Recheck actual capacity on Lightsail and Neon.

## Integrated tasting styles and flags

The two applied histories meet at `0017_merge_styles_and_terms` with no
database operations. Keep both predecessors intact. The backend upgrade
check populates each historical path in a separate disposable database,
checks the combined state and confirms a second migration plan is empty.

Use [the flag guide](../docs/feature-flags.md). A flag can make the style
gallery available. The member entitlement still controls access to the
additional styles. Keep the provider key absent unless the operator
authorizes its use. For managed hosting, only the API receives the
optional server credential from the protected API inputs. Include a
rotation in the credential version and repeat the private checks. Verify
provider quota, data handling and charges before enabling real connections.

The CI contract job uses the isolated flag fixture and also runs with no
provider. The gateway job checks the disabled release, then recreates only
the API with the local fixture and checks the style interactions again.
Neither test needs a real SDK credential.
