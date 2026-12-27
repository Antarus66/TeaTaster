# Tasks

## 1. Establish scope

Start independently. Read dependency and resource manifests without changing them.

- [x] 1.1 Map distributed first-party files and existing notices to confirmed ownership. Flag any prior grants or uncertain rights by path for review.
- [x] 1.2 Review direct and transitive dependencies, bundled fonts, external data and copied material. Verify required notices and commercial restrictions against actual release contents.

## 2. Publish repository notices

After group 1 own root LICENSE, attribution notices and the licensing section of README.md.

- [x] 2.1 Write a name-independent proprietary notice with confirmed holder and year. Check portfolio inspection, commercial and public non-commercial restrictions, statutory exceptions and platform permissions.
- [x] 2.2 Explain public visibility and permission requests in README.md. Verify the relative LICENSE link and confirm there is no conflicting permissive claim.
- [x] 2.3 Retain upstream notices and include THIRD_PARTY_NOTICES.md where needed. Check each distribution against the inventory and provide the operator-approved attribution to the legal worker.

## 3. Distribution review

Coordinate with the release worker after the proposed build is available. Do not edit CI or contribution policy.

- [ ] 3.1 Compare repository, browser and distributable notices. Record the reviewed revision, any missing rights and whether commercial compatibility is established. Keep unresolved files out of the releasable set.

## Local review

The owner confirmed © 2022–2026 Andrii Tarusin for his original work.
The legal handoff excludes third-party material, user content and unverified
assets. [LegalFooter](../../../frontend/src/design-system/templates/Legal/LegalFooter.tsx)
reads the rights holder from the public profile and limits the claim in
English, Ukrainian and Czech. Local builds used the development profile.
Real contact, operator and publication details remain with the legal owner.

The [manual inventory](../../../THIRD_PARTY_NOTICES.md) records the package
versions, shipped locations and holds. These are isolated review copies of
`90e8e703ded2f826257935c6010df5f65d173ea8` with the notice changes.
No publication or commercial clearance follows. Keep the entire build
out of the release set while the catalog, Tea Room design, public art and
binary redistribution issues remain unresolved.

### Local comparison for 3.1

The following SHA-256 values identify the locally built images. They are
local Docker image IDs. No candidate archive or deployed image was approved.

| Linux target | Web | API | Gateway |
| --- | --- | --- | --- |
| amd64 | `221a2cf97c5bd6343ff1cd1046178f3e9ef483a7f9f3d08ee93076a0a942f5f0` | `37495deb38a96beb63862d8b0fbe485154fae5a82575997e479ef1ddbb15858b` | `b15a0d6762b0dd732de1ab780834d898ac9022d596915a51d2afbd72d3c19cf7` |
| arm64 | `62ad917f48a6580ae552b075cedefef82f2f9eb9f1f3074ffe23ed1d35970b5c` | `4b73333080a9ae8b9d56a9d60042401029a08aefecf8e3412c03cc2454fb4c3a` | Development proxy only |

- Compared all 772 dependency lock entries with the inventory and checked
  the installed notices of 36 pinned Python packages and pip. `pip check`
  passed. Browser evidence includes generated Ajv code, Next polyfills
  and all eight locally bundled WOFF2 subsets.
- A temporary module trace in the builder reproduced all 21 browser chunk
  digests. The rebuilt runner preserved these chunks, nine stylesheets and
  21 media files. The API preserved all 172 existing collected files and
  added three notice files. Eleven requests through a private, isolated
  [gateway](../../../gateway.conf) returned HTTP 200 and matched the image
  bytes, including both web notices and all three new API notices.
- The amd64 and arm64 web builds matched byte for byte for public files,
  chunks, stylesheets and media. The API builds matched on all 175 static
  files and on Python versions and license paths. Native binaries vary.
  The gateway image review used the installed Alpine package metadata.
  The HTTP check used the isolated development proxy, without public ingress.
- The notice owner grouped texts by distribution for readability, retained
  upstream wording for predictability and kept files with the existing
  asset owner for cohesion. Static paths keep notices independent of the UI.
  No TypeScript, visual component, API, database or authentication changes.
- `python3 testing/backend/verify.py` passed, including 111 harness tests,
  181 historical HTTP requests, 293 application tests and 21 tests without
  historical adapters. The static additions leave the application boundaries,
  owner checks, retries and data flows unchanged.
- `npm run verify:frontend` passed architecture checks, formatting, lint,
  types, 358 unit tests and 332 Storybook checks. It stopped at 18 of 19
  boards. The 1,454 differing pixels on board 3 were confined to the four
  legal links already rendered by [Header](../../../frontend/src/features/shell/components/Header.tsx)
  at the base revision. The separate `npm run build` passed. The continuity
  check reported the same failed board. The legal UI and integration owners
  must review the final drawer against the selected design. No baseline changed.

### Clean candidate recheck

The release owner has no approved candidate yet. Keep 3.1 open through
the [distribution prerequisites](../verify-public-launch-readiness/dispatch.json)
`documents-close` and `agreement-close`.

1. Check out the exact integrated revision into a clean directory. Confirm
   the final public profile, target and inputs. Identify the web, API and
   gateway image digests from the same build. Check the actual release
   archives, excluding local caches, fixtures and private configuration.
2. Repeat the lockfile and installed-package comparison with those images.
   Inspect `/app/node_modules`, `/app/public`, `/app/.next/static`,
   `/app/staticfiles`, wheel metadata and native libraries. Review the
   browser module list again for any changed chunks or generated validators.
3. Fetch each linked notice through the candidate gateway without a session.
   Compare the response bodies with the repository or upstream texts.
   Review the three language versions of the attribution with the legal owner.
4. Record the exact revision and image digests, remaining rights gaps and
   commercial-use decision. Exclude unresolved files and derivatives or
   withhold the package containing them. Repeat after any bundle change.
