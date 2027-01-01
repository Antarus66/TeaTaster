# Tasks

## 1. Select the endpoint

Read-only baseline checks can run independently of provider review.

- [ ] 1.1 Obtain owner permission before contacting support. Confirm all design controls, including independent issuance, automatic deployment and renewal, logging and price. If unsupported, verify Fly.io targets, pre-validation and full recurring quote.
- [ ] 1.2 Privately snapshot apex A/AAAA, TTLs and forwarding settings. Capture registration, NS, DNSSEC, MX, SPF, DKIM selectors and rotation, DMARC, validation records, www CNAME, direct HTTPS and callback configuration. Check mail dependencies on apex addresses including SPF a mechanisms. Stop on any conflict.
- [ ] 1.3 Record selected provider, rollback rehearsal and owner authorization for exact changes and costs before provisioning.

## 2. Verify and switch

After group 1 one operator controls apex settings and any deployment/apex files to prevent concurrent DNS changes.

- [ ] 2.1 Stage the approved rule or isolated handler. Verify every candidate IP with apex SNI, trusted chain, SAN, expiry, automated renewal and deployment evidence. Configure expiry alerts. Stop if evidence is missing.
- [ ] 2.2 Before and after activating temporary forwarding, test GET and HEAD over HTTP and HTTPS on IPv4 and IPv6 for / and a current public CSS path from www. Assert 302, no-store, exact root Location, no-referrer and one hop to www 200. Change only approved apex records if needed.
- [ ] 2.3 Repeat with synthetic token and external next parameters. Check callback, encoded login route, foreign Host and empty POST return 4xx without Location. Verify no query logging. Never use real secrets.
- [ ] 2.4 Compare protected settings with 1.2 after propagation, check direct www and repeat authorized mail delivery checks. On any failure execute design rollback and verify restored state.

## 3. Confirm operation

Promotion depends on all temporary checks and explicit owner approval.

- [ ] 3.1 Enable 301 with bounded caching. Repeat 2.2–2.4 expecting 301 and the approved cache lifetime. Roll back on failure.
- [ ] 3.2 Update deployment/DOMAIN.md with sanitized evidence, costs, monitoring owner and rollback. Record first automatic replacement on both families when observed, separately from configuration evidence. Run strict OpenSpec validation.
