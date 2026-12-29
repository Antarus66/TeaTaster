"""Check the supplied mixed-ring vocabulary."""

import json
from pathlib import Path
from unittest import TestCase


class ReviewedChoices(TestCase):
    def test_taste_and_texture_keys(self):
        path = Path(__file__).resolve().parents[3] / "backend/tea/seed/print.json"
        source = json.loads(path.read_text())
        mixed = next(b for b in source["branches"] if b["ring"] == "taste")
        supplied = {n["seed"] for n in mixed["nodes"][1:]}
        tastes = {"sweet", "salty", "sour", "bitter", "umami"}
        textures = {"astringent", "viscous", "buttery", "velvety", "rough"}
        self.assertEqual(supplied, {"taste-" + name for name in tastes | textures})
