"""Require staff admission and report bounded outcomes."""

from django.http import HttpResponseForbidden

from .social import SIGN_IN_RETRY


def production_ingress(get_response):
    def handle(request):
        path = request.path_info
        admin = path == "/admin" or path.startswith("/admin/")
        if admin and request.headers.get("X-Tea-Staff") != "1":
            return HttpResponseForbidden()
        response = get_response(request)
        location = response.get("Location", "")
        if (path.startswith("/accounts/") and location == SIGN_IN_RETRY) or (
            path == "/admin/login/"
            and request.method == "POST"
            and response.status_code == 200
        ):
            response["X-Tea-Outcome"] = "authentication_failed"
        elif admin and location.startswith("/admin/login/"):
            response["X-Tea-Outcome"] = "denied"
        return response

    return handle
