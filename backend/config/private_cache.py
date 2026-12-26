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
        if "PATCH" in response.get("Allow", "").split(", "):
            response["Accept-Patch"] = ", ".join(
                parser.media_type
                for parser in response.renderer_context["view"].parser_classes
            )
        return response

    return handle
