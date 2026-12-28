"""Release keys. Only BROWSER_FLAGS appear in the session."""

TEA_TASTER_PROBE = "tea_taster_probe"
PREMIUM_WHEELS = "premium_wheels"
TASTING_STYLES = "tasting_styles"

# Older servers return only the original probe in feature_flags.
REQUIRED_BROWSER_FLAGS = (TEA_TASTER_PROBE,)
BROWSER_FLAGS = (*REQUIRED_BROWSER_FLAGS, TASTING_STYLES, PREMIUM_WHEELS)
