from collections import defaultdict
from pathlib import Path
import json
from django.db import transaction
from .models import CatalogNode,Head,WheelVersion


def snapshot(head):
    children=defaultdict(list)
    for node in CatalogNode.objects.filter(retired=False).order_by("position","id"):
        children[node.parent_id].append(node)

    def branch(parent):
        result=[]
        for n in children[parent]:
            item={"id":str(n.pk),"kind":n.kind,"en":n.en,"ua":n.ua,"color":n.color}
            if n.kind=="category":
                item["children"]=branch(n.pk)
            result.append(item)
        return result

    head.current=WheelVersion.objects.create(root={"color":"white","children":branch(None)})
    head.save()
    return head.current


def read(name):
    return json.loads((Path(__file__).parent/"seed"/(name+".json")).read_text())


@transaction.atomic
def seed():
    head,_=Head.objects.select_for_update().get_or_create(pk=1)
    if head.current_id:
        return head.current
    en,ua=(read(lang)["aromas"] for lang in ("en","ua"))

    def insert(raw,parent=None):
        for index,item in enumerate(raw.get("children",[])):
            key=item["name"]
            node=CatalogNode.objects.create(seed=key,en=en[key],ua=ua[key],parent=parent,
                kind="category" if "children" in item else "leaf",position=index,color=item.get("color",""))
            insert(item,node)
    insert(read("aroma-schema"))
    return snapshot(head)

from django.core.exceptions import ValidationError


def lock_head(expected):
    head=Head.objects.select_for_update().get(pk=1)
    if head.current_id != expected:
        raise ValidationError("Catalog changed. Reload before editing.")
    return head


@transaction.atomic
def publish(node,expected):
    head=lock_head(expected)
    node.full_clean()
    siblings=list(CatalogNode.objects.filter(parent=node.parent).exclude(pk=node.pk).order_by("position","id"))
    siblings.insert(node.position,node)
    for position,item in enumerate(siblings):
        item.position=position
    node.save()
    CatalogNode.objects.bulk_update(siblings,["position"])
    return snapshot(head)
