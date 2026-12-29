"""Read the supported sole-owner, classic-protection profile."""

import json
from urllib.parse import urlparse

from authority import CALLERS, OWNER, REPO, REPOSITORY
from github_reader import GitHub, MainAdvanced
from journal import unique


def require(ok):
    if ok is not True:
        raise ValueError("Incomplete provider authority")


class Authority:
    def __init__(self, token, reviewers_unavailable):
        require(reviewers_unavailable is True)
        self.github = GitHub(token, {}, self)

    def set_deadline(self, check):
        self.github.check = check

    def read(self, path):
        with self.github.request(path) as response:
            url = urlparse(response.geturl())
            require(
                url.hostname == "api.github.com" and not response.headers.get("Link")
            )
            return json.load(response, object_pairs_hook=unique)

    def __call__(self, revision, environment):
        require(environment in CALLERS)
        repo = self.read("")
        require(repo["full_name"] == REPO and str(repo["id"]) == REPOSITORY)
        require(repo["owner"]["type"] == "User" and str(repo["owner"]["id"]) == OWNER)
        require(repo["default_branch"] == "main" and repo["archived"] is False)
        writers = []
        for user in self.read("collaborators?affiliation=all&per_page=100"):
            permissions = user["permissions"]
            flags = [permissions[k] for k in ("admin", "maintain", "push")]
            require(all(type(flag) is bool for flag in flags))
            if any(flags):
                writers.append(str(user["id"]))
        require(writers == [OWNER])
        require(self.read("rulesets?includes_parents=true&per_page=100") == [])
        rules = self.read("branches/main/protection")
        require(rules["enforce_admins"]["enabled"] is True)
        for key in ("allow_force_pushes", "allow_deletions"):
            require(rules[key]["enabled"] is False)
        reviews = rules["required_pull_request_reviews"]
        require(
            type(reviews) is dict and reviews["required_approving_review_count"] == 0
        )
        require(not any(reviews.get("bypass_pull_request_allowances", {}).values()))
        checks = rules["required_status_checks"]
        require(checks["strict"] is True)
        for name in ("Tea Taster CI", "Frontend architecture"):
            require(
                [c["app_id"] for c in checks["checks"] if c["context"] == name]
                == [15368]
            )
        path = "environments/" + environment
        env = self.read(path)
        require(env["name"] == environment)
        require(
            env["deployment_branch_policy"]
            == {"protected_branches": False, "custom_branch_policies": True}
        )
        require(all(r["type"] == "branch_policy" for r in env["protection_rules"]))
        policies = self.read(path + "/deployment-branch-policies?per_page=100")
        (policy,) = policies["branch_policies"]
        require(policies["total_count"] == 1 and policy["name"] == "main")
        require(policy["type"] == "branch")
        branch = self.read("branches/main")
        require(branch["protected"] is True)
        if branch["commit"]["sha"] != revision:
            raise MainAdvanced("Main changed during protection checks")
        return dict(
            environment=environment,
            revision=revision,
            default_branch="main",
            branches=["main"],
            required_ci="Tea Taster CI",
            complete=True,
            bypass=False,
            writers=writers,
            reviewers_available=False,
            protected_workflows=True,
        )
