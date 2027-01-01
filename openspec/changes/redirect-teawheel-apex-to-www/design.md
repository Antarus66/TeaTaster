# Design

## Context

On 1 January 2027 at 03:37 UTC apex A 91.239.200.45 and AAAA 2001:67c:e94:0:1:5bef:c82d:1 returned HTTP HEAD 200 and failed verified HTTPS with curl error 60. The inspected leaf covered *.thinline.cz and thinline.cz and expired 2 April 2021. The www CNAME pointed to d21xx20aoygqck.cloudfront.net and HTTPS HEAD returned 200. TLS must succeed before a browser sees Location.

## Goals / Non-Goals

Keep www canonical and use the least expensive service meeting all requirements. Follow [the domain runbook](../../../deployment/DOMAIN.md). Exclude DNS migration, changes to CloudFront, application hosts, cookies, mail and sign-in configuration. Never use the apex in login links or submit credentials to it.

## Decisions

1. Ask Český hosting first. Its 29 December reply remains the latest in the thread. Expect zero additional recurring charge subject to confirmation. The [parked domain feature](https://www.cesky-hosting.cz/clanky/novinky/pohodlne-presmerovani-parkovanych-domen-vcetne-https-1258/) would avoid another service. Independent issuance, renewal and rule controls remain unproven. Do not activate on an assumption.

   **Unsent draft for owner review**

   > Dobrý den, můžete prosím potvrdit, zda lze bez příplatku nastavit přesměrování pouze pro teawheel.com přes IPv4 i IPv6, když www.teawheel.com zůstane přes CNAME u CloudFrontu? Vystavíte a budete automaticky obnovovat a nasazovat certifikát pouze pro teawheel.com? Jak ověříme obnovu a platnost před přepnutím? Lze pro HTTP i HTTPS přesměrovat GET a HEAD přímo na https://www.teawheel.com/ bez cesty a parametrů, nejprve 302 bez ukládání do mezipaměti, poté 301, s hlavičkou Referrer-Policy nastavenou na no-referrer? Lze odmítnout přihlašovací cesty, OAuth callbacky, cizí Host a ostatní metody bez přesměrování? Potřebujeme zachovat DNS, poštu, DKIM a ověřovací záznamy. Prosím pouze o informaci, bez změn nastavení. Děkuji.

2. If unsupported, evaluate one isolated Fly.io Machine with a minimal HTTP handler, shared IPv4 and Anycast IPv6. [Published example](https://fly.io/pricing/) for shared-cpu-1x 256 MB is about USD 2.19/month plus egress and taxes. [Managed TLS](https://docs.fly.io/about/pricing) adds USD 0 for the first ten single names per organization, otherwise USD 0.10/month. Confirm regional quote, account minimums and availability before approval. One machine has downtime risk and needs patching. Use only provider-assigned A/AAAA targets. No apex flattening is available. Never pin CloudFront IPs.

   For [pre-issuance](https://docs.fly.io/networking/custom-domain), request approval for a new nonconflicting apex ACME challenge CNAME only if needed. Retain it for renewal. Stop if existing validation would change or preflight is impossible. Verify managed renewal status, persistent validation and automatic deployment with provider evidence. Test every candidate address using curl --resolve with normal trust and hostname checks before switching traffic.

3. Disable intermediate HTTP upgrades. Match only the apex authority. Reject unsafe methods, ambiguous encoded routes and authentication paths including /accounts/ before the catch-all. Return a literal root Location with Referrer-Policy no-referrer. Disable request query logging. Losing deep links avoids copying private path segments. Never pass through headers, cookies or bodies to an upstream.

## Risks / Trade-offs

Start with 302 and no-store. Only promote after temporary checks across the previous TTL and owner sign-off. Start 301 with a short explicit cache lifetime (300 seconds). Cached responses cannot be recalled. On failure disable the new rule, restore saved apex web settings, addresses and TTLs, retain the endpoint through cache expiry and remove only newly added validation after retiring the service. Recheck both families and protected records. Rollback may restore the original certificate fault. Alert on chain failures or less than 21 days remaining and verify both families serve a new serial and later expiry at first renewal.

## Parallel Apply execution

Use one worker for the whole change. Its dependent task groups share provider selection and apex state, so splitting them between workers would add coordination without independent outcomes. This change can run alongside application changes. Local preparation can continue while external authorization is pending.

| Work | Owner and boundary | Release condition |
| --- | --- | --- |
| Local redirect implementation and repeatable checks | Change worker, `deployment/apex/**` only | Selected provider meets the request contract |
| Verification evidence and task tracking | Change worker, this change directory only, sanitized | Actual checks pass before marking tasks complete |
| Domain runbook | Coordinator, apex section of `deployment/DOMAIN.md` | Merge worker result and serialize with other runbook editors |
| Live provider and DNS operations | One designated operator coordinated by the batch coordinator | Approved exact operation and exclusive mutation window |
| Main spec sync and archive | Coordinator only | Integrated implementation and required evidence pass |

Before dispatch, record root, branch, HEAD, worktree status and proposal revision. The coordinator copies only this selected proposal from its unmerged branch into a clean integration checkout and commits it before workers start. Do not assume main already contains these files. Recheck active changes and runtime conflicts at dispatch.

Use a unique batch-scoped local port, output directory and service name for endpoint checks. Do not bind the existing application gateway or reuse another task's databases or Compose project. Provider-managed redirects may need only a repeatable external verification script under `deployment/apex/`. Add a handler only for the selected dedicated endpoint. No changes to application code or shared package files are expected. Escalate an unexpected shared-file requirement to the coordinator for scheduling.

The stable contract is the fixed www destination, the method and path handling in the delta, and the unchanged www application configuration. Verify it locally using synthetic requests before dependent live work. If www or protected DNS settings change during the batch, invalidate the old baseline, capture it again and rerun affected checks. Reserve the entire snapshot, mutation, verification and rollback interval for one operator. Read-only public checks may run concurrently. Mail probes and real sign-in checks must be coordinated with their owning changes and existing authorization.

Agent discovery and local preparation require no routine user decisions. Verify the default Český hosting option against every control. If unsupported, assess the documented dedicated endpoint and current quote. Prepare the exact provider message, selected plan, cost, record diff, renewal evidence requirements, test commands and rollback before requesting the handoff's required approval. Ask only for unavailable account access or material unresolved authorization. Pending approval blocks only dependent external actions. It must not be interpreted as approval after elapsed time.

The coordinator reviews and merges the worker locally, runs combined checks, updates the shared runbook, syncs the delta and archives the verified change. PR #62 stays unmerged through these steps. Permanent redirect verification and documented managed renewal configuration are completion gates. The first future renewal is an assigned operational follow-up, recorded separately from initial configuration evidence, and must not be reported as observed in advance. No application deployment or main merge follows merely from artifact readiness.
