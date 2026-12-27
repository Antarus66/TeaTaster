"""Use ordinary development settings with only test URLs and schema."""

from config import settings as defaults

globals().update({key: value for key, value in vars(defaults).items() if key.isupper()})
ROOT_URLCONF = "relocation.urls"
SPECTACULAR_SETTINGS = {
    **defaults.SPECTACULAR_SETTINGS,
    "POSTPROCESSING_HOOKS": [
        *defaults.SPECTACULAR_SETTINGS["POSTPROCESSING_HOOKS"],
        "relocation.urls.register_alternate",
    ],
}
