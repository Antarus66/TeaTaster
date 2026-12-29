# Tea Taster rights review

## Wheel provenance

On 29 December 2026 the owner confirmed that he created the application
designs and withdrew the separate design clearance task for the free
service. This decision supersedes the earlier internal hold. The
[proprietary notice](../LICENSE) covers the owner’s original work.

The original catalog dates to `b75c4e8`. The [earlier print study](../openspec/changes/archive/2026-12-20-match-tea-room-wheel/design.md)
records the references used at that time. The central emblem changed in
`8e80142` and the reference JPEGs left the current tree in `2e23e4c`.
Those historical records remain available. The authorship statement
does not claim ownership of anyone else’s work.

## What users can receive

Keep the [distribution inventory](../THIRD_PARTY_NOTICES.md) and upstream
credits with their components. The historical review below concerns
`c9b45c739168d28c62778387c4596479a5ca0453` and the follow-up notice fixes.
It records local comparisons only. The project is offering a hosted free
service. Commercial use and distribution of server images are outside
that scope.

### Provider artwork

Reviewed 28 December 2026. The [local assets](../frontend/src/design-system/assets/providers/)
match the official downloads byte for byte. The marks identify sign-in providers.
They remain subject to their respective brand terms, separate from the software licenses.
Use no recoloring, cropping or effects on the marks. Keep equal prominence and the
localized action name on both the chooser and the tasting footer.

| Source and original | Use and clear space | SHA-256 |
| --- | --- | --- |
| [Google sign-in](https://developers.google.com/identity/branding-guidelines), [button pack](https://developers.google.com/static/identity/images/signin-assets.zip), Android + Web light pill SVG without text | Use the complete 40 px approved icon-mode button. Preserve the white field, gradient, fixed padding and outline. | `01485c12740ba7b0eecb07f74a83d46d9e328d496c8e610640e6a705590ac325` |
| [Meta logo pack](https://about.meta.com/brand/resources/facebook/logo/), `Facebook_Logo_Primary.png` | Use the primary blue mark with a white letter at 20 px, above the 16 px minimum. Leave at least one quarter of its width clear, or 5 px. | `2adfd474d91fd20c51084309ed000c1ae6cc7f5f70af14d375930f5a71301308` |
| [GitHub brand toolkit](https://brand.github.com/foundations/logo), `GitHub_Invertocat_Black.svg` | Only use the standalone mark where GitHub is clearly identified. Keep it black on white at 20 px wide with its original proportions and at least 5 px clear around it. | `693d7abe6f899646cc2e96856723b45e95f71885a54910b2749f6decdf7e1ee1` |

The [production sign-in checks](../openspec/changes/complete-production-authentication/tasks.md)
cover the live provider configuration. Provider marks and any applicable
provider approval remain separate from the owner’s artwork. Keep the
[Facebook Login requirements](https://developers.facebook.com/docs/facebook-login/)
and the GitHub brand terms with the provider records. No provider approval
is implied by matching the files.

### Font attribution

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
