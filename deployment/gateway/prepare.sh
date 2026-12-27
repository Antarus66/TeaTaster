#!/bin/sh
# Keep the existing Compose listener when no cloud inputs have been supplied.
set -eu
cd /etc/nginx/tea
fail() { echo "Invalid gateway configuration" >&2; exit 1; }
valid_host() {
    [ "$1" != "" ] && [ "${#1}" -le 253 ] || return 1
    case "$1" in *[!a-z0-9.-]*) return 1;; esac
    printf '%s\n' "$1" | grep -Eq '^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$'
}
valid_hex() {
    [ "${#1}" -eq 64 ] || return 1
    case "$1" in *[!0-9a-f]*) return 1;; esac
}
out=/etc/nginx/templates/default.conf.template
if [ -z "${LIGHTSAIL_ORIGIN+x}${TEA_EDGE_KEY+x}${TEA_DEPLOYMENT+x}" ]; then
    sed '/^# INSERT LISTENER$/r compose.listener' nginx.conf.template > "$out"
    exit 0
fi

valid_host "${LIGHTSAIL_ORIGIN-}" && valid_host "${PUBLIC_HOST-}" && valid_host "${STAFF_HOST-}" || fail
case "$LIGHTSAIL_ORIGIN" in *.cs.amazonlightsail.com) ;; *) fail;; esac
[ "$PUBLIC_HOST" != "$STAFF_HOST" ] && [ "$LIGHTSAIL_ORIGIN" != "$PUBLIC_HOST" ] &&
    [ "$LIGHTSAIL_ORIGIN" != "$STAFF_HOST" ] || fail
valid_hex "${TEA_EDGE_KEY-}" && valid_hex "${TEA_DEPLOYMENT-}" || fail
[ "$TEA_EDGE_KEY" != "$TEA_DEPLOYMENT" ] || fail
case "${CSP_MODE-}" in report-only|enforce) ;; *) fail;; esac
for name in LOGIN_RATE CALLBACK_RATE SHARE_RATE DATA_RATE LOGIN_BURST CALLBACK_BURST SHARE_BURST DATA_BURST; do
    value=$(printenv "$name") || fail
    case "$value" in ''|0*|*[!0-9]*) fail;; esac
    [ "${#value}" -le 5 ] && [ "$value" -le 65535 ] || fail
done
# Resolve the independent staff verifier only on staff requests.
dns=$(awk '$1 == "nameserver" && $2 ~ /^[0-9.]+$/ {print $2;exit}' /etc/resolv.conf)
[ -n "$dns" ] && [ -s /etc/ssl/certs/ca-certificates.crt ] || fail
umask 077
printf '"~^%s$" 1;\n' "$TEA_EDGE_KEY" > origin.map
# Render the same upstream routes and policy for either topology.
sed -e '/^# INSERT LISTENER$/r cloud.listener' \
    -e 's|http://api:8000|http://127.0.0.1:8000|g' \
    -e 's|http://web:3000|http://127.0.0.1:3000|g' \
    -e 's|[$]binary_remote_addr|$http_x_tea_viewer|g' \
    -e 's|[$]remote_addr|$http_x_tea_viewer|g' \
    -e 's|/run/secrets/STAFF_CA|/etc/ssl/certs/ca-certificates.crt|' \
    -e "s|resolver 127.0.0.11|resolver $dns|" \
    -e 's|# INSERT STAFF CHECK|if ($cookie_tea_staff = "") { return 403; }|' \
    -e 's|; messages=$cookie_messages||' \
    nginx.conf.template > "$out"
