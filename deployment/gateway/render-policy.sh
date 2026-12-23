#!/bin/sh
set -eu
cd /etc/nginx
case "${CSP_MODE-report-only}" in
    report-only) cp browser.conf.in browser.conf ;;
    enforce) sed 's/^add_header Content-Security-Policy-Report-Only /add_header Content-Security-Policy /' browser.conf.in > browser.conf ;;
    *) echo "Invalid CSP_MODE" >&2; exit 1 ;;
esac
