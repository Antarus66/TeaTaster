from allauth.core.exceptions import ImmediateHttpResponse
from allauth.socialaccount.adapter import DefaultSocialAccountAdapter, get_adapter
from django.conf import settings
from django.http import Http404
from django.shortcuts import redirect
from django.views.decorators.http import require_POST


class Adapter(DefaultSocialAccountAdapter):
    def on_authentication_error(self, request, provider, **kwargs):
        raise ImmediateHttpResponse(redirect("/?signin=retry"))


@require_POST
def login(request, provider):
    if provider not in settings.PROVIDERS:
        raise Http404
    destination = request.POST.get("next")
    if destination not in ("/new-degustation", "/collection", "/"):
        destination = "/"
    service = get_adapter().get_provider(request, provider)
    if not service.app.client_id or not service.app.secret:
        return redirect("/?signin=retry")
    return service.redirect(request, process="login", next_url=destination)
