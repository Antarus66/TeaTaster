# Read-only release inventory

Run the inventory from an operator session in Frankfurt while release stays
disabled. Start with a separately verified [release bundle](PROVIDER-BINDINGS.md#numbered-installation)
and the approved account, service and SDK version. For an inventory before
installation, compare against protected main. Review any proposed package
diff separately. Never install a package from a PR.

## Portable reader

From a trusted checkout with the operator scripts, create a new archive
outside the checkout. Pass the private bundle directory as `BUNDLE` and
the new output path as `READER`. Only the reader modules and selected
revision and hash fields enter this archive.

```sh
PYTHONPATH=deployment python3 -B - "$BUNDLE/manifest.json" "$READER" <<'PY'
from hashlib import sha256
import json
from pathlib import Path
import sys
from provider.binding_inventory import bundle
data = bundle(json.loads(Path(sys.argv[1]).read_bytes()))
with open(sys.argv[2], "xb") as stream:
    stream.write(data)
print(sha256(data).hexdigest())
PY
```

Upload as `inventory.pyz` to the operator's AWS CloudShell. Check
`sha256sum inventory.pyz` against the local output before execution.
Use the existing session with AWS SDK for Python and metadata read
permissions. Do not copy AWS keys or parameter values into the shell.

```sh
python3 -B inventory.pyz --account "$ACCOUNT" --service teawheel --sdk-version 1
```

The account must match the STS identity. The reader queries Lambda function
configuration, versions and layer metadata, SSM DescribeParameters, IAM roles,
policy documents and SimulatePrincipalPolicy. It discards Lambda environment
values and layer download URLs. It requests no SSM values, invokes no function
and performs no cloud writes. The report contains fixed labels, counts and
groups of affected target names. Keep SDK debug logging disabled.

## Interpret the results

- Exit 2 means invalid inputs or an unavailable inventory. Exit 1 indicates
  gaps. Distinguish missing targets from failed reads or incomplete pages.
  Exit 0 means these comparisons passed. Release remains unauthorized.
- Before a complete plan exists, the reader probes version 1 for each of the
  29 jobs and two controllers. It reports `numbered_plan_unreviewed`. It
  checks stage code, role, runtime, handler, SDK layer reference, provider
  digest and missing environment settings. The 32 required encrypted
  parameters cover one review, two profiles and 29 job sources.
- Add `--sdk-sha256` with the independently approved lowercase ZIP digest.
  Its absence produces `digest_unreviewed`. For complete comparisons add
  `--review` with a protected JSON file containing only the installer's
  nonsecret `settings` and freshly authenticated `pins` from the
  [numbered plan](provider/numbered.py). Keep raw profiles, credentials and
  source records out of this file. The reader then compares exact settings,
  deployed version, runtime and network digests, encrypted parameter versions
  and expiry. It cannot authenticate the file or validate SSM contents.
- IAM simulation covers each workflow role and its controller execution
  role against each selected ARN, unqualified ARN and next version. The
  matrix detects missing invocation rights and sampled excess grants.
  Independently check all effective permissions, resource policies,
  session restrictions and live allowed and denied calls. Recheck source
  approvals, GitHub bindings and real recovery before activation.
