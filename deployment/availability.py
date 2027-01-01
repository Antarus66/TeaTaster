"""Time public homepage interruptions from one independent location."""

import argparse
from datetime import datetime, timezone
from http.client import HTTPException
import json
import time

from provider import edge_jobs


def sample():
    try:
        _, html = edge_jobs.get("/", 200, "text/html", edge_jobs.LIMIT)
        page = edge_jobs.Homepage()
        page.feed(html.decode())
        page.close()
        if len(page.pages) == 1:
            data = page.pages[0]
            if (
                isinstance(data, dict)
                and data.get("page") == "/"
                and data.get("buildId")
            ):
                return "up"
    except (OSError, HTTPException):
        return "connection_error"
    except (ValueError, AssertionError, RecursionError):
        pass
    return "invalid_response"


def observe(seconds):
    started = datetime.now(timezone.utc).isoformat()
    start = time.monotonic()
    readings = []
    interrupted = False
    try:
        while True:
            result = sample()
            offset = time.monotonic() - start
            readings.append([round(offset, 3), result])
            if offset >= seconds:
                break
            time.sleep(min(5, seconds - offset))
    except KeyboardInterrupt:
        interrupted = True

    elapsed = time.monotonic() - start
    outages = []
    for offset, result in readings:
        pending = outages and outages[-1]["recovered"] is None
        if pending and result == "up":
            outages[-1]["recovered"] = offset
        elif not pending and result != "up":
            outages.append({"failed": offset, "recovered": None})

    baseline = bool(readings) and readings[0][1] == "up"
    unresolved = bool(outages) and outages[-1]["recovered"] is None
    downtime = None
    if baseline and not unresolved and not interrupted:
        downtime = round(sum(o["recovered"] - o["failed"] for o in outages), 3)
    return {
        "started_utc": started,
        "elapsed_seconds": round(elapsed, 3),
        "observed_downtime_seconds": downtime,
        "healthy_baseline": baseline,
        "unresolved": unresolved,
        "interrupted": interrupted,
        "outages": outages,
        "readings": readings,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--seconds", type=int, required=True)
    args = parser.parse_args()
    if not 1 <= args.seconds <= 14400:
        parser.error("Choose an observation window of 1 to 14400 seconds.")
    report = observe(args.seconds)
    print(json.dumps(report))
    return int(report["observed_downtime_seconds"] is None)


if __name__ == "__main__":
    raise SystemExit(main())
