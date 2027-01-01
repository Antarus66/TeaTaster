# Single-service traffic rehearsal

Run from the repository root with Python 3.12 and Node.

```sh
python3 -B -m unittest discover -s testing/deployment -p test_traffic_rehearsal.py -v
```

The test drives the release controller, admission checks, CloudFront viewer
source, guest probes and availability reporter against in-memory fixtures.
GitHub, Lightsail, storage, network responses, inspection and review evidence
are synthetic. Node runs the viewer with a simulated store and clock.

- Start with one public Small service. Prepare a different main revision
  and web image. Confirm the previous homepage remains reachable through
  registration. An observation point still serving the previous release
  blocks backup and replacement and leaves the lock for reconciliation.
- Check that the gateway is the only public endpoint. The viewer rejects
  the origin hostname, removes forged credentials, forwards the application
  session and strips the tester cookie. The private candidate stays hidden
  from ordinary visitors.
- Exercise the opening window with the v2 guest session. A second login
  action for Facebook fails both the private sign-in probe and public smoke
  check under the current GitHub-only provider policy. Review both checks
  before changing production providers.
- Interrupt admission. Confirm expiry denies traffic before cleanup, no
  approval is recorded and the final outage remains unresolved.
- Re-register the prior revision and build with a new deployment identity.
  Deny an incompatible reversal. Require an explicit compatible rollback
  and verify the restored image digests on the same service.

The success fixture replays 75 synthetic seconds with 65 seconds of sampled
interruption. These values test the distinction between the two measurements.
Measure actual workflow time and [public availability](AVAILABILITY.md)
independently. Verify direct origin denial, real propagation, writer drain,
authenticated sessions, provider credentials and restoration separately.
Follow [the edge checks](EDGE.md) before any production activation.
