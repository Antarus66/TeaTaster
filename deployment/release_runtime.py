"""Entrypoint for a numbered controller with separately installed provider bindings."""

import json
import os
import re
from pathlib import Path
import sys
import time

sys.path.insert(0, str(Path(__file__).resolve().parent))
from authority import REPO, release_role
from controller import launch
from github_reader import GitHub
from performance import PerformanceFailure
from release import digest
from release_store import Coordination, Store


def invoke(intent, context, bindings, settings):
    env = settings["TEA_ENVIRONMENT"]
    release_role(env, context.invoked_function_arn)
    if context.invoked_function_arn != settings["TEA_CONTROLLER_VERSION_ARN"]:
        raise ValueError("Unexpected controller version")
    if set(intent) != {"owner", "action", "run", "candidate", "revision", "ci"}:
        raise ValueError("Unexpected request")
    if not re.fullmatch("[a-f0-9]{40}", intent["revision"]):
        raise ValueError("Malformed revision")
    if (
        settings["TEA_REVISION"] != intent["revision"]
        or time.time() >= int(settings["TEA_BINDING_EXPIRES"])
        or not re.fullmatch("[a-f0-9]{64}", settings["TEA_CI_SHA256"])
        or (env == "tea-prepare" and digest(intent["ci"]) != settings["TEA_CI_SHA256"])
        or (env == "tea-admission" and intent["ci"] != {})
    ):
        raise ValueError("Unbound or expired release inputs")
    store = Store(
        bindings.storage, settings["TEA_RELEASE_BUCKET"], settings["TEA_SERVICE"]
    )
    reader = GitHub(
        bindings.github_token(),
        json.loads(settings["TEA_WORKFLOW_PINS"]),
        bindings.protections,
    )
    coordination = Coordination(
        bindings.coordination_client,
        store.bucket,
        store.target,
        context.invoked_function_arn.split(":")[4],
    )
    report = launch(
        intent,
        env,
        reader,
        store,
        bindings.site,
        coordination,
        milliseconds=context.get_remaining_time_in_millis,
        binding_expires=int(settings["TEA_BINDING_EXPIRES"]),
    )
    return report | dict(
        run_url=f"https://github.com/{REPO}/actions/runs/{intent['run']}"
    )


def handler(event, context):
    """Only a restricted reviewed layer can supply account-specific clients."""
    try:
        # This layer is independent of candidate artifacts and the Git checkout.
        from tea_host import bindings

        return invoke(event, context, bindings(), os.environ)
    except PerformanceFailure as error:
        return {
            "verified": False,
            "performance_group": error.group,
            "p75_ms": error.measured,
        }
    except Exception:
        # Never return a provider error, file name, user content or credential.
        return {
            "verified": False,
            "reason": "Release blocked. Check the protected audit trail.",
        }
