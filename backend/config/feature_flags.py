"""Evaluate server-side release and OpenFeature flags."""

import atexit
import logging
from functools import lru_cache
from threading import Lock

from django.conf import settings
from openfeature import api
from openfeature.evaluation_context import EvaluationContext

from .flag_keys import AUTH_FACEBOOK, AUTH_PROVIDERS
from .flag_provider import create_provider

_DOMAIN = "tea-taster"
_lock = Lock()


@lru_cache(maxsize=1)
def _worker_client(sdk_key, datafile):
    provider = create_provider(sdk_key, datafile, wait=False)
    if datafile:
        api.set_provider_and_wait(provider, _DOMAIN)
    else:
        api.set_provider(provider, _DOMAIN)
    return api.get_client(_DOMAIN)


atexit.register(api.shutdown)


def _managed_facebook(key):
    return key == AUTH_FACEBOOK and settings.FACEBOOK_LAUNCHDARKLY


def sign_in_enabled(provider: str) -> bool:
    """Check availability for direct requests and provider proofs."""
    key = "auth_" + provider
    return key in AUTH_PROVIDERS and is_enabled(key, subject_id="guest")


def _configured_provider(key, subject_id):
    return bool(subject_id) and AUTH_PROVIDERS[key] in settings.PROVIDERS


def is_enabled(key: str, *, subject_id: str) -> bool:
    """Return false without waiting for remote configuration."""
    if key in AUTH_PROVIDERS:
        if not _configured_provider(key, subject_id):
            return False
        if not _managed_facebook(key):
            return True
        # Use one rollout decision for guests and members.
        subject_id = "guest"
    sdk_key = settings.FEATURE_FLAG_SDK_KEY
    datafile = settings.FEATURE_FLAGS_FILE
    if not subject_id or not (sdk_key or datafile):
        return False
    try:
        # Concurrent first requests must share one worker connection.
        with _lock:
            client = _worker_client(sdk_key, datafile)
        context = EvaluationContext(targeting_key=subject_id)
        return client.get_boolean_value(key, False, context) is True
    except Exception:
        logging.getLogger(__name__).warning("Feature flag unavailable. Using off.")
        return False


def check_flag(key: str, *, subject_id: str, datafile: str = "") -> bool:
    """Probe a fresh provider without replacing the worker client."""
    if key in AUTH_PROVIDERS:
        if not _configured_provider(key, subject_id) or not _managed_facebook(key):
            return is_enabled(key, subject_id=subject_id)
        subject_id = "guest"
        if not (settings.FEATURE_FLAG_SDK_KEY or datafile):
            return False
    provider = create_provider(settings.FEATURE_FLAG_SDK_KEY, datafile, wait=True)
    try:
        context = EvaluationContext(targeting_key=subject_id)
        provider.initialize(context)
        result = provider.resolve_boolean_details(key, False, context)
        if not subject_id or result.error_code or type(result.value) is not bool:
            raise ValueError("No boolean decision.")
        return result.value
    finally:
        provider.shutdown()
