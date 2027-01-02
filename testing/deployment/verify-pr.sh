#!/usr/bin/env bash
# Run from the root of a clean task worktree.
set -euo pipefail
exec python3 -B testing/deployment/local_pr/runner.py "$@"
