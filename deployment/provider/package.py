"""Reproducible, allowlisted layer, job and worker packages for offline review."""

import hashlib
from io import BytesIO
import json
from pathlib import Path
import sys
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[2]
LAYER = {
    f"python/tea_host/{name}.py": f"deployment/provider/tea_host/{name}.py"
    for name in ("__init__", "authority_checks", "site", "worker")
}
JOB = {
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
    "costs.py": "deployment/costs.py",
    "journal.py": "deployment/journal.py",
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


if __name__ == "__main__":
    sys.path.insert(0, str(ROOT / "deployment"))
    from preflight import package

    print(
        json.dumps(
            dict(
                **{name: build(ROOT, files)[1] for name, files in PACKAGES.items()},
                controller=hashlib.sha256(package(ROOT)).hexdigest(),
            ),
            indent=2,
        )
    )
