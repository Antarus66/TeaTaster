"""The application media vocabulary. Routes always come from Django."""

from django.conf import settings
from django.urls import reverse
from rest_framework.renderers import JSONRenderer


class ControlRenderer(JSONRenderer):
    media_type = "application/vnd.tea-taster+json"


def negotiated(request):
    return isinstance(getattr(request, "accepted_renderer", None), ControlRenderer)


def route(name, *args):
    return reverse("v2-" + name, args=args)


def template(name):
    prefix, segment, _ = route(name, 1).rpartition("/1/")
    if not segment:
        raise ValueError("Expected a single trailing identifier")
    return prefix + "/{id}/"


def controls(links=None, actions=None):
    return {
        "_links": {name: {"href": href} for name, href in (links or {}).items()},
        "_actions": actions or {},
    }


def present(request, data, project, *args):
    if not negotiated(request):
        return data
    return {"data": data, **project(data, *args)}


def form(name, href, *, proof=None, **values):
    method = "PATCH" if proof else "POST"
    media = "application/json"
    if name == "sign-out":
        method, media = "DELETE", "none"
    if name == "delete-account":
        method = "DELETE"
    if name in {"sign-in", "verify"}:
        media = "application/x-www-form-urlencoded"
    action = {
        "href": href,
        "method": method,
        "type": media,
        "input": name,
        "values": values,
        "requires": ["csrf"],
    }
    if proof:
        action["validator"] = proof
        action["requires"].append("if-match")
    return action


def discovery(data, pending=False, password_review=False, invitation=False):
    links = {"current-wheel": route("current-wheel"), "wheel": template("pinned-wheel")}
    if pending or data["user"] is not None:
        links["terms"] = route("terms")
    if pending:
        return controls(links, {"sign-out": form("sign-out", route("session"))})
    if data["user"] is None:
        actions = {
            "sign-in-" + provider: form(
                "sign-in", reverse("provider-login", args=[provider])
            )
            for provider in settings.PROVIDERS
            if data["feature_flags"]["auth_" + provider]
        }
        if settings.PASSWORD_AUTH:
            actions["sign-in-email"] = form("sign-in-email", route("password-login"))
        if settings.PASSWORD_AUTH_MAIL:
            actions["sign-up-email"] = form("sign-up-email", route("password-signup"))
            actions["reset-password"] = form(
                "reset-password", route("password-reset-request")
            )
        return controls(links, actions)
    if password_review:
        links["account"] = route("account")
        return controls(links, {"sign-out": form("sign-out", route("session"))})
    links.update(
        {
            "account": route("account"),
            "membership": route("membership"),
            "tea-types": route("tea-types"),
            "teas": route("teas") + "{?archived}",
            "timeline": route("tastings")
            + "{?aroma,end,name,page,producer,rating,start,type,zone}",
            "tasting": template("tasting-detail"),
            "trash": route("trash"),
        }
    )
    if data["user"]["role"] == "admin":
        links.update(
            {
                "membership-plans": route("membership-plans"),
                "membership-matrix": route("membership-matrix"),
                "membership-grants": route("membership-grants"),
                "membership-invitations": route("membership-invitation-issue"),
            }
        )
    if invitation:
        links["membership-invitation"] = route("membership-invitation-inspect")
    return controls(
        links,
        {
            "sign-out": form("sign-out", route("session")),
            "create-tea": form("create-tea", route("teas")),
            "save-tasting": form("save-tasting", route("tastings")),
        },
    )


def wheel(data):
    return controls({"self": route("pinned-wheel", data["id"])})


def tea(data, proof="self"):
    target = route("tea-detail", data["id"])
    active = data["archived_at"] is None
    change = "archive" if active else "reactivate"
    return controls(
        {"self": target},
        {
            "edit-tea": form("edit-tea", target, proof=proof),
            change: form(change, target, proof=proof, archive=active),
        },
    )


def sharing(data, target):
    actions = {}
    if data["enabled"]:
        actions["change-note-consent"] = form(
            "change-note-consent", target, proof="self"
        )
        decision = "disable-sharing"
    else:
        decision = "enable-sharing"
    actions[decision] = form(
        "sharing-enabled", target, proof="self", enabled=not data["enabled"]
    )
    return controls({"self": target}, actions)
