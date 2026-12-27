"""Bind a PostgreSQL 17 archive to counts from the same read-only snapshot."""

from dataclasses import dataclass, field
import hashlib
import re
import select
import subprocess


@dataclass(frozen=True)
class Capture:
    archive: bytes = field(repr=False)
    counts: str
    migrations: list[str]


# Only public table names and counts are returned. Escape SQL identifiers
# even on the isolated target. C collation keeps ordering host-independent.
INVENTORY = rb"""
SELECT format('SELECT %L, count(*) FROM public.%I', tablename, tablename)
FROM pg_catalog.pg_tables WHERE schemaname='public' ORDER BY tablename COLLATE "C"
\gexec
SELECT 'migration', name FROM public.django_migrations
WHERE app='tea' ORDER BY name COLLATE "C";
"""


def inventory(psql, header=b""):
    raw = subprocess.run(
        psql, input=header + INVENTORY, check=True, capture_output=True, timeout=300
    ).stdout
    migrations = []
    counts = []
    for line in raw.splitlines():
        name, value = line.decode().split("|")
        if name == "migration":
            if not re.fullmatch(r"[0-9]{4}_\w+", value):
                raise ValueError("Malformed schema record")
            migrations.append(value)
        elif re.fullmatch(r"\w+", name) and value.isdecimal():
            counts.append(line)
        else:
            raise ValueError("Invalid snapshot inventory")
    if not counts or not migrations or len(set(migrations)) != len(migrations):
        raise ValueError("Incomplete snapshot inventory")
    return hashlib.sha256(b"\n".join(counts)).hexdigest(), migrations


def capture(psql, pg_dump):
    # The exporter must remain open until both consumers finish.
    with subprocess.Popen(
        psql, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL
    ) as exporter:
        try:
            exporter.stdin.write(
                b"BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;\n"
                b"SELECT pg_export_snapshot();\n"
            )
            exporter.stdin.flush()
            if not select.select([exporter.stdout], [], [], 30)[0]:
                raise TimeoutError("Snapshot export timed out")
            token = exporter.stdout.readline(128).strip()
            if not re.fullmatch(rb"[0-9A-Fa-f]+-[0-9A-Fa-f]+-[0-9]+", token):
                raise ValueError("Invalid snapshot identifier")
            counts, migrations = inventory(
                psql,
                b"BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;\n"
                b"SET TRANSACTION SNAPSHOT '" + token + b"';\n",
            )
            archive = subprocess.run(
                [
                    *pg_dump,
                    "--snapshot=" + token.decode(),
                    "-Fc",
                    "--no-owner",
                    "--no-acl",
                ],
                check=True,
                capture_output=True,
                stdin=subprocess.DEVNULL,
                timeout=900,
            ).stdout
            return Capture(archive, counts, migrations)
        finally:
            exporter.stdin.close()
            try:
                exporter.wait(timeout=10)
            except subprocess.TimeoutExpired:
                exporter.kill()
                raise
