"""Release keys. Only BROWSER_FLAGS appear in the session."""

TEA_TASTER_PROBE = "tea_taster_probe"
PREMIUM_WHEELS = "premium_wheels"
TASTING_STYLES = "tasting_styles"

AUTH_GITHUB = "auth_github"
AUTH_GOOGLE = "auth_google"
AUTH_FACEBOOK = "auth_facebook"

# A release changes routes and credential mounts together.
PRODUCTION_AUTH_FLAGS = {
    AUTH_GITHUB: True,
    AUTH_GOOGLE: False,
    AUTH_FACEBOOK: False,
}
AUTH_PROVIDERS = {key: key.removeprefix("auth_") for key in PRODUCTION_AUTH_FLAGS}

# Older servers return only the original probe in feature_flags.
REQUIRED_BROWSER_FLAGS = (TEA_TASTER_PROBE,)
BROWSER_FLAGS = (
    *REQUIRED_BROWSER_FLAGS,
    TASTING_STYLES,
    PREMIUM_WHEELS,
    *AUTH_PROVIDERS,
)
