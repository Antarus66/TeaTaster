# Tea Taster rights review

**Decision on 27 December 2026 — hold public release.** This is an evidence
review of `c9b45c739168d28c62778387c4596479a5ca0453` for the free service,
with a [follow-up on the corrected notices](#notice-verification).
Commit `2e23e4c` removed the two examples from main. No production approval,
grant of rights, finding of infringement or commercial clearance follows from
these checks. Keep [distribution task 3.1](../openspec/changes/protect-proprietary-source-code/tasks.md#3-distribution-review)
open. Use this review alongside the [component inventory](../THIRD_PARTY_NOTICES.md).

## Wheel provenance

| Layer | Evidence | Disposition |
| --- | --- | --- |
| Original catalog | The maintainer identifies independent tasting notes as the source of the original choices and grouping. The January 2022 files at `b75c4e8` (tree) and `62e3f9d` (English and Ukrainian) match today's [backend inputs](../backend/tea/seed/) byte for byte. | Retain the original notes and working drafts privately. The comparison establishes continuity. Git cannot independently establish provenance before the first commit. |
| Russian reference | The former Russian JPEG visually matches the central wheel in a [2018 chart credited to Elena Ivanova](https://che-cho-cha.ru/files/krug-osnovnyh-deskriptorov-chaja.pdf). The chart, group boundaries, colors and interior arrangement correspond. The original signed sheet has additional material outside the circle. | No grant identified. This is a lead for the particular chart. The two references differ in labels, structure and styling. There is no basis here to attribute the entire Tea Taster catalog to this chart. |
| Ukrainian reference | The former photograph shows a printed card with a framed teapot and TEA ROOM lettering. The distinctive mark matches the [Lviv shop's mark](https://tearoom.com.ua/wp-content/uploads/2025/04/cropped-cropped-logo-512-.png). See [Tea Room contacts](https://tearoom.com.ua/kontakty/). | The shop is a lead for finding the designer and any underlying licensors. The logo does not establish who may license the illustration, text, translations or selection. No authorization was identified for either reference. |
| Print edition | The [archived design](../openspec/changes/archive/2026-12-20-match-tea-room-wheel/design.md) and commits `9bba40f` and `2168b58` document the deliberate match. [Print data](../backend/tea/seed/print.json) supplies all 14 replacement family colors, six Ukrainian overrides, 10 taste/texture choices and 12 character choices. [Seeding](../backend/tea/features/wheels/seeding.py) reverses the order within the last seven families. The [frontend tree](../frontend/aroma-schema.json) retains the same 120 leaves grouped in the same 14 families. | Treat these specific additions, visual composition, order and downstream translations as a separate review. The earlier origin of the outer data cannot clear this later adaptation. |
| Current rendering | Commit `8e80142` replaced the central emblem with a star. The [current renderer](../frontend/src/design-system/organisms/AromaCircle/AromaCircle.tsx) and [review board](../frontend/verification/references/linux-x64/1-workspace.png) confirm it. The [old specification](../openspec/specs/aroma-tasting-layout/spec.md#requirement-printed-wheel-overview) and design handoff still describe the earlier emblem. | Keep the mark out. Treat historical reproduction instructions as provenance only. Update those requirements as part of the approved replacement design. |
| Translations and copies | The 170-entry Czech seed arrived in `b439aa8`. All five seed files ship in the API. Saved wheel versions, UI, public results, exports, fixtures, illustrated variants, previews and screenshots require review. | Check the underlying choices and rendered layout independently of who translated each label. A translation, a redraw or an alternate theme alone cannot resolve the provenance question. |

The two JPEGs entered Git at `9aec681`. At review time both blobs were
readable anonymously on the repository's main branch. Neither was present
byte for byte in the three built filesystems. No other path in the reviewed
tree used either blob. The owner chose to leave earlier Git history intact.

### Decision paths

1. **Keep the current visual treatment.** Obtain a written chain of permission
   for the actual source material. Identify the author, publisher and any
   earlier licensors. Cover adaptation, languages, public interactive display,
   the public source repository, screenshots, embeds, service hosting and
   downloads. Record the term, territory, attribution and limits on later
   paid use. Check each reused contribution. Do not assume one party owns both.
2. **Replace the reference-dependent material.** Retain independently supported
   observations. Start from the tasting task and notes, with a new composition,
   palette, grouping rationale and wording for the two inner dimensions.
   Review the inherited captions, order and translations. Preserve existing
   user picks and stable identifiers. Plan how old snapshots are read without
   exposing disputed artwork. Review every live and historical display, then
   regenerate the affected previews and public captures. Obtain design
   approval before changing the interface.

Individual factual observations and general tasting methods call for a
different analysis from original artwork or creative selection and arrangement.
The Czech statute addresses adaptations, including translations, and the
limits of protected subject matter. See sections 2 and 12 of the
[Czech Copyright Act, Ministry translation](https://mk.gov.cz/doc/cms_library/czech-republics-copyright-act-no-121_2000-as-amended_last-no-218_2025unofficial-010725_corr160226-21322.pdf).
Originality of the arrangement and substantial investment in obtaining,
verifying or presenting database contents are separate questions. See
[Directive 96/9/EC, articles 3, 5 and 7](https://eur-lex.europa.eu/eli/dir/1996/9/oj/eng)
and [CJEU C-604/10, paragraphs 37–46](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A62010CJ0604).
No conclusion on protectability of a particular card or database is assumed.
Seek a qualified assessment before relying on an exception or a disputed claim.

## What users can receive

| Finding | Evidence and action |
| --- | --- |
| Gallery | Commit `0959972` introduced the [Spring Mist capture script](../frontend/verification/stylePrints.mjs) and [27 WebP previews](../frontend/public/styles/spring-mist-v1/). It captures the app's own Storybook examples in English, Ukrainian and Czech. Each language has four wheels, two profiles and three towers. Start with the three Classic captures and check other views for affected labels and artwork. Preserve independent designs. A disabled flag or a locked style leaves these files publicly readable. |
| Template branding | [favicon.ico](../frontend/public/favicon.ico) and [vercel.svg](../frontend/public/vercel.svg) trace to the original Create Next App commit `87eabad`. Both ship. Replace the Vercel triangle favicon with an approved original and drop the unused wordmark. See [Vercel's guidelines](https://vercel.com/geist/brands). |
| Sign-in buttons | [ProviderActions](../frontend/src/design-system/molecules/forms/ProviderActions/ProviderActions.tsx) renders three MUI glyphs with [the same green styling](../frontend/src/design-system/molecules/forms/ProviderActions/ProviderActions.module.css). Google's standard multicolor G is required. Use the approved icon-mode button and verify its boundary, contrast and states. Match the other buttons to their respective official assets and terms. See [Google](https://developers.google.com/identity/branding-guidelines), [GitHub](https://brand.github.com/foundations/logo) and [Meta](https://developers.facebook.com/docs/app-review/resources/logos). Component licensing alone does not establish brand permission. |
| Paper and illustrations | The procedural grain entered at `72a2ac7`. The paper tile and drawings trace to `2c14b72` and `27605e9`. All 12 paper SVGs matched shipped files. The style gallery entered at `0959972`. Local pen drawings cite the [Aroma Atlas](../design-handoff/prototypes/aroma-atlas/README.md). |
| Fonts | All eight [WOFF2 files](../frontend/src/design-system/tokens/fonts/) matched the three pinned Fontsource tarballs and the built web image. All three package notices were present in the browser notices. The Source Sans 3 attribution was supplemented below. |
| Source and captures | The [root notice](../LICENSE) covers only rights actually held in original material. Preserve [tooling notices](../.agents/THIRD_PARTY_NOTICES.md) and individual upstream licenses. The design studies, OpenSpec history and screenshots are separate from the image build contexts. Review screenshots and embedded dependencies before redistribution. |

Retain creation records and check any external inputs for the [paper studies](../frontend/src/design-system/assets/paper/README.md)
and illustrated versions. Code history alone does not establish authorship.
The final name and logo still need a similarity search in the intended
territories and service categories. This review does not certify availability.
See [EUIPO's search guidance](https://www.euipo.europa.eu/en/trade-marks/before-applying/availability).

**Source Sans 3 attribution resolved.** The [local notice](../frontend/src/design-system/tokens/fonts/source-sans-3-LICENSE.txt)
and [browser copy](../frontend/public/third-party.txt) identify the source of each date.
The three 3.052 subsets credit Adobe in 2023. The
[Adobe 3.052 release license](https://raw.githubusercontent.com/adobe-fonts/source-sans/3.052R/LICENSE.md)
credits Adobe for 2010–2022. Both reserve the name “Source”. The original
Fontsource 5.3.2 notice beginning with Google Inc. remains intact under its
own label. The OFL terms match after whitespace normalization.
The [SIL OFL](https://openfontlicense.org/open-font-license-official-text/)
allows bundling subject to its conditions. Lora and Shippori Mincho identify
the corresponding project authors.

## Image and dependency evidence

Clean tracked build contexts at the revision above were built for Linux
amd64 with preview notices. The following SHA-256 values are local Docker
image IDs. They do not identify a future cloud release.

| Image | Local image ID |
| --- | --- |
| Web | `50ffdc23ffa320b1c7294dc8a4793ad2fffb237887403af33a1ac0adc5d793cf` |
| API | `5a4977d31792d06bc1cd7cfa0122b1c0ed717eeacedde38bfc0edbe2c951747a` |
| Gateway | `bdd77cce8cc868d605baea2fe1c7141905fd881bff9d1cd85f503403125f7c9b` |

- A second offline webpack build recorded browser module paths. All 22
  JavaScript chunks matched the web image by path and SHA-256. The build
  also contained two manifests, nine stylesheets and 21 media files.
  The npm inventory matched all 772 lockfile entries by name, version and
  multiplicity. There were 40 browser locations including the two generated
  validator inputs, 83 server locations, and 89 distinct locations total.
  The two browser and server notice files included matching root license
  texts for 87 of those 89 after whitespace normalization. The exceptions
  were `client-only` and the Linux x64 libvips package, which did not supply
  separate root license files. No completeness conclusion follows for nested
  bundles or trademarks.
- The API contained all 42 Python pins plus pip, each with a notice or
  license file in its installed metadata. The 175 static files included
  all three local supplements. Swagger UI 5.33.1 and Redoc 2.5.4 scripts
  matched upstream. The Swagger standalone preset credits matched after
  whitespace normalization. The bundle credits matched within the separate
  [static notice](../backend/tea/static/third-party.txt). The bundled file
  alone repeats the Apache license.
- All 88 web and 87 API Debian versions and 72 gateway APK versions matched
  the earlier inventory. All Debian copyright paths resolved to nonempty
  files, including five shared-directory symlinks across the two images.
  NGINX and five modules carried copyright files. Verify distribution
  conditions for the remaining packages, package managers, source offers
  and native libraries before sharing an image. The API has 14 libraries
  under `psycopg_binary.libs`. The libvips version list has 28 components.
  Check [LGPL](https://www.gnu.org/licenses/lgpl-3.0.en.html) and
  [MPL](https://www.mozilla.org/en-US/MPL/2.0/FAQ/) terms for the actual
  delivery model. Distinguish running the service, supplying client files,
  transferring images to a host and distributing binaries to other parties.

### Next.js bundled credits

Of 115 standalone Next.js compiled directories, 96 had matching builder
license text in the web notices. The separate `@edge-runtime/cookies` 6.0.0
text also matched. For one of the remaining 18 directories, the
[versioned build recipe](https://github.com/vercel/next.js/blob/v16.5.3/packages/next/taskfile.js)
ties `image-detector` to `image-size` 1.2.1, whose license is already included.

**Eight missing package texts resolved.** The original standalone image lacked
the complete texts for the eight packages below. The [server supplement](../frontend/public/third-party-next.txt)
now includes each credit and its terms. The two proxy packages use identical
text under both names. Versions and build inputs match the
[Next 16.5.3 manifest](https://github.com/vercel/next.js/blob/v16.5.3/packages/next/package.json)
and recipe. The registry tarballs matched the integrity values in the
[upstream lockfile](https://github.com/vercel/next.js/blob/v16.5.3/pnpm-lock.yaml).
The builder has nested licenses for the interceptors and hash code that the
standalone file selection omitted.

| Source of the upstream terms | Package and version |
| --- | --- |
| Package license | `@modelcontextprotocol/sdk` 1.18.1, `@mswjs/interceptors` 0.45.9, `setimmediate` 1.0.5 |
| License in package README | `constants-browserify` 1.0.0, `data-uri-to-buffer` 3.0.1, `hash.js` 1.1.7, `http-proxy-agent` 5.0.0, `https-proxy-agent` 5.0.1 |

The other nine directories were reviewed separately.

| Compiled directory | Attribution evidence |
| --- | --- |
| `punycode`, `unistore` | Explicitly named the shared Mathias Bynens text. Preserved [Unistore's Jason Miller credit](https://github.com/developit/unistore/blob/c266d1fb93b7c585d1a9110f4da35af0991a624c/README.md#license) with standard MIT terms. |
| `@next/font` | The [font build](https://github.com/vercel/next.js/blob/v16.5.3/packages/font/package.json) bundles Fontkit 2.0.2. Included its locked dependency credits, including the additional Apache 2.0 header on the [Brotli decoder](https://github.com/devongovett/brotli.js/blob/e36051345f6d27a56e5f39ea70d2f789b8574046/dec/decode.js). |
| `@next/react-refresh-utils` | The helper embeds the Facebook MIT notice. The supplement already includes that text with React Refresh. |
| `babel-packages`, `cssnano-simple`, `next-devtools` | Added Lodash, regenerate, regjsgen, cssesc, cssnano preset and Bootstrap Reboot credits. Also included the URI.js license for the MCP server bundle. |
| `next-server`, `postcss-plugin-stub-for-cssnano-simple` | The existing Next.js MIT notice covers Next's own code. Recheck nested inputs and the exact runtime variant for each image distributed. |

### Notice verification

The corrected web build uses the tracked frontend at `2e23e4c` plus the
notice and font documentation changes. The test used the local Linux amd64
gateway above with synthetic ingress settings. It covered only public web
assets. The API image and production infrastructure were unchanged.

- Web image ID `sha256:c20da34ad31f5cf750624980d6096c0b1593eae45757db14a6bb239aa419942b`.
- Both notice routes returned HTTP 200 as UTF-8 plain text without a session.
  Their bytes matched the repository files. All 33 public assets matched
  their copies in the container. Both former example paths returned 404.
- All eight font hashes matched the original audit. All 275 traced files
  across 115 Next.js compiled directories matched the locked npm install.
  The supplement matched the 96 root and two nested builder licenses and
  the eight previously missing texts after whitespace normalization and
  decoding HTML entities in README files.

These checks close the identified text discrepancies. They do not establish
complete coverage of every transitive component or binary redistribution right.

## Conditions to close the review

Resolve or replace the held material. Record approved uses and attribution
outside Git where confidential. Compare the revised service, repository,
notices and downloadable artifacts against a clean approved build, including
the public identity and exact image digests. Repeat the checks whenever the
content or distribution changes. Reopen the rights review before monetization.
