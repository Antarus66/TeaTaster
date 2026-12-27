"""Protect private responses, redirects and errors."""

from django.http import JsonResponse
from django.utils.cache import add_never_cache_headers, patch_vary_headers

from .problems import normalize_error


def private_cache(get_response):
    def handle(request):
        response = get_response(request)
        path = request.path_info
        if path.startswith("/api/v2/"):
            response = normalize_error(response)
            add_never_cache_headers(response)
            patch_vary_headers(response, ("Accept", "Cookie"))
        elif path.startswith("/api/v1/") and response.status_code == 404:
            # Never include the requested bearer path in a debug 404.
            response = JsonResponse({"detail": "Not found."}, status=404)
            add_never_cache_headers(response)
        context = getattr(response, "renderer_context", None)
        if (
            context
            and "Accept-Patch" not in response
            and "PATCH" in response.get("Allow", "").split(", ")
        ):
            response["Accept-Patch"] = ", ".join(
                parser.media_type for parser in context["view"].parser_classes
            )
        return response

    return handle
