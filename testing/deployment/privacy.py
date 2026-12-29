"""Exercise a production build on loopback only, including open tabs during rollback."""
import json
from pathlib import Path
import select
import subprocess
import sys
import tempfile

from edge import Edge
from fixtures import AUTHENTICATION
from policy_edge import documents, start_upstream, upstream_checks
from rehearse import BUDGETS, Candidate, Deployment, HERE, ROOT
from release import candidate as identity, hardening_decision as decision, hardening_template as template


def configure(candidate, mode=None):
    if mode:
        candidate.config["CSP_MODE"] = mode
    (candidate.folder / "config.json").write_text(json.dumps(candidate.config))
    candidate.stack = Deployment(candidate.folder, candidate.name)
    if mode:
        candidate.compose("up", "--no-build", "-d", "--no-deps", "--force-recreate",
                          "--wait", "--wait-timeout", "60", "gateway")


def verify(candidate):
    # This matrix deliberately exceeds the small throttling-test burst. The full
    # rehearsal tests the original limits on its own independent deployment.
    candidate.config.update({k: 1200 if k.endswith("_RATE") else 100 for k in BUDGETS})
    candidate.config.pop("CSP_MODE", None)  # Exercise legacy configuration.
    configure(candidate)
    candidate.launch("build")
    candidate.launch("up")
    candidate.application()
    candidate.compose("exec", "-T", "-e", "CSP_MODE=other", "gateway",
                      "/docker-entrypoint.d/19-render-policy.sh", fail=True)
    candidate.compose("exec", "-T", "web", "node", "-e", """
        const pages = require('./.next/server/pages-manifest.json');
        if (!Object.values(pages).every(file => file.endsWith('.js'))) process.exit(1);
    """)
    edge = Edge(candidate)
    cases = start_upstream(candidate)
    fixture = dict(port=candidate.config["HTTPS_PORT"], providers=AUTHENTICATION,
                   session=edge.session("owner").split("=")[1],
                   id=int(candidate.sql("SELECT id FROM tea_tasting")))
    previous = None
    with subprocess.Popen(["node", str(HERE / "privacy.cjs")], cwd=ROOT / "frontend",
                          stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True) as test:
        try:
            for index, mode in enumerate(("report-only", "enforce", "report-only")):
                if index:
                    configure(candidate, mode)
                current = identity(candidate.folder, candidate.name, "fixture-policy", "fixture-rotation")
                assert current["csp_mode"] == mode
                if previous:
                    assert previous["csp_policy_version"] == current["csp_policy_version"]
                    assert decision(current, template(previous)) == "Blocked by candidate mismatch"
                previous = current
                edge.browser_headers(mode)
                documents(edge, mode)
                upstream_checks(candidate, edge, mode, cases)
                print(json.dumps(dict(fixture, mode=mode)), file=test.stdin, flush=True)
                if not select.select([test.stdout], [], [], 240)[0]:
                    test.kill()
                    raise TimeoutError("Browser matrix did not report a result")
                if test.stdout.readline().strip() != "passed":
                    raise RuntimeError("Browser matrix failed")
                print(mode, "controls passed, application violations 0, page errors 0", flush=True)
            test.stdin.close()
            assert test.wait(timeout=20) == 0
        finally:
            if test.poll() is None:
                test.terminate()


if __name__ == "__main__":
    if not __debug__:
        sys.exit("Run the rehearsal without Python optimization")
    with tempfile.TemporaryDirectory() as tmp:
        candidate = Candidate(Path(tmp).resolve())
        try:
            verify(candidate)
            print("Local production browser checks and rollback passed")
        finally:
            candidate.clean()
