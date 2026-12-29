"""Write once and check the independent copy before acknowledging it."""

import os
from pathlib import Path
from tempfile import NamedTemporaryFile

from django.conf import settings


class RecoveryGapError(Exception):
    """Do not acknowledge delivery or open a restored database."""


def key(position):
    return f"{position:020d}.json"


class S3Journal:
    def __init__(self, client, bucket):
        self.client = client
        self.bucket = bucket

    def put(self, position, data):
        try:
            self.client.put_object(
                Bucket=self.bucket,
                Key="removals/" + key(position),
                Body=data,
                IfNoneMatch="*",
            )
        except self.client.exceptions.ClientError as error:
            if error.response["Error"]["Code"] != "PreconditionFailed":
                raise
            # A lost receipt is safe only after comparing the bytes.

    def read(self, position):
        response = self.client.get_object(
            Bucket=self.bucket, Key="removals/" + key(position)
        )
        with response["Body"] as stream:
            return stream.read(1024)


class FileJournal:
    """Only for independent durable mounts and isolated drills."""

    def __init__(self, directory):
        root = Path(directory)
        if not root.is_dir() or root.is_symlink() or root.stat().st_mode & 0o077:
            raise RecoveryGapError
        self.root = root

    def put(self, position, data):
        with NamedTemporaryFile(dir=self.root) as file:
            file.write(data)
            file.flush()
            os.fsync(file.fileno())
            try:
                os.link(file.name, self.root / key(position))
            except FileExistsError:
                pass
            fd = os.open(self.root, os.O_DIRECTORY)
            try:
                os.fsync(fd)
            finally:
                os.close(fd)

    def read(self, position):
        with os.fdopen(os.open(self.root / key(position), os.O_NOFOLLOW), "rb") as file:
            return file.read(1024)


def configured_journal():
    factory = getattr(settings, "REMOVAL_JOURNAL_FACTORY", None)
    if factory:
        return factory()
    if settings.SETTINGS_MODULE != "config.production":
        return None
    if os.environ.get("TEA_DATABASE") != "neon":
        return FileJournal("/var/lib/tea-removals")
    bucket = os.environ.get("TEA_REMOVAL_BUCKET")
    if not bucket:
        raise RecoveryGapError
    from config.journal_identity import journal_client

    try:
        return S3Journal(journal_client(), bucket)
    except Exception:
        raise RecoveryGapError("Journal configuration unavailable") from None
