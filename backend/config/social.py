"""Shared sign-in policy for preflight, Django and the gateway."""

PROVIDERS = ("github", "google", "facebook")
SIGN_IN_RETRY = "/?signin=retry"
