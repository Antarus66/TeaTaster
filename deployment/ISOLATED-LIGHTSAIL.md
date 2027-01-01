# Disposable Lightsail replacement rehearsal

The [runner](../testing/deployment/isolated_lightsail.py) measures a real
provider replacement and explicit reversal with synthetic markers. It creates
one **billable** Frankfurt Nano node for the rehearsal. Use it only with
authorization for that temporary expense. It refuses a published Nano rate
above USD 7 per month. That limit checks the plan price. Obtain the actual
charge from billing after cleanup.

Run the offline checks first with Python 3.12 from the repository root.

```sh
python3 -B -m unittest discover -s testing/deployment -p test_isolated_lightsail.py
```

For the provider test use a supervised session with Boto3, STS identity
readback, Lightsail power lookup, and permission to create, inspect, deploy
and remove the disposable service. Set `EXPECTED_ACCOUNT` from the reviewed
account ID independently of the current credentials.

```sh
python3 -B testing/deployment/isolated_lightsail.py \
    --account "${EXPECTED_ACCOUNT:?}" --create-and-remove
```

Record the printed service name, ownership tag, start time, reports and exit
status. The runner generates a fresh name, checks for a collision and pins
the observed service ARN. It uses only an official Nginx image pinned by
digest and a static synthetic response. It accepts no application data,
custom hostname, service name or image as input.

1. Deployment 1 serves the first marker. The runner checks the control plane
   and three fresh HTTPS responses from the service's default hostname.
2. Deployment 2 replaces the marker. Deployment 3 explicitly resubmits the
   original configuration. Each stage checks the predecessor immediately
   before submission and verifies the new AWS deployment version, image,
   command, endpoint and three consecutive matching responses.
3. Each reading contains elapsed seconds and the observed marker. A zero
   means a failed request or non-200 status. An unrecognized successful body
   aborts the run. The outage estimate sums intervals between failed and
   recovered readings. Either known marker counts as available during a
   switch. The largest sample gap includes the deployment submission.
   A zero observed outage can miss short interruptions.
4. Require a zero exit status, verified reversal and confirmed absence.
   The 20-minute work deadline starts at creation. Cleanup has a separate
   five-minute polling budget. In-flight requests can extend either interval.
   The expiry tag is advisory. If the process disappears or cleanup fails,
   inspect only the exact printed name in the approved account and region.
   Verify the matching `tea-rehearsal` ownership tag and ARN before deleting
   that resource. Confirm it is gone before retrying.

This measures one location and a tiny public server. It cannot certify Small
capacity, private access, application identity, CloudFront propagation,
database recovery or production downtime. Run the separate
[traffic](TRAFFIC-REHEARSAL.md) and [database](REHEARSAL.md) checks as well.
