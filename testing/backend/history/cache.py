"""Use legacy rules only for the historical v1 tests."""

from protected.private_cache import private_cache as historical

from config.private_cache import private_cache


def select_policy(get_response):
    active = private_cache(get_response)
    legacy = historical(get_response)

    def dispatch(request):
        if request.path_info.startswith("/api/v1/"):
            return legacy(request)
        return active(request)

    return dispatch
