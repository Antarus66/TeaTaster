"""Shared sign-in policy for preflight, Django and the gateway."""

PROVIDERS = ("github", "google", "facebook")
SIGN_IN_RETRY = "/?signin=retry"


def provider_options():
    """Return fresh settings to isolate the approved permissions."""
    return {
        "github": {"SCOPE": []},
        "google": {"SCOPE": ["profile"]},
        "facebook": {"SCOPE": [], "FIELDS": ["id", "first_name", "last_name"]},
    }


def check_providers(providers):
    """Reject extra scopes, endpoint overrides and additional apps."""
    if set(providers) != set(PROVIDERS):
        raise ValueError("SOCIALACCOUNT_PROVIDERS")
    for provider, options in provider_options().items():
        config = providers[provider]
        app = config.get("APP", {})
        if (
            config != options | {"APP": app}
            or set(app) != {"client_id", "secret"}
            or not all(app.values())
        ):
            raise ValueError(provider)
