"""Protect private responses, redirects and errors."""

from django.utils.cache import add_never_cache_headers


def private_cache(get_response):
    def handle(request):
        response = get_response(request)
        path = request.path_info
        if path.startswith("/api/v1/") and path.split("/", 4)[3] in {
            "teas",
            "tastings",
            "trash",
        }:
            add_never_cache_headers(response)
        return response

    return handle
