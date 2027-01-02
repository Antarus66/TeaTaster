"""Shared sign-in policy for preflight, Django and the gateway."""

from .flag_keys import AUTH_PROVIDERS, PRODUCTION_AUTH_FLAGS

PROVIDERS = tuple(AUTH_PROVIDERS.values())
PRODUCTION_PROVIDERS = tuple(
    name for key, name in AUTH_PROVIDERS.items() if PRODUCTION_AUTH_FLAGS[key]
)
SIGN_IN_RETRY = "/?signin=retry"


def safe_return(destination):
    allowed = ("/new-degustation", "/collection", "/membership/invitation")
    return destination if destination in allowed else "/"


def local_providers(values):
    """Allow explicit on and off switches for local checks only."""
    active = []
    for key, name in AUTH_PROVIDERS.items():
        field = "TEA_" + key.upper()
        value = values.get(field, "1")
        if value not in ("0", "1"):
            raise ValueError(field)
        if value == "1":
            active.append(name)
    return tuple(active)


def provider_options(names=PROVIDERS):
    """Return fresh settings to isolate the approved permissions."""
    options = {
        "github": {"SCOPE": []},
        "google": {"SCOPE": ["profile"]},
        "facebook": {"SCOPE": [], "FIELDS": ["id", "first_name", "last_name"]},
    }
    return {name: options[name] for name in names}


def check_providers(providers, expected=PROVIDERS):
    """Reject extra scopes, endpoint overrides and additional apps."""
    if set(providers) != set(expected):
        raise ValueError("SOCIALACCOUNT_PROVIDERS")
    for provider, options in provider_options(expected).items():
        config = providers[provider]
        app = config.get("APP", {})
        if (
            config != options | {"APP": app}
            or set(app) != {"client_id", "secret"}
            or not all(app.values())
        ):
            raise ValueError(provider)
