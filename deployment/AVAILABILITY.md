# Measure single-service maintenance

Start this read-only observer at each independent location before dispatch.
Choose a window that covers preparation, replacement and recovery. Keep the
reports with the run ID, revision, location and actual workflow start and end
times. For example, to observe for an hour, run

```sh
python3 deployment/availability.py --seconds 3600 > availability.json
```

The probe makes a fresh anonymous HTTPS request to `www.teawheel.com/` at
startup, five seconds after each response and at the end of the window.
Allow time for the last request. Only the expected Next.js home page counts
as up. Each reading contains the elapsed seconds at request completion and
the outcome. Connection errors count as failed observations and can reflect
a local network problem. Compare locations and check [edge evidence](EDGE.md)
separately for the actual gate, release identity and public journey.

Report the GitHub workflow duration separately from `elapsed_seconds`, which
measures the probe window. `observed_downtime_seconds` sums intervals from
the first failed reading to the next healthy one. Sampling can miss short
interruptions and shift either boundary. Zero means no failures were observed.

Exit 1 and a null downtime indicate an incomplete measurement. Check for a
missing healthy baseline, an interrupted observer or an unresolved outage
with a null recovery time. Exit 0 means the measurement completed, including
any recovered outages. Never use this report to authorize traffic changes.
