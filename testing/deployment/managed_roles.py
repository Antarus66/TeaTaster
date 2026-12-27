"""Rehearse the managed role setup against a private, disposable PostgreSQL 17."""

from pathlib import Path
import secrets
import subprocess
import sys

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
from recovery import checked, isolated_postgres, worker


def main():
    (image,) = sys.argv[1:]
    program = Path(__file__).with_name("role_fixture.py").read_text()
    with isolated_postgres() as (_, sql, socket):
        checked(sql, b"CREATE DATABASE tea;")
        marker = secrets.token_hex(22)
        checked(
            sql, f"ALTER DATABASE tea SET fixture.rehearsal TO '{marker}';".encode()
        )
        try:
            result = worker(image, socket, program, marker)
        except subprocess.CalledProcessError:
            raise SystemExit("Managed role rehearsal failed") from None
        if not result.endswith(b"roles verified\n"):
            raise SystemExit("Incomplete managed role rehearsal")
    print("Serialized setup, atomic grants, reader isolation and runtime checks passed")


if __name__ == "__main__":
    main()
