"""Compose navigation from one authorized observation."""

from .conditions import representation_tag
from .controls import controls, form, negotiated, present, route, tea


def state(data, pk):
    target = route("state", pk)
    links = {"self": target}
    if data["state"] == "active":
        links["review"] = route("tasting-detail", pk)
        name, value = "move-to-trash", "trashed"
    else:
        name, value = "restore", "active"
    return controls(links, {name: form(name, target, proof="self", state=value)})


def transition(request, pk, generation, current):
    data = {"state": current}
    target = route("state", pk)
    envelope = present(request, data, state, pk)
    proof = representation_tag(request, envelope, target, generation)
    action = envelope["_actions"]
    for item in action.values():
        item["validator"] = proof
    return action


def detail(data, request, generation):
    pk = data["id"]
    target = route("tasting-detail", pk)
    return controls(
        {
            "self": target,
            "state": route("state", pk),
            "sharing": route("sharing", pk),
            "wheel": route("pinned-wheel", data["wheel"]["id"]),
        },
        {
            "edit-metadata": form("edit-metadata", target, proof="self"),
            **transition(request, pk, generation, "active"),
        },
    )


def review(data, available=True):
    links = {"review": route("tasting-detail", data["id"])} if available else {}
    return controls(links)


def tea_row(request, data):
    target = route("tea-detail", data["id"])
    proof = representation_tag(request, present(request, data, tea), target, "")
    return tea(data, proof)


def page_controls(request, response, links, *, rows=None):
    if not negotiated(request):
        return
    data = response.data
    items = {}
    actions = {}
    source = request.resolver_match.url_name
    if source == "v2-trash":
        for row in rows:
            items[str(row.pk)] = controls(
                {"state": route("state", row.pk)},
                transition(request, row.pk, row.lifecycle_version, "trashed"),
            )
        if items:
            actions["purge"] = form("purge", route("purges"))
    else:
        for record in data["results"]:
            items[str(record["id"])] = (
                tea_row(request, record) if source == "v2-teas" else review(record)
            )
    navigation = {"self": request.get_full_path(), **links}
    response.data = {
        "data": data,
        **controls(navigation, actions),
        "_items": items,
    }
