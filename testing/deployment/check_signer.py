"""Run inside the API image with networking disabled. Use only a test key."""

import subprocess
from unittest.mock import patch

import django


def check_signing_command(command, **kwargs):
    helper, operation, *args = command
    help_text = run([helper, operation, "--help"], **kwargs).stdout.decode()
    if any(flag not in help_text for flag in args[::2]):
        raise ValueError("Unsupported signing option")
    # Use the same anonymous descriptors without requesting AWS access.
    return run([helper, "sign-string", *args[:4]], **kwargs)


run = subprocess.run


def check_signer():
    django.setup()

    from config import journal_identity
    from tea.features.retention.tests.test_journal_identity import START, _inputs

    values = _inputs()
    with (
        patch.object(journal_identity, "_now", return_value=START),
        patch.object(subprocess, "run", side_effect=check_signing_command),
    ):
        journal_identity.validate_client(values)
        result = journal_identity._issue(values, *journal_identity._identity(values))
        if not result:
            raise ValueError("Missing test signature")


check_signer()
