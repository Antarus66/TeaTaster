"""Reproducible, allowlisted layer, job and worker packages for offline review."""

import argparse
import hashlib
from io import BytesIO
import json
from pathlib import Path
import sys
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[2]
LAYER = {
    f"python/tea_host/{name}.py": f"deployment/provider/tea_host/{name}.py"
    for name in ("__init__", "authority_checks", "site", "worker", "operations")
}
RECORDS = {
    "source_records.py": "deployment/provider/source_records.py",
    "costs.py": "deployment/costs.py",
    "journal.py": "deployment/journal.py",
}
PINS = RECORDS | {
    "source_pins.py": "deployment/provider/source_pins.py",
    "operations.py": "deployment/provider/tea_host/operations.py",
}
INSTALLER = {
    "numbered.py": "deployment/provider/numbered.py",
    "operations.py": PINS["operations.py"],
}
JOB = RECORDS | {
    "relay.py": "deployment/provider/relay.py",
    "edge_jobs.py": "deployment/provider/edge_jobs.py",
    "recovery_jobs.py": "deployment/provider/recovery_jobs.py",
    "monitor.py": "deployment/monitor.py",
    "storage.py": "deployment/storage.py",
    "inspection.py": "deployment/provider/inspection.py",
    "dispatch.py": "deployment/dispatch.py",
    "github_reader.py": "deployment/github_reader.py",
    "authority.py": "deployment/authority.py",
    "authority_checks.py": "deployment/provider/tea_host/authority_checks.py",
    "job.py": "deployment/provider/job.py",
}
BACKUP_PUBLISHER = (
    RECORDS
    | {
        name: JOB[name]
        for name in ("monitor.py", "storage.py", "recovery_jobs.py", "relay.py")
    }
    | {"backup_publisher.py": "deployment/provider/backup_publisher.py"}
)
RECOVERY_PUBLISHER = BACKUP_PUBLISHER | {
    "recovery_publisher.py": "deployment/provider/recovery_publisher.py"
}
TRAFFIC_PUBLISHER = (
    RECORDS
    | {name: JOB[name] for name in ("edge_jobs.py", "relay.py")}
    | {"traffic_publisher.py": "deployment/provider/traffic_publisher.py"}
)
ACTIVITY_PROBE = TRAFFIC_PUBLISHER | {
    "activity_probe.py": "deployment/provider/activity_probe.py",
    "authority.py": "deployment/authority.py",
}
INSPECTOR_PUBLISHER = (
    RECOVERY_PUBLISHER
    | {
        name: JOB[name]
        for name in (
            "inspection.py",
            "github_reader.py",
            "authority_checks.py",
            "authority.py",
            "dispatch.py",
        )
    }
    | {
        f"{name}.py": f"deployment/{name}.py"
        for name in (
            "builds",
            "cloud",
            "launch",
            "performance",
            "recovery",
            "release",
            "snapshot",
        )
    }
    | {
        f"config/{name}.py": f"backend/config/{name}.py"
        for name in ("__init__", "deployment", "flag_keys", "managed", "social")
    }
    | {"inspector_publisher.py": "deployment/provider/inspector_publisher.py"}
)
REVIEW_GATE = {
    name: path
    for name, path in INSPECTOR_PUBLISHER.items()
    if name.startswith("config/")
    or name
    in {
        "authority.py",
        "authority_checks.py",
        "builds.py",
        "cloud.py",
        "dispatch.py",
        "github_reader.py",
        "journal.py",
        "launch.py",
        "performance.py",
        "release.py",
    }
} | {"review_gate.py": "deployment/provider/review_gate.py"}
SUPERVISION = RECORDS | {
    f"{name}.py": f"deployment/provider/{name}.py"
    for name in (
        "edge_jobs",
        "relay",
        "worker_runtime",
        "worker_lifecycle",
        "worker_cleanup",
    )
}
WORKER = {
    "receiver.py": "deployment/provider/receiver.py",
    "image_worker.py": "deployment/image_worker.py",
    "journal.py": "deployment/journal.py",
}


MAINTENANCE = JOB | {
    "maintenance_worker.py": "deployment/provider/maintenance_worker.py"
}
BACKUP = MAINTENANCE | {
    "backup_worker.py": "deployment/provider/backup_worker.py",
    "recovery.py": "deployment/recovery.py",
    "snapshot.py": "deployment/snapshot.py",
}
SETUP = MAINTENANCE | {"setup_worker.py": "deployment/provider/setup_worker.py"}
BROKER = {
    f"staff/{name}.py": f"deployment/staff/{name}.py"
    for name in ("__init__", "handler", "broker")
}
STAFF = {"handler.py": "deployment/staff/handler.py"}
PACKAGES = dict(
    layer=LAYER,
    pins=PINS,
    installer=INSTALLER,
    review_gate=REVIEW_GATE,
    supervision=SUPERVISION,
    traffic_publisher=TRAFFIC_PUBLISHER,
    activity_probe=ACTIVITY_PROBE,
    inspector_publisher=INSPECTOR_PUBLISHER,
    backup_publisher=BACKUP_PUBLISHER,
    recovery_publisher=RECOVERY_PUBLISHER,
    worker=WORKER,
    job=JOB,
    backup=BACKUP,
    setup=SETUP,
    broker=BROKER,
    staff=STAFF,
)


def build(root, files):
    output = BytesIO()
    sources = {}
    with ZipFile(output, "w") as archive:
        for target, source in sorted(files.items()):
            path = root / source
            if path.resolve() != path or not path.is_file():
                raise ValueError("Unexpected provider source")
            data = path.read_bytes()
            compile(data, source, "exec")
            sources[source] = hashlib.sha256(data).hexdigest()
            info = ZipInfo(target)
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, data, compress_type=ZIP_DEFLATED)
    data = output.getvalue()
    return data, dict(sources=sources, sha256=hashlib.sha256(data).hexdigest())


def release_bundle(root, destination, checkpoint, controller):
    """Create review inputs only. A complete manifest is always written last."""
    destination = destination.resolve()
    if (
        destination.is_relative_to(root.resolve())
        or checkpoint["tracked_and_untracked_clean"] is not True
        or checkpoint["controller_sha256"] != hashlib.sha256(controller).hexdigest()
    ):
        raise ValueError("Require a clean checkout and new external destination")
    destination.mkdir(mode=0o700)
    manifest = dict(checkpoint, packages={})
    for name in (
        "layer",
        "job",
        "pins",
        "installer",
        "review_gate",
        "worker",
        "backup",
        "setup",
        "backup_publisher",
        "recovery_publisher",
        "supervision",
        "traffic_publisher",
        "activity_probe",
        "inspector_publisher",
    ):
        data, proof = build(root, PACKAGES[name])
        manifest["packages"][name] = proof
        with (destination / f"{name}.zip").open("xb") as stream:
            stream.write(data)
    with (destination / "controller.zip").open("xb") as stream:
        stream.write(controller)
    with (destination / "manifest.json").open("x") as stream:
        json.dump(manifest, stream, indent=2, sort_keys=True)


if __name__ == "__main__":
    sys.path.insert(0, str(ROOT / "deployment"))
    from preflight import inspect, package

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--release-bundle", type=Path)
    args = parser.parse_args()
    if args.release_bundle:
        controller = package(ROOT)
        release_bundle(ROOT, args.release_bundle, inspect(ROOT, controller), controller)
        raise SystemExit(0)

    print(
        json.dumps(
            dict(
                **{name: build(ROOT, files)[1] for name, files in PACKAGES.items()},
                controller=hashlib.sha256(package(ROOT)).hexdigest(),
            ),
            indent=2,
        )
    )
