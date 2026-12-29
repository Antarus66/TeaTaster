# Apply evidence

## 2026-12-28 · Provider contracts and preflight

- Tasks 1.1–1.3. See [the matrix](../../../deployment/PROVIDER-BINDINGS.md)
  and [the contract tests](../../../testing/deployment/test_provider_bindings.py).
  The read-only workflow audit passed its fourteen denial cases and release
  checks using an isolated Python environment with PyYAML 6.0.3. The deployment
  suite passed 123 tests, including six binding tests. The policy snapshots
  use synthetic targets. The documented GitHub IAM claim set covers the
  rendered trust conditions. Live claims and effective access remain unverified.
- Local Docker rehearsal via deployment/DRILL.md completed a PostgreSQL
  restore and two isolated removal passes in about 72 seconds using simulated
  object storage. No live archive, head or alert was verified by this run.
- Task 3.1 remains open. Chrome showed no rulesets, no configured classic
  protection on the branch settings page and a failed [remote run](https://github.com/Antarus66/TeaTaster/actions/runs/52381874083).
  git ls-remote confirmed d27b3e12 as main. The checkout at 115288df
  was dirty and 23 commits ahead. The owner deferred main protection.
  Preflight and domain preview both reported release_authorized false.
  Owner recovery, passing and failing PR evidence and current costs remain
  outstanding. No release or recovery workflow was dispatched.
- Chrome showed zero IAM identity providers and only tea_owner in Neon.
  No trust, database grants, credentials, schedules or public access changed.

## Single-repository package review

- The owner chose a public source package in this checkout. Only protected
  installation, account configuration, private evidence and credentials
  remain outside Git. There is no second repository.
- Tasks 2.1–2.4 cover local adapters only. Verified conditional conflicts,
  incomplete readbacks, sole-owner enforcement, stale contracts, versioned
  parameters, quota and gate failures, mocked job calls, synthetic worker
  transport, digest checks and rollback in an isolated import directory.
  The source allowlist excludes Docker and registration commands from the
  controller and layer. The worker imports the existing image implementation.
- The backend verification passed with the pinned Ruff version, including
  112 harness tests, 371 application tests, 33 without historical adapters
  and 181 historical HTTP requests. Inventory alone proves no extra cases.
  No backend behavior was changed.
- Before live integration, verify supported branch policy readbacks and
  reviewer availability. The numbered job handlers and private worker
  launcher must be supplied and reviewed before any real invocation.
  No actual TLS worker, IAM, provider command, migration, edge transition,
  scheduled execution or provider rollback was exercised by these fixtures.
  Cost the job and transport choices before provisioning. Verify SDK
  support, actual timeout and renewal behavior and every effective deny.
- These local digests are for reproduction only. Repeat review on a clean
  protected revision before installation. They carry no launch approval.

```json
{
  "layer": {
    "sources": {
      "deployment/provider/tea_host/__init__.py": "c91eeafcfaf0d6437fda201c8e514476afb693e22e53ec5ae7e23af05309fbee",
      "deployment/provider/tea_host/authority_checks.py": "52bdebd5c89f6affd25810af54ef6ebf00bfc2d2132aee873137cd9cf44c94fb",
      "deployment/provider/tea_host/site.py": "b2e72d31e5181501b5bca979cdd867026801531121f1d26738913c2e5cd822d1",
      "deployment/provider/tea_host/worker.py": "5a1f34f72004236a48643055624c17ca82fdc838fcbcc62204d7f97d80a3824f"
    },
    "sha256": "ed9fe65a75590b8cdc725a0d2478d808f674106c197c3489a72947307898e980"
  },
  "worker": {
    "sources": {
      "deployment/image_worker.py": "27054a80a9f65ab2fe73b25930c688fa4ffab056bab8b78e03cc55c664d206c8",
      "deployment/journal.py": "d303b4d9e2c503598af0ad9e4531e4e9c5ee04086dc002aeb373fb80ee5d706e",
      "deployment/provider/receiver.py": "43d615be1f5bd6d48ce398e6d4722b0df21b38f5dba0858d708698e2195c7370"
    },
    "sha256": "0deb854aea641ff2a98ccfb200850646b0e541233b9912b801c2c8e84278fb89"
  },
  "controller": "ef1fe398ea1d21be3c8dda9bafb10567ed3a536296d08615934ffaeb2fdfa9fc"
}
```

Final local pass: 138 deployment tests including 21 new tests, workflow
policy checks and 36 strict OpenSpec items passed. Docker Compose found
both override files and selected compose.override.yml. Group 7 still
requires the integrated provider checks after installation.
