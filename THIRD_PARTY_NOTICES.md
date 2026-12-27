# Distribution inventory

Reviewed against the d48bb5f application and its lockfiles, including the
backend recovery dependencies added in cca3c3b. Scope includes
transitive packages. Runtime candidates include server-only and build inputs.
Only a final comparison with the actual shipping artifacts can confirm inclusion.

- [Browser notices](frontend/public/third-party.txt) collect available runtime
  package notices and the licenses for Lora, Shippori Mincho and Source Sans 3.
  Keep them at /third-party.txt alongside the unchanged bundled fonts.
  Retain notices for font distributions and check reserved names for modifications.
- Preserve [tooling notices](.agents/THIRD_PARTY_NOTICES.md) and individual
  skill licenses when redistributing repository tooling.
- Original code in backend, frontend and deployment is covered by the [source
  notice](LICENSE) only to the extent owned by its holder. No prior root LICENSE
  was found in the reviewed local history. This does not establish chain of title.
- **Release blockers.** Confirm authorization for the reference images in
  examples and design-handoff, the catalog in backend/tea/seed, the paper,
  icon and vector assets in frontend/public and any derived graphics.
  Exclude unresolved assets from distribution. Check separately bundled Next,
  Django admin and documentation vendor files, container base layers, and each
  target-specific optional package before shipping a binary.
- Retain upstream notices, copyright and permission texts. Review attribution
  and change statements for CC-BY and Apache packages, file-level source duties
  for MPL, and library source, modification and relinking conditions for LGPL
  (including psycopg and bundled image libraries). Commercial clearance is
  pending a review of actual artifacts and unresolved rights.

## Python environment

Source versions from [requirements](backend/requirements.txt) and installed
wheel metadata in the backend image. Preserve the indicated dist-info files.

Package | Version | Declared terms | License or notice files
---|---|---|---
| asgiref | 3.14.0 | BSD-3-Clause | asgiref-3.14.0.dist-info/licenses/LICENSE |
| attrs | 26.1.0 | MIT | attrs-26.1.0.dist-info/licenses/LICENSE |
| boto3 | 1.45.8 | Apache-2.0 | boto3-1.45.8.dist-info/LICENSE, boto3-1.45.8.dist-info/NOTICE |
| botocore | 1.45.8 | Apache-2.0 | botocore-1.45.8.dist-info/LICENSE.txt, botocore-1.45.8.dist-info/NOTICE |
| certifi | 2026.11.20 | MPL-2.0 | certifi-2026.11.20.dist-info/licenses/LICENSE |
| cffi | 2.1.1 | MIT-0 | cffi-2.1.1.dist-info/licenses/LICENSE |
| charset-normalizer | 3.5.3 | MIT | charset_normalizer-3.5.3.dist-info/licenses/LICENSE |
| cryptography | 51.0.1 | Apache-2.0 OR BSD-3-Clause | cryptography-51.0.1.dist-info/licenses/LICENSE, cryptography-51.0.1.dist-info/licenses/LICENSE.APACHE, cryptography-51.0.1.dist-info/licenses/LICENSE.BSD |
| Django | 5.2.20 | BSD-3-Clause | django-5.2.20.dist-info/licenses/AUTHORS, django-5.2.20.dist-info/licenses/LICENSE, django-5.2.20.dist-info/licenses/LICENSE.python |
| django-allauth | 65.23.2 | MIT | django_allauth-65.23.2.dist-info/licenses/LICENSE |
| djangorestframework | 3.18.3 | BSD-3-Clause | djangorestframework-3.18.3.dist-info/licenses/LICENSE.md |
| drf-spectacular | 0.30.0 | BSD-3-Clause | drf_spectacular-0.30.0.dist-info/licenses/LICENSE |
| drf-spectacular-sidecar | 2026.10.1 | BSD | drf_spectacular_sidecar-2026.10.1.dist-info/licenses/LICENSE |
| gunicorn | 27.0.1 | MIT | gunicorn-27.0.1.dist-info/licenses/LICENSE |
| idna | 3.22 | BSD-3-Clause | idna-3.22.dist-info/licenses/LICENSE.md |
| inflection | 0.6.1 | MIT | inflection-0.6.1.dist-info/licenses/LICENSE |
| jmespath | 1.1.0 | MIT | jmespath-1.1.0.dist-info/LICENSE |
| jsonschema | 4.26.0 | MIT | jsonschema-4.26.0.dist-info/licenses/COPYING |
| jsonschema-specifications | 2025.9.1 | MIT | jsonschema_specifications-2025.9.1.dist-info/licenses/COPYING |
| oauthlib | 4.0.1 | BSD-3-Clause | oauthlib-4.0.1.dist-info/licenses/LICENSE |
| pip | 25.0.1 | MIT | pip-25.0.1.dist-info/LICENSE.txt |
| psycopg | 3.3.10 | LGPL-3.0-only | psycopg-3.3.10.dist-info/licenses/LICENSE.txt |
| psycopg-binary | 3.3.10 | LGPL-3.0-only | psycopg_binary-3.3.10.dist-info/licenses/LICENSE.txt |
| pycparser | 3.12 | BSD-3-Clause | pycparser-3.12.dist-info/licenses/LICENSE |
| PyJWT | 2.15.1 | MIT | pyjwt-2.15.1.dist-info/licenses/AUTHORS.rst, pyjwt-2.15.1.dist-info/licenses/LICENSE |
| python-dateutil | 4.0.0 | BSD-3-Clause | python_dateutil-4.0.0.dist-info/licenses/AUTHORS.md, python_dateutil-4.0.0.dist-info/licenses/LICENSE |
| PyYAML | 6.0.5 | MIT | pyyaml-6.0.5.dist-info/licenses/LICENSE |
| referencing | 0.37.0 | MIT | referencing-0.37.0.dist-info/licenses/COPYING |
| requests | 2.34.2 | Apache-2.0 | requests-2.34.2.dist-info/licenses/LICENSE, requests-2.34.2.dist-info/licenses/NOTICE |
| rpds-py | 2026.9.1 | MIT | rpds_py-2026.9.1.dist-info/licenses/LICENSE |
| s3transfer | 0.19.5 | Apache License 2.0 | s3transfer-0.19.5.dist-info/LICENSE.txt, s3transfer-0.19.5.dist-info/NOTICE.txt |
| sqlparse | 0.6.1 | see wheel notices | sqlparse-0.6.1.dist-info/licenses/AUTHORS, sqlparse-0.6.1.dist-info/licenses/LICENSE |
| typing_extensions | 4.16.0 | PSF-2.0 | typing_extensions-4.16.0.dist-info/licenses/LICENSE |
| tzdata | 2026.6 | Apache-2.0 | tzdata-2026.6.dist-info/licenses/LICENSE, tzdata-2026.6.dist-info/licenses/licenses/LICENSE_APACHE |
| uritemplate | 4.2.0 | BSD 3-Clause OR Apache-2.0 | uritemplate-4.2.0.dist-info/licenses/LICENSE |
| urllib3 | 2.8.1 | MIT | urllib3-2.8.1.dist-info/licenses/LICENSE.txt |
| whitenoise | 6.12.0 | MIT | whitenoise-6.12.0.dist-info/licenses/LICENSE |

## Frontend dependency inventory

See [locked package sources and integrity values](frontend/package-lock.json).
“Check target” means no standalone notice was collected from this host.
Inspect the actual package and bundled files before shipping that target.

Package | Version | Declared terms | Scope | Collected file
---|---|---|---|---
| @acemir/cssom | 0.9.33 | MIT | development | dev |
| @asamuzakjp/css-color | 4.1.2 | MIT | development | dev |
| @asamuzakjp/dom-selector | 6.8.1 | MIT | development | dev |
| @asamuzakjp/nwsapi | 2.3.9 | MIT | development | dev |
| @axe-core/playwright | 4.14.1 | MPL-2.0 | development | dev |
| @babel/code-frame | 7.29.20 | MIT | runtime candidate | LICENSE |
| @babel/compat-data | 7.29.17 | MIT | development | dev |
| @babel/core | 7.29.21 | MIT | development | dev |
| @babel/generator | 7.29.21 | MIT | runtime candidate | LICENSE |
| @babel/helper-compilation-targets | 7.29.17 | MIT | development | dev |
| @babel/helper-globals | 7.29.17 | MIT | runtime candidate | LICENSE |
| @babel/helper-module-imports | 7.29.17 | MIT | runtime candidate | LICENSE |
| @babel/helper-module-transforms | 7.29.20 | MIT | development | dev |
| @babel/helper-string-parser | 7.29.20 | MIT | runtime candidate | LICENSE |
| @babel/helper-validator-identifier | 7.29.20 | MIT | runtime candidate | LICENSE |
| @babel/helper-validator-option | 7.29.17 | MIT | development | dev |
| @babel/helpers | 7.29.20 | MIT | development | dev |
| @babel/parser | 7.29.21 | MIT | runtime candidate | LICENSE |
| @babel/runtime | 7.29.20 | MIT | runtime candidate | LICENSE |
| @babel/template | 7.29.17 | MIT | runtime candidate | LICENSE |
| @babel/traverse | 7.29.20 | MIT | runtime candidate | LICENSE |
| @babel/types | 7.29.20 | MIT | runtime candidate | LICENSE |
| @csstools/color-helpers | 6.1.3 | MIT-0 | development | dev |
| @csstools/css-calc | 3.4.4 | MIT | development | dev |
| @csstools/css-color-parser | 4.2.8 | MIT | development | dev |
| @csstools/css-parser-algorithms | 4.0.3 | MIT | development | dev |
| @csstools/css-syntax-patches-for-csstree | 1.1.17 | MIT-0 | development | dev |
| @csstools/css-tokenizer | 4.0.3 | MIT | development | dev |
| @emnapi/core | 1.11.0 | MIT | development | dev |
| @emnapi/runtime | 1.11.0 | MIT | development | dev |
| @emnapi/runtime | 1.11.3 | MIT | optional runtime | check target |
| @emnapi/wasi-threads | 1.2.2 | MIT | development | dev |
| @emotion/babel-plugin | 11.13.5 | MIT | runtime candidate | LICENSE |
| @emotion/cache | 11.14.0 | MIT | runtime candidate | LICENSE |
| @emotion/hash | 0.9.2 | MIT | runtime candidate | LICENSE |
| @emotion/is-prop-valid | 1.4.0 | MIT | runtime candidate | LICENSE |
| @emotion/memoize | 0.9.0 | MIT | runtime candidate | LICENSE |
| @emotion/react | 11.14.0 | MIT | runtime candidate | LICENSE |
| @emotion/serialize | 1.3.3 | MIT | runtime candidate | LICENSE |
| @emotion/sheet | 1.4.0 | MIT | runtime candidate | LICENSE |
| @emotion/styled | 11.14.1 | MIT | runtime candidate | LICENSE |
| @emotion/unitless | 0.10.0 | MIT | runtime candidate | LICENSE |
| @emotion/use-insertion-effect-with-fallbacks | 1.2.0 | MIT | runtime candidate | LICENSE |
| @emotion/utils | 1.4.2 | MIT | runtime candidate | LICENSE |
| @emotion/weak-memoize | 0.4.0 | MIT | runtime candidate | LICENSE |
| @esbuild/aix-ppc64 | 0.28.2 | MIT | development | dev |
| @esbuild/android-arm | 0.28.2 | MIT | development | dev |
| @esbuild/android-arm64 | 0.28.2 | MIT | development | dev |
| @esbuild/android-x64 | 0.28.2 | MIT | development | dev |
| @esbuild/darwin-arm64 | 0.28.2 | MIT | development | dev |
| @esbuild/darwin-x64 | 0.28.2 | MIT | development | dev |
| @esbuild/freebsd-arm64 | 0.28.2 | MIT | development | dev |
| @esbuild/freebsd-x64 | 0.28.2 | MIT | development | dev |
| @esbuild/linux-arm | 0.28.2 | MIT | development | dev |
| @esbuild/linux-arm64 | 0.28.2 | MIT | development | dev |
| @esbuild/linux-ia32 | 0.28.2 | MIT | development | dev |
| @esbuild/linux-loong64 | 0.28.2 | MIT | development | dev |
| @esbuild/linux-mips64el | 0.28.2 | MIT | development | dev |
| @esbuild/linux-ppc64 | 0.28.2 | MIT | development | dev |
| @esbuild/linux-riscv64 | 0.28.2 | MIT | development | dev |
| @esbuild/linux-s390x | 0.28.2 | MIT | development | dev |
| @esbuild/linux-x64 | 0.28.2 | MIT | development | dev |
| @esbuild/netbsd-arm64 | 0.28.2 | MIT | development | dev |
| @esbuild/netbsd-x64 | 0.28.2 | MIT | development | dev |
| @esbuild/openbsd-arm64 | 0.28.2 | MIT | development | dev |
| @esbuild/openbsd-x64 | 0.28.2 | MIT | development | dev |
| @esbuild/openharmony-arm64 | 0.28.2 | MIT | development | dev |
| @esbuild/sunos-x64 | 0.28.2 | MIT | development | dev |
| @esbuild/win32-arm64 | 0.28.2 | MIT | development | dev |
| @esbuild/win32-ia32 | 0.28.2 | MIT | development | dev |
| @esbuild/win32-x64 | 0.28.2 | MIT | development | dev |
| @eslint-community/eslint-utils | 4.10.1 | MIT | development | dev |
| @eslint-community/eslint-utils | 4.9.1 | MIT | development | dev |
| @eslint-community/regexpp | 4.12.4 | MIT | development | dev |
| @eslint/config-array | 0.21.2 | Apache-2.0 | development | dev |
| @eslint/config-helpers | 0.4.2 | Apache-2.0 | development | dev |
| @eslint/core | 0.17.0 | Apache-2.0 | development | dev |
| @eslint/eslintrc | 3.3.7 | MIT | development | dev |
| @eslint/js | 9.39.5 | MIT | development | dev |
| @eslint/object-schema | 2.1.7 | Apache-2.0 | development | dev |
| @eslint/plugin-kit | 0.4.1 | Apache-2.0 | development | dev |
| @exodus/bytes | 1.16.0 | MIT | development | dev |
| @humanfs/core | 0.19.2 | Apache-2.0 | development | dev |
| @humanfs/node | 0.16.8 | Apache-2.0 | development | dev |
| @humanfs/types | 0.15.0 | Apache-2.0 | development | dev |
| @humanwhocodes/module-importer | 1.0.1 | Apache-2.0 | development | dev |
| @humanwhocodes/retry | 0.4.3 | Apache-2.0 | development | dev |
| @img/colour | 1.1.0 | MIT | runtime candidate | LICENSE.md |
| @img/sharp-darwin-arm64 | 0.35.6 | Apache-2.0 | optional runtime | LICENSE |
| @img/sharp-darwin-x64 | 0.35.6 | Apache-2.0 | optional runtime | check target |
| @img/sharp-freebsd-wasm32 | 0.35.6 | Apache-2.0 | optional runtime | check target |
| @img/sharp-libvips-darwin-arm64 | 1.3.5 | LGPL-3.0-or-later | optional runtime | check target |
| @img/sharp-libvips-darwin-x64 | 1.3.5 | LGPL-3.0-or-later | optional runtime | check target |
| @img/sharp-libvips-linux-arm | 1.3.5 | LGPL-3.0-or-later | optional runtime | check target |
| @img/sharp-libvips-linux-arm64 | 1.3.5 | LGPL-3.0-or-later | optional runtime | check target |
| @img/sharp-libvips-linux-ppc64 | 1.3.5 | LGPL-3.0-or-later | optional runtime | check target |
| @img/sharp-libvips-linux-riscv64 | 1.3.5 | LGPL-3.0-or-later | optional runtime | check target |
| @img/sharp-libvips-linux-s390x | 1.3.5 | LGPL-3.0-or-later | optional runtime | check target |
| @img/sharp-libvips-linux-x64 | 1.3.5 | LGPL-3.0-or-later | optional runtime | check target |
| @img/sharp-libvips-linuxmusl-arm64 | 1.3.5 | LGPL-3.0-or-later | optional runtime | check target |
| @img/sharp-libvips-linuxmusl-x64 | 1.3.5 | LGPL-3.0-or-later | optional runtime | check target |
| @img/sharp-linux-arm | 0.35.6 | Apache-2.0 | optional runtime | check target |
| @img/sharp-linux-arm64 | 0.35.6 | Apache-2.0 | optional runtime | check target |
| @img/sharp-linux-ppc64 | 0.35.6 | Apache-2.0 | optional runtime | check target |
| @img/sharp-linux-riscv64 | 0.35.6 | Apache-2.0 | optional runtime | check target |
| @img/sharp-linux-s390x | 0.35.6 | Apache-2.0 | optional runtime | check target |
| @img/sharp-linux-x64 | 0.35.6 | Apache-2.0 | optional runtime | check target |
| @img/sharp-linuxmusl-arm64 | 0.35.6 | Apache-2.0 | optional runtime | check target |
| @img/sharp-linuxmusl-x64 | 0.35.6 | Apache-2.0 | optional runtime | check target |
| @img/sharp-wasm32 | 0.35.6 | Apache-2.0 AND LGPL-3.0-or-later AND MIT | optional runtime | check target |
| @img/sharp-webcontainers-wasm32 | 0.35.6 | Apache-2.0 | optional runtime | check target |
| @img/sharp-win32-arm64 | 0.35.6 | Apache-2.0 AND LGPL-3.0-or-later | optional runtime | check target |
| @img/sharp-win32-ia32 | 0.35.6 | Apache-2.0 AND LGPL-3.0-or-later | optional runtime | check target |
| @img/sharp-win32-x64 | 0.35.6 | Apache-2.0 AND LGPL-3.0-or-later | optional runtime | check target |
| @isaacs/nonrecursive-glob-match | 1.1.9 | BlueOak-1.0.0 | development | dev |
| @jridgewell/gen-mapping | 0.3.13 | MIT | runtime candidate | LICENSE |
| @jridgewell/remapping | 2.3.5 | MIT | development | dev |
| @jridgewell/resolve-uri | 3.1.3 | MIT | runtime candidate | LICENSE |
| @jridgewell/sourcemap-codec | 1.6.0 | MIT | runtime candidate | LICENSE |
| @jridgewell/trace-mapping | 0.3.31 | MIT | runtime candidate | LICENSE |
| @mui/core-downloads-tracker | 7.3.11 | MIT | runtime candidate | LICENSE |
| @mui/icons-material | 7.3.11 | MIT | runtime candidate | LICENSE |
| @mui/material | 7.3.11 | MIT | runtime candidate | LICENSE |
| @mui/private-theming | 7.3.11 | MIT | runtime candidate | LICENSE |
| @mui/styled-engine | 7.3.10 | MIT | runtime candidate | LICENSE |
| @mui/system | 7.3.11 | MIT | runtime candidate | LICENSE |
| @mui/types | 7.4.12 | MIT | runtime candidate | LICENSE |
| @mui/utils | 7.3.11 | MIT | runtime candidate | LICENSE |
| @napi-rs/wasm-runtime | 1.3.0 | MIT | development | dev |
| @next/env | 16.5.3 | MIT | runtime candidate | license.md |
| @next/eslint-plugin-next | 16.5.3 | MIT | development | dev |
| @next/safe-image-optimization | 0.0.5 | MIT | runtime candidate | license.md |
| @next/safe-image-optimization-darwin-arm64 | 0.0.5 | MIT | optional runtime | license.md |
| @next/safe-image-optimization-darwin-x64 | 0.0.5 | MIT | optional runtime | check target |
| @next/safe-image-optimization-freebsd-wasm | 0.0.5 | MIT | optional runtime | check target |
| @next/safe-image-optimization-linux-arm64-gnu | 0.0.5 | MIT | optional runtime | check target |
| @next/safe-image-optimization-linux-arm64-musl | 0.0.5 | MIT | optional runtime | check target |
| @next/safe-image-optimization-linux-riscv64-gnu | 0.0.5 | MIT | optional runtime | check target |
| @next/safe-image-optimization-linux-x64-gnu | 0.0.5 | MIT | optional runtime | check target |
| @next/safe-image-optimization-linux-x64-musl | 0.0.5 | MIT | optional runtime | check target |
| @next/safe-image-optimization-webcontainers-wasm | 0.0.5 | MIT | optional runtime | check target |
| @next/safe-image-optimization-win32-arm64-msvc | 0.0.5 | MIT | optional runtime | check target |
| @next/safe-image-optimization-win32-x64-msvc | 0.0.5 | MIT | optional runtime | check target |
| @next/swc-darwin-arm64 | 16.5.3 | MIT | optional runtime | license.md |
| @next/swc-darwin-x64 | 16.5.3 | MIT | optional runtime | check target |
| @next/swc-linux-arm64-gnu | 16.5.3 | MIT | optional runtime | check target |
| @next/swc-linux-arm64-musl | 16.5.3 | MIT | optional runtime | check target |
| @next/swc-linux-x64-gnu | 16.5.3 | MIT | optional runtime | check target |
| @next/swc-linux-x64-musl | 16.5.3 | MIT | optional runtime | check target |
| @next/swc-win32-arm64-msvc | 16.5.3 | MIT | optional runtime | check target |
| @next/swc-win32-x64-msvc | 16.5.3 | MIT | optional runtime | check target |
| @nodelib/fs.scandir | 2.1.5 | MIT | development | dev |
| @nodelib/fs.stat | 2.0.5 | MIT | development | dev |
| @nodelib/fs.walk | 1.2.8 | MIT | development | dev |
| @nolyfill/is-core-module | 1.0.39 | MIT | development | dev |
| @oxc-parser/binding-android-arm-eabi | 0.155.0 | MIT | development | dev |
| @oxc-parser/binding-android-arm64 | 0.155.0 | MIT | development | dev |
| @oxc-parser/binding-darwin-arm64 | 0.155.0 | MIT | development | dev |
| @oxc-parser/binding-darwin-x64 | 0.155.0 | MIT | development | dev |
| @oxc-parser/binding-freebsd-x64 | 0.155.0 | MIT | development | dev |
| @oxc-parser/binding-linux-arm-gnueabihf | 0.155.0 | MIT | development | dev |
| @oxc-parser/binding-linux-arm-musleabihf | 0.155.0 | MIT | development | dev |
| @oxc-parser/binding-linux-arm64-gnu | 0.155.0 | MIT | development | dev |
| @oxc-parser/binding-linux-arm64-musl | 0.155.0 | MIT | development | dev |
| @oxc-parser/binding-linux-ppc64-gnu | 0.155.0 | MIT | development | dev |
| @oxc-parser/binding-linux-riscv64-gnu | 0.155.0 | MIT | development | dev |
| @oxc-parser/binding-linux-riscv64-musl | 0.155.0 | MIT | development | dev |
| @oxc-parser/binding-linux-s390x-gnu | 0.155.0 | MIT | development | dev |
| @oxc-parser/binding-linux-x64-gnu | 0.155.0 | MIT | development | dev |
| @oxc-parser/binding-linux-x64-musl | 0.155.0 | MIT | development | dev |
| @oxc-parser/binding-openharmony-arm64 | 0.155.0 | MIT | development | dev |
| @oxc-parser/binding-win32-arm64-msvc | 0.155.0 | MIT | development | dev |
| @oxc-parser/binding-win32-ia32-msvc | 0.155.0 | MIT | development | dev |
| @oxc-parser/binding-win32-x64-msvc | 0.155.0 | MIT | development | dev |
| @oxc-project/types | 0.155.0 | MIT | development | dev |
| @oxc-project/types | 0.163.0 | MIT | development | dev |
| @oxc-resolver/binding-android-arm-eabi | 11.21.2 | MIT | development | dev |
| @oxc-resolver/binding-android-arm64 | 11.21.2 | MIT | development | dev |
| @oxc-resolver/binding-darwin-arm64 | 11.21.2 | MIT | development | dev |
| @oxc-resolver/binding-darwin-x64 | 11.21.2 | MIT | development | dev |
| @oxc-resolver/binding-freebsd-x64 | 11.21.2 | MIT | development | dev |
| @oxc-resolver/binding-linux-arm-gnueabihf | 11.21.2 | MIT | development | dev |
| @oxc-resolver/binding-linux-arm-musleabihf | 11.21.2 | MIT | development | dev |
| @oxc-resolver/binding-linux-arm64-gnu | 11.21.2 | MIT | development | dev |
| @oxc-resolver/binding-linux-arm64-musl | 11.21.2 | MIT | development | dev |
| @oxc-resolver/binding-linux-ppc64-gnu | 11.21.2 | MIT | development | dev |
| @oxc-resolver/binding-linux-riscv64-gnu | 11.21.2 | MIT | development | dev |
| @oxc-resolver/binding-linux-riscv64-musl | 11.21.2 | MIT | development | dev |
| @oxc-resolver/binding-linux-s390x-gnu | 11.21.2 | MIT | development | dev |
| @oxc-resolver/binding-linux-x64-gnu | 11.21.2 | MIT | development | dev |
| @oxc-resolver/binding-linux-x64-musl | 11.21.2 | MIT | development | dev |
| @oxc-resolver/binding-openharmony-arm64 | 11.21.2 | MIT | development | dev |
| @oxc-resolver/binding-wasm32-wasi | 11.21.2 | MIT | development | dev |
| @oxc-resolver/binding-win32-arm64-msvc | 11.21.2 | MIT | development | dev |
| @oxc-resolver/binding-win32-x64-msvc | 11.21.2 | MIT | development | dev |
| @playwright/test | 1.66.1 | Apache-2.0 | runtime candidate | LICENSE, NOTICE |
| @popperjs/core | 2.11.8 | MIT | runtime candidate | LICENSE.md |
| @redocly/ajv | 8.11.2 | MIT | development | dev |
| @redocly/config | 0.22.0 | MIT | development | dev |
| @redocly/openapi-core | 1.34.25 | MIT | development | dev |
| @rolldown/binding-android-arm-eabi | 1.5.1 | MIT | development | dev |
| @rolldown/binding-android-arm64 | 1.5.1 | MIT | development | dev |
| @rolldown/binding-darwin-arm64 | 1.5.1 | MIT | development | dev |
| @rolldown/binding-darwin-x64 | 1.5.1 | MIT | development | dev |
| @rolldown/binding-freebsd-x64 | 1.5.1 | MIT | development | dev |
| @rolldown/binding-linux-arm-gnueabihf | 1.5.1 | MIT | development | dev |
| @rolldown/binding-linux-arm64-gnu | 1.5.1 | MIT | development | dev |
| @rolldown/binding-linux-arm64-musl | 1.5.1 | MIT | development | dev |
| @rolldown/binding-linux-ppc64-gnu | 1.5.1 | MIT | development | dev |
| @rolldown/binding-linux-s390x-gnu | 1.5.1 | MIT | development | dev |
| @rolldown/binding-linux-x64-gnu | 1.5.1 | MIT | development | dev |
| @rolldown/binding-linux-x64-musl | 1.5.1 | MIT | development | dev |
| @rolldown/binding-openharmony-arm64 | 1.5.1 | MIT | development | dev |
| @rolldown/binding-wasm32-wasi | 1.5.1 | MIT | development | dev |
| @rolldown/binding-win32-arm64-msvc | 1.5.1 | MIT | development | dev |
| @rolldown/binding-win32-x64-msvc | 1.5.1 | MIT | development | dev |
| @rolldown/pluginutils | 1.1.2 | MIT | development | dev |
| @rollup/pluginutils | 5.6.1 | MIT | development | dev |
| @rtsao/scc | 1.1.0 | MIT | development | dev |
| @standard-schema/spec | 1.1.0 | MIT | development | dev |
| @storybook/builder-vite | 11.0.7 | MIT | development | dev |
| @storybook/global | 5.0.0 | MIT | development | dev |
| @storybook/icons | 2.2.0 | MIT | development | dev |
| @storybook/nextjs-vite | 11.0.7 | MIT | development | dev |
| @storybook/react | 11.0.7 | MIT | development | dev |
| @storybook/react-vite | 11.0.7 | MIT | development | dev |
| @swc/helpers | 0.5.24 | Apache-2.0 | runtime candidate | LICENSE |
| @testing-library/dom | 10.4.2 | MIT | development | dev |
| @testing-library/react | 16.3.3 | MIT | development | dev |
| @tybys/wasm-util | 0.10.5 | MIT | development | dev |
| @types/aria-query | 5.0.4 | MIT | development | dev |
| @types/chai | 5.2.3 | MIT | development | dev |
| @types/d3 | 7.4.3 | MIT | development | dev |
| @types/d3-array | 3.2.2 | MIT | development | dev |
| @types/d3-axis | 3.0.6 | MIT | development | dev |
| @types/d3-brush | 3.0.6 | MIT | development | dev |
| @types/d3-chord | 3.0.6 | MIT | development | dev |
| @types/d3-color | 3.1.3 | MIT | development | dev |
| @types/d3-contour | 3.0.6 | MIT | development | dev |
| @types/d3-delaunay | 6.0.4 | MIT | development | dev |
| @types/d3-dispatch | 3.0.7 | MIT | development | dev |
| @types/d3-drag | 3.0.7 | MIT | development | dev |
| @types/d3-dsv | 3.0.7 | MIT | development | dev |
| @types/d3-ease | 3.0.2 | MIT | development | dev |
| @types/d3-fetch | 3.0.7 | MIT | development | dev |
| @types/d3-force | 3.0.10 | MIT | development | dev |
| @types/d3-format | 3.0.4 | MIT | development | dev |
| @types/d3-geo | 3.1.1 | MIT | development | dev |
| @types/d3-hierarchy | 3.1.7 | MIT | development | dev |
| @types/d3-interpolate | 3.0.4 | MIT | development | dev |
| @types/d3-path | 3.1.1 | MIT | development | dev |
| @types/d3-polygon | 3.0.2 | MIT | development | dev |
| @types/d3-quadtree | 3.0.6 | MIT | development | dev |
| @types/d3-random | 3.0.4 | MIT | development | dev |
| @types/d3-scale | 4.0.9 | MIT | development | dev |
| @types/d3-scale-chromatic | 3.1.0 | MIT | development | dev |
| @types/d3-selection | 3.0.14 | MIT | development | dev |
| @types/d3-shape | 3.2.0 | MIT | development | dev |
| @types/d3-time | 3.0.4 | MIT | development | dev |
| @types/d3-time-format | 4.0.3 | MIT | development | dev |
| @types/d3-timer | 3.0.2 | MIT | development | dev |
| @types/d3-transition | 3.0.9 | MIT | development | dev |
| @types/d3-zoom | 3.0.9 | MIT | development | dev |
| @types/deep-eql | 4.0.2 | MIT | development | dev |
| @types/estree | 1.0.11 | MIT | development | dev |
| @types/geojson | 7946.0.16 | MIT | development | dev |
| @types/json-schema | 7.0.15 | MIT | development | dev |
| @types/json5 | 0.0.29 | MIT | development | dev |
| @types/node | 24.19.5 | MIT | development | dev |
| @types/parse-json | 4.0.2 | MIT | runtime candidate | LICENSE |
| @types/prop-types | 15.7.15 | MIT | runtime candidate | LICENSE |
| @types/react | 19.3.4 | MIT | runtime candidate | LICENSE |
| @types/react-dom | 19.3.0 | MIT | development | dev |
| @types/react-transition-group | 4.4.12 | MIT | runtime candidate | LICENSE |
| @typescript-eslint/eslint-plugin | 8.76.0 | MIT | development | dev |
| @typescript-eslint/parser | 8.76.0 | MIT | development | dev |
| @typescript-eslint/project-service | 8.76.0 | MIT | development | dev |
| @typescript-eslint/scope-manager | 8.76.0 | MIT | development | dev |
| @typescript-eslint/tsconfig-utils | 8.76.0 | MIT | development | dev |
| @typescript-eslint/type-utils | 8.76.0 | MIT | development | dev |
| @typescript-eslint/types | 8.76.0 | MIT | development | dev |
| @typescript-eslint/typescript-estree | 8.76.0 | MIT | development | dev |
| @typescript-eslint/utils | 8.76.0 | MIT | development | dev |
| @typescript-eslint/visitor-keys | 8.76.0 | MIT | development | dev |
| @unrs/resolver-binding-android-arm-eabi | 1.13.0 | MIT | development | dev |
| @unrs/resolver-binding-android-arm64 | 1.13.0 | MIT | development | dev |
| @unrs/resolver-binding-darwin-arm64 | 1.13.0 | MIT | development | dev |
| @unrs/resolver-binding-darwin-x64 | 1.13.0 | MIT | development | dev |
| @unrs/resolver-binding-freebsd-x64 | 1.13.0 | MIT | development | dev |
| @unrs/resolver-binding-linux-arm-gnueabihf | 1.13.0 | MIT | development | dev |
| @unrs/resolver-binding-linux-arm-musleabihf | 1.13.0 | MIT | development | dev |
| @unrs/resolver-binding-linux-arm64-gnu | 1.13.0 | MIT | development | dev |
| @unrs/resolver-binding-linux-arm64-musl | 1.13.0 | MIT | development | dev |
| @unrs/resolver-binding-linux-loong64-gnu | 1.13.0 | MIT | development | dev |
| @unrs/resolver-binding-linux-loong64-musl | 1.13.0 | MIT | development | dev |
| @unrs/resolver-binding-linux-ppc64-gnu | 1.13.0 | MIT | development | dev |
| @unrs/resolver-binding-linux-riscv64-gnu | 1.13.0 | MIT | development | dev |
| @unrs/resolver-binding-linux-riscv64-musl | 1.13.0 | MIT | development | dev |
| @unrs/resolver-binding-linux-s390x-gnu | 1.13.0 | MIT | development | dev |
| @unrs/resolver-binding-linux-x64-gnu | 1.13.0 | MIT | development | dev |
| @unrs/resolver-binding-linux-x64-musl | 1.13.0 | MIT | development | dev |
| @unrs/resolver-binding-openharmony-arm64 | 1.13.0 | MIT | development | dev |
| @unrs/resolver-binding-win32-arm64-msvc | 1.13.0 | MIT | development | dev |
| @unrs/resolver-binding-win32-ia32-msvc | 1.13.0 | MIT | development | dev |
| @unrs/resolver-binding-win32-x64-msvc | 1.13.0 | MIT | development | dev |
| @vitest/expect | 4.1.12 | MIT | development | dev |
| @vitest/mocker | 4.1.12 | MIT | development | dev |
| @vitest/pretty-format | 4.1.12 | MIT | development | dev |
| @vitest/runner | 4.1.12 | MIT | development | dev |
| @vitest/snapshot | 4.1.12 | MIT | development | dev |
| @vitest/spy | 4.1.12 | MIT | development | dev |
| @vitest/utils | 4.1.12 | MIT | development | dev |
| acorn | 8.19.2 | MIT | development | dev |
| acorn-jsx | 5.3.2 | MIT | development | dev |
| agent-base | 7.1.4 | MIT | development | dev |
| ajv | 6.15.1 | MIT | development | dev |
| ajv | 6.15.1 | MIT | development | dev |
| ajv | 8.21.0 | MIT | development | dev |
| ajv-formats | 3.0.1 | MIT | development | dev |
| ansi-colors | 4.1.3 | MIT | development | dev |
| ansi-regex | 5.0.1 | MIT | development | dev |
| ansi-styles | 4.3.0 | MIT | development | dev |
| ansi-styles | 5.2.0 | MIT | development | dev |
| argparse | 2.0.1 | Python-2.0 | development | dev |
| aria-query | 5.3.0 | Apache-2.0 | development | dev |
| aria-query | 5.3.2 | Apache-2.0 | development | dev |
| array-buffer-byte-length | 1.0.2 | MIT | development | dev |
| array-includes | 3.2.1 | MIT | development | dev |
| array.prototype.findlast | 1.2.5 | MIT | development | dev |
| array.prototype.findlastindex | 1.2.6 | MIT | development | dev |
| array.prototype.flat | 1.3.3 | MIT | development | dev |
| array.prototype.flatmap | 1.3.3 | MIT | development | dev |
| array.prototype.tosorted | 1.1.4 | MIT | development | dev |
| arraybuffer.prototype.slice | 1.0.4 | MIT | development | dev |
| assertion-error | 2.0.1 | MIT | development | dev |
| ast-types-flow | 0.0.8 | MIT | development | dev |
| async-function | 1.0.0 | MIT | development | dev |
| available-typed-arrays | 1.0.7 | MIT | development | dev |
| axe-core | 4.14.1 | MPL-2.0 | development | dev |
| axobject-query | 4.1.0 | Apache-2.0 | development | dev |
| babel-plugin-macros | 3.1.0 | MIT | runtime candidate | LICENSE |
| balanced-match | 1.0.2 | MIT | development | dev |
| balanced-match | 4.0.4 | MIT | development | dev |
| baseline-browser-mapping | 2.11.45 | Apache-2.0 | runtime candidate | LICENSE.txt |
| bidi-js | 1.1.0 | MIT | development | dev |
| brace-expansion | 1.1.22 | MIT | development | dev |
| brace-expansion | 2.1.8 | MIT | development | dev |
| brace-expansion | 5.1.6 | MIT | development | dev |
| braces | 3.0.3 | MIT | development | dev |
| browserslist | 4.29.6 | MIT | development | dev |
| call-bind | 1.0.9 | MIT | development | dev |
| call-bind-apply-helpers | 1.0.2 | MIT | development | dev |
| call-bound | 1.0.4 | MIT | development | dev |
| callsites | 3.1.0 | MIT | runtime candidate | license |
| caniuse-lite | 1.0.30001835 | CC-BY-4.0 | runtime candidate | LICENSE |
| chai | 6.3.0 | MIT | development | dev |
| chalk | 4.1.2 | MIT | development | dev |
| change-case | 5.4.4 | MIT | development | dev |
| client-only | 0.0.1 | MIT | runtime candidate | check target |
| clsx | 2.1.1 | MIT | runtime candidate | license |
| color-convert | 2.0.1 | MIT | development | dev |
| color-name | 1.1.4 | MIT | development | dev |
| colorette | 1.4.0 | MIT | development | dev |
| commander | 7.2.0 | MIT | runtime candidate | LICENSE |
| concat-map | 0.0.1 | MIT | development | dev |
| convert-source-map | 1.9.0 | MIT | runtime candidate | LICENSE |
| convert-source-map | 2.0.0 | MIT | development | dev |
| convert-source-map | 2.0.0 | MIT | development | dev |
| cosmiconfig | 7.1.0 | MIT | runtime candidate | LICENSE |
| cross-spawn | 7.1.2 | MIT | development | dev |
| css-tree | 3.2.1 | MIT | development | dev |
| cssstyle | 5.3.7 | MIT | development | dev |
| csstype | 3.2.4 | MIT | runtime candidate | LICENSE |
| d3 | 7.9.2 | ISC | runtime candidate | LICENSE |
| d3-array | 3.2.5 | ISC | runtime candidate | LICENSE |
| d3-axis | 3.0.1 | ISC | runtime candidate | LICENSE |
| d3-brush | 3.0.1 | ISC | runtime candidate | LICENSE |
| d3-chord | 3.0.2 | ISC | runtime candidate | LICENSE |
| d3-color | 3.1.1 | ISC | runtime candidate | LICENSE |
| d3-contour | 4.0.3 | ISC | runtime candidate | LICENSE |
| d3-delaunay | 6.0.6 | ISC | runtime candidate | LICENSE |
| d3-dispatch | 3.0.2 | ISC | runtime candidate | LICENSE |
| d3-drag | 3.0.1 | ISC | runtime candidate | LICENSE |
| d3-dsv | 3.0.2 | ISC | runtime candidate | LICENSE |
| d3-ease | 3.0.2 | BSD-3-Clause | runtime candidate | LICENSE |
| d3-fetch | 3.0.2 | ISC | runtime candidate | LICENSE |
| d3-force | 3.0.1 | ISC | runtime candidate | LICENSE |
| d3-format | 3.1.3 | ISC | runtime candidate | LICENSE |
| d3-geo | 3.1.2 | ISC | runtime candidate | LICENSE |
| d3-hierarchy | 3.1.3 | ISC | runtime candidate | LICENSE |
| d3-interpolate | 3.0.2 | ISC | runtime candidate | LICENSE |
| d3-path | 3.1.1 | ISC | runtime candidate | LICENSE |
| d3-polygon | 3.0.2 | ISC | runtime candidate | LICENSE |
| d3-quadtree | 3.0.2 | ISC | runtime candidate | LICENSE |
| d3-random | 3.0.2 | ISC | runtime candidate | LICENSE |
| d3-scale | 4.0.3 | ISC | runtime candidate | LICENSE |
| d3-scale-chromatic | 3.1.1 | ISC | runtime candidate | LICENSE |
| d3-selection | 3.0.1 | ISC | runtime candidate | LICENSE |
| d3-shape | 3.2.1 | ISC | runtime candidate | LICENSE |
| d3-time | 3.1.1 | ISC | runtime candidate | LICENSE |
| d3-time-format | 4.1.1 | ISC | runtime candidate | LICENSE |
| d3-timer | 3.0.2 | ISC | runtime candidate | LICENSE |
| d3-transition | 3.0.2 | ISC | runtime candidate | LICENSE |
| d3-zoom | 3.0.1 | ISC | runtime candidate | LICENSE |
| damerau-levenshtein | 1.0.8 | BSD-2-Clause | development | dev |
| data-urls | 6.0.1 | MIT | development | dev |
| data-view-buffer | 1.0.2 | MIT | development | dev |
| data-view-byte-length | 1.0.2 | MIT | development | dev |
| data-view-byte-offset | 1.0.1 | MIT | development | dev |
| debug | 3.2.7 | MIT | development | dev |
| debug | 3.2.7 | MIT | development | dev |
| debug | 3.2.7 | MIT | development | dev |
| debug | 3.2.7 | MIT | development | dev |
| debug | 4.4.3 | MIT | runtime candidate | LICENSE |
| decimal.js | 10.6.0 | MIT | development | dev |
| deep-is | 0.1.4 | MIT | development | dev |
| define-data-property | 1.1.4 | MIT | development | dev |
| define-properties | 1.2.1 | MIT | development | dev |
| delaunator | 5.1.0 | ISC | runtime candidate | LICENSE |
| dequal | 2.0.3 | MIT | development | dev |
| detect-libc | 2.1.2 | Apache-2.0 | runtime candidate | LICENSE |
| doctrine | 2.1.0 | Apache-2.0 | development | dev |
| dom-accessibility-api | 0.5.16 | MIT | development | dev |
| dom-helpers | 5.2.1 | MIT | runtime candidate | LICENSE |
| dunder-proto | 1.0.1 | MIT | development | dev |
| electron-to-chromium | 1.5.513 | ISC | development | dev |
| emoji-regex | 9.2.2 | MIT | development | dev |
| entities | 9.0.0 | BSD-2-Clause | development | dev |
| error-ex | 1.3.4 | MIT | runtime candidate | LICENSE |
| es-abstract | 1.24.2 | MIT | development | dev |
| es-abstract-get | 1.0.0 | MIT | development | dev |
| es-define-property | 1.0.1 | MIT | development | dev |
| es-errors | 1.3.0 | MIT | runtime candidate | LICENSE |
| es-iterator-helpers | 1.4.0 | MIT | development | dev |
| es-module-lexer | 2.3.2 | MIT | development | dev |
| es-object-atoms | 1.1.2 | MIT | development | dev |
| es-set-tostringtag | 2.1.0 | MIT | development | dev |
| es-shim-unscopables | 1.1.0 | MIT | development | dev |
| es-to-primitive | 1.3.4 | MIT | development | dev |
| esbuild | 0.28.2 | MIT | development | dev |
| escalade | 3.2.0 | MIT | development | dev |
| escape-string-regexp | 4.0.0 | MIT | runtime candidate | license |
| eslint | 9.39.5 | MIT | development | dev |
| eslint-config-next | 16.5.3 | MIT | development | dev |
| eslint-import-resolver-node | 0.3.10 | MIT | development | dev |
| eslint-import-resolver-typescript | 3.10.1 | ISC | development | dev |
| eslint-module-utils | 2.14.0 | MIT | development | dev |
| eslint-plugin-import | 2.32.0 | MIT | development | dev |
| eslint-plugin-jsx-a11y | 6.10.2 | MIT | development | dev |
| eslint-plugin-react | 7.37.5 | MIT | development | dev |
| eslint-plugin-react-hooks | 7.1.1 | MIT | development | dev |
| eslint-scope | 8.4.0 | BSD-2-Clause | development | dev |
| eslint-visitor-keys | 3.4.3 | Apache-2.0 | development | dev |
| eslint-visitor-keys | 3.4.3 | Apache-2.0 | development | dev |
| eslint-visitor-keys | 4.2.1 | Apache-2.0 | development | dev |
| eslint-visitor-keys | 5.0.1 | Apache-2.0 | development | dev |
| espree | 10.4.0 | BSD-2-Clause | development | dev |
| esquery | 1.7.0 | BSD-3-Clause | development | dev |
| esrecurse | 4.3.0 | BSD-2-Clause | development | dev |
| estraverse | 5.3.0 | BSD-2-Clause | development | dev |
| estree-walker | 2.0.2 | MIT | development | dev |
| estree-walker | 3.0.3 | MIT | development | dev |
| esutils | 2.0.3 | BSD-2-Clause | development | dev |
| expect-type | 1.4.0 | Apache-2.0 | development | dev |
| fast-deep-equal | 3.1.5 | MIT | development | dev |
| fast-glob | 3.3.1 | MIT | development | dev |
| fast-json-stable-stringify | 2.1.0 | MIT | development | dev |
| fast-levenshtein | 2.0.6 | MIT | development | dev |
| fast-uri | 3.1.9 | BSD-3-Clause | development | dev |
| fastq | 1.20.5 | ISC | development | dev |
| fdir | 6.5.0 | MIT | development | dev |
| file-entry-cache | 8.0.0 | MIT | development | dev |
| fill-range | 7.1.1 | MIT | development | dev |
| find-root | 1.1.0 | MIT | runtime candidate | LICENSE.md |
| find-up | 5.0.0 | MIT | development | dev |
| flat-cache | 4.0.1 | MIT | development | dev |
| flatted | 3.6.1 | ISC | development | dev |
| for-each | 0.3.5 | MIT | development | dev |
| fsevents | 2.3.3 | MIT | development | dev |
| function-bind | 1.1.2 | MIT | runtime candidate | LICENSE |
| function.prototype.name | 1.2.0 | MIT | development | dev |
| functions-have-names | 1.2.3 | MIT | development | dev |
| generator-function | 2.0.1 | MIT | development | dev |
| gensync | 1.0.0-beta.2 | MIT | development | dev |
| get-intrinsic | 1.3.0 | MIT | development | dev |
| get-proto | 1.0.1 | MIT | development | dev |
| get-symbol-description | 1.1.0 | MIT | development | dev |
| get-tsconfig | 4.14.8 | MIT | development | dev |
| glob-parent | 5.1.2 | ISC | development | dev |
| glob-parent | 6.0.2 | ISC | development | dev |
| globals | 14.0.0 | MIT | development | dev |
| globals | 16.4.0 | MIT | development | dev |
| globalthis | 1.0.4 | MIT | development | dev |
| gopd | 1.2.0 | MIT | development | dev |
| has-bigints | 1.1.0 | MIT | development | dev |
| has-flag | 4.0.0 | MIT | development | dev |
| has-property-descriptors | 1.0.2 | MIT | development | dev |
| has-proto | 1.2.0 | MIT | development | dev |
| has-symbols | 1.1.0 | MIT | development | dev |
| has-tostringtag | 1.0.2 | MIT | development | dev |
| hasown | 2.0.4 | MIT | runtime candidate | LICENSE |
| hermes-estree | 0.25.1 | MIT | development | dev |
| hermes-parser | 0.25.1 | MIT | development | dev |
| hoist-non-react-statics | 3.3.2 | BSD-3-Clause | runtime candidate | LICENSE.md |
| html-encoding-sniffer | 6.0.0 | MIT | development | dev |
| html-parse-stringify | 3.1.0 | MIT | runtime candidate | LICENSE |
| http-proxy-agent | 7.0.2 | MIT | development | dev |
| https-proxy-agent | 7.0.6 | MIT | development | dev |
| i18next | 26.7.2 | MIT | runtime candidate | LICENSE |
| iconv-lite | 0.4.24 | MIT | development | dev |
| iconv-lite | 0.6.3 | MIT | runtime candidate | LICENSE |
| ignore | 5.3.2 | MIT | development | dev |
| ignore | 7.0.18 | MIT | development | dev |
| import-fresh | 3.3.1 | MIT | runtime candidate | license |
| imurmurhash | 0.1.4 | MIT | development | dev |
| index-to-position | 1.2.0 | MIT | development | dev |
| internal-slot | 1.1.0 | MIT | development | dev |
| internmap | 2.0.3 | ISC | runtime candidate | LICENSE |
| is-array-buffer | 3.0.5 | MIT | development | dev |
| is-arrayish | 0.2.1 | MIT | runtime candidate | LICENSE |
| is-async-function | 2.1.1 | MIT | development | dev |
| is-bigint | 1.1.0 | MIT | development | dev |
| is-boolean-object | 1.2.2 | MIT | development | dev |
| is-bun-module | 2.0.0 | MIT | development | dev |
| is-callable | 1.2.7 | MIT | development | dev |
| is-core-module | 2.19.0 | MIT | runtime candidate | LICENSE |
| is-data-view | 1.0.3 | MIT | development | dev |
| is-date-object | 1.1.0 | MIT | development | dev |
| is-document.all | 1.0.0 | MIT | development | dev |
| is-extglob | 2.1.1 | MIT | development | dev |
| is-finalizationregistry | 1.1.1 | MIT | development | dev |
| is-generator-function | 1.1.2 | MIT | development | dev |
| is-glob | 4.0.3 | MIT | development | dev |
| is-map | 2.0.3 | MIT | development | dev |
| is-negative-zero | 2.0.3 | MIT | development | dev |
| is-number | 7.0.0 | MIT | development | dev |
| is-number-object | 1.1.1 | MIT | development | dev |
| is-potential-custom-element-name | 1.0.1 | MIT | development | dev |
| is-regex | 1.2.1 | MIT | development | dev |
| is-set | 2.0.3 | MIT | development | dev |
| is-shared-array-buffer | 1.0.4 | MIT | development | dev |
| is-string | 1.1.1 | MIT | development | dev |
| is-symbol | 1.1.1 | MIT | development | dev |
| is-typed-array | 1.1.15 | MIT | development | dev |
| is-weakmap | 2.0.2 | MIT | development | dev |
| is-weakref | 1.1.1 | MIT | development | dev |
| is-weakset | 2.0.4 | MIT | development | dev |
| isarray | 2.0.5 | MIT | development | dev |
| isexe | 2.0.0 | ISC | development | dev |
| iterator.prototype | 1.1.5 | MIT | development | dev |
| js-levenshtein | 1.1.6 | MIT | development | dev |
| js-tokens | 4.0.0 | MIT | runtime candidate | LICENSE |
| js-yaml | 4.3.3 | MIT | development | dev |
| jsdom | 27.4.0 | MIT | development | dev |
| jsesc | 3.1.0 | MIT | runtime candidate | LICENSE-MIT.txt |
| json-buffer | 3.0.1 | MIT | development | dev |
| json-parse-even-better-errors | 2.3.1 | MIT | runtime candidate | LICENSE.md |
| json-schema-traverse | 0.4.1 | MIT | development | dev |
| json-schema-traverse | 0.4.1 | MIT | development | dev |
| json-schema-traverse | 1.0.0 | MIT | development | dev |
| json-stable-stringify-without-jsonify | 1.0.1 | MIT | development | dev |
| json5 | 1.0.2 | MIT | development | dev |
| json5 | 2.2.3 | MIT | development | dev |
| jsx-ast-utils | 3.3.5 | MIT | development | dev |
| keyv | 4.5.4 | MIT | development | dev |
| language-subtag-registry | 0.3.23 | CC0-1.0 | development | dev |
| language-tags | 1.0.9 | MIT | development | dev |
| levn | 0.4.1 | MIT | development | dev |
| lightningcss | 1.33.0 | MPL-2.0 | development | dev |
| lightningcss-android-arm64 | 1.33.0 | MPL-2.0 | development | dev |
| lightningcss-darwin-arm64 | 1.33.0 | MPL-2.0 | development | dev |
| lightningcss-darwin-x64 | 1.33.0 | MPL-2.0 | development | dev |
| lightningcss-freebsd-x64 | 1.33.0 | MPL-2.0 | development | dev |
| lightningcss-linux-arm-gnueabihf | 1.33.0 | MPL-2.0 | development | dev |
| lightningcss-linux-arm64-gnu | 1.33.0 | MPL-2.0 | development | dev |
| lightningcss-linux-arm64-musl | 1.33.0 | MPL-2.0 | development | dev |
| lightningcss-linux-x64-gnu | 1.33.0 | MPL-2.0 | development | dev |
| lightningcss-linux-x64-musl | 1.33.0 | MPL-2.0 | development | dev |
| lightningcss-win32-arm64-msvc | 1.33.0 | MPL-2.0 | development | dev |
| lightningcss-win32-x64-msvc | 1.33.0 | MPL-2.0 | development | dev |
| lines-and-columns | 1.2.4 | MIT | runtime candidate | LICENSE |
| locate-path | 6.0.0 | MIT | development | dev |
| lodash.merge | 4.6.2 | MIT | development | dev |
| loose-envify | 1.4.0 | MIT | runtime candidate | LICENSE |
| lru-cache | 11.6.3 | BlueOak-1.0.0 | development | dev |
| lru-cache | 11.6.3 | BlueOak-1.0.0 | development | dev |
| lru-cache | 11.6.3 | BlueOak-1.0.0 | development | dev |
| lru-cache | 5.1.1 | ISC | development | dev |
| lucide-react | 1.94.0 | ISC | runtime candidate | LICENSE |
| lz-string | 1.5.0 | MIT | development | dev |
| magic-string | 0.30.21 | MIT | development | dev |
| math-intrinsics | 1.1.0 | MIT | development | dev |
| mdn-data | 2.27.1 | CC0-1.0 | development | dev |
| merge2 | 1.4.1 | MIT | development | dev |
| micromatch | 4.0.8 | MIT | development | dev |
| minimatch | 11.0.19 | BlueOak-1.0.0 | development | dev |
| minimatch | 3.1.5 | ISC | development | dev |
| minimatch | 5.1.9 | ISC | development | dev |
| minimist | 1.2.8 | MIT | development | dev |
| module-alias | 2.3.5 | MIT | development | dev |
| ms | 2.1.3 | MIT | runtime candidate | license.md |
| nanoid | 3.3.20 | MIT | runtime candidate | LICENSE |
| napi-postinstall | 0.3.8 | MIT | development | dev |
| napi-windows-process-start-time | 0.1.0 | MIT | development | dev |
| natural-compare | 1.4.0 | MIT | development | dev |
| needle | 2.9.1 | MIT | development | dev |
| next | 16.5.3 | MIT | runtime candidate | license.md |
| node-exports-info | 1.6.2 | MIT | development | dev |
| node-releases | 2.0.70 | MIT | development | dev |
| object-assign | 4.1.1 | MIT | runtime candidate | license |
| object-inspect | 1.14.0 | MIT | development | dev |
| object-keys | 1.1.1 | MIT | development | dev |
| object.assign | 4.1.7 | MIT | development | dev |
| object.entries | 1.1.9 | MIT | development | dev |
| object.fromentries | 2.0.8 | MIT | development | dev |
| object.groupby | 1.0.3 | MIT | development | dev |
| object.values | 1.2.1 | MIT | development | dev |
| obug | 2.2.1 | MIT | development | dev |
| openapi-typescript | 7.13.0 | MIT | development | dev |
| optionator | 0.9.4 | MIT | development | dev |
| own-keys | 1.0.2 | MIT | development | dev |
| oxc-parser | 0.155.0 | MIT | development | dev |
| oxc-resolver | 11.21.2 | MIT | development | dev |
| p-limit | 3.1.0 | MIT | development | dev |
| p-locate | 5.0.0 | MIT | development | dev |
| parent-module | 1.0.1 | MIT | runtime candidate | license |
| parse-json | 5.2.0 | MIT | runtime candidate | license |
| parse-json | 8.3.0 | MIT | development | dev |
| parse5 | 8.1.1 | MIT | development | dev |
| path-exists | 4.0.0 | MIT | development | dev |
| path-key | 3.1.1 | MIT | development | dev |
| path-parse | 1.0.7 | MIT | runtime candidate | LICENSE |
| path-type | 4.0.0 | MIT | runtime candidate | license |
| pathe | 2.0.3 | MIT | development | dev |
| picocolors | 1.1.1 | ISC | runtime candidate | LICENSE |
| picomatch | 2.3.2 | MIT | development | dev |
| picomatch | 4.0.7 | MIT | development | dev |
| picomatch | 4.0.7 | MIT | development | dev |
| picomatch | 4.0.7 | MIT | development | dev |
| picomatch | 4.0.7 | MIT | development | dev |
| playwright | 1.66.1 | Apache-2.0 | runtime candidate | LICENSE, NOTICE |
| playwright-core | 1.66.1 | Apache-2.0 | runtime candidate | LICENSE, NOTICE |
| pluralize | 8.0.0 | MIT | development | dev |
| possible-typed-array-names | 1.1.0 | MIT | development | dev |
| postcss | 8.5.23 | MIT | runtime candidate | LICENSE |
| postcss | 8.5.35 | MIT | development | dev |
| prelude-ls | 1.2.1 | MIT | development | dev |
| prettier | 3.10.3 | MIT | development | dev |
| pretty-format | 27.5.1 | MIT | development | dev |
| probe-image-size | 7.5.0 | MIT | development | dev |
| prop-types | 15.8.1 | MIT | runtime candidate | LICENSE |
| punycode | 2.3.1 | MIT | development | dev |
| queue-microtask | 1.2.3 | MIT | development | dev |
| react | 19.3.1 | MIT | runtime candidate | LICENSE |
| react-dom | 19.3.1 | MIT | runtime candidate | LICENSE |
| react-i18next | 16.6.6 | MIT | runtime candidate | LICENSE |
| react-is | 16.13.1 | MIT | runtime candidate | LICENSE |
| react-is | 16.13.1 | MIT | runtime candidate | LICENSE |
| react-is | 17.0.2 | MIT | development | dev |
| react-is | 19.3.1 | MIT | runtime candidate | LICENSE |
| react-transition-group | 4.4.5 | BSD-3-Clause | runtime candidate | LICENSE |
| reflect.getprototypeof | 1.0.10 | MIT | development | dev |
| regexp.prototype.flags | 1.5.4 | MIT | development | dev |
| require-from-string | 2.0.2 | MIT | development | dev |
| resolve | 1.22.14 | MIT | runtime candidate | LICENSE |
| resolve | 2.0.0-next.7 | MIT | development | dev |
| resolve | 2.0.0-next.7 | MIT | development | dev |
| resolve-from | 4.0.0 | MIT | runtime candidate | license |
| resolve-pkg-maps | 1.0.0 | MIT | development | dev |
| reusify | 1.1.0 | MIT | development | dev |
| robust-predicates | 3.0.3 | Unlicense | runtime candidate | LICENSE |
| rolldown | 1.5.1 | MIT | development | dev |
| run-parallel | 1.2.0 | MIT | development | dev |
| rw | 1.3.3 | BSD-3-Clause | runtime candidate | LICENSE |
| safe-array-concat | 1.1.4 | MIT | development | dev |
| safe-push-apply | 1.0.0 | MIT | development | dev |
| safe-regex-test | 1.1.0 | MIT | development | dev |
| safer-buffer | 2.1.2 | MIT | runtime candidate | LICENSE |
| sax | 1.8.1 | BlueOak-1.0.0 | development | dev |
| saxes | 6.0.0 | ISC | development | dev |
| scheduler | 0.28.0 | MIT | runtime candidate | LICENSE |
| semver | 6.3.2 | ISC | development | dev |
| semver | 7.8.6 | ISC | development | dev |
| semver | 7.8.6 | ISC | development | dev |
| semver | 7.8.6 | ISC | development | dev |
| semver | 7.8.6 | ISC | runtime candidate | LICENSE |
| set-function-length | 1.2.2 | MIT | development | dev |
| set-function-name | 2.0.2 | MIT | development | dev |
| set-proto | 1.0.0 | MIT | development | dev |
| sharp | 0.35.6 | Apache-2.0 | runtime candidate | LICENSE |
| shebang-command | 2.0.0 | MIT | development | dev |
| shebang-regex | 3.0.0 | MIT | development | dev |
| side-channel | 1.1.1 | MIT | development | dev |
| side-channel-list | 1.0.1 | MIT | development | dev |
| side-channel-map | 1.0.1 | MIT | development | dev |
| side-channel-weakmap | 1.0.2 | MIT | development | dev |
| siginfo | 2.0.0 | ISC | development | dev |
| source-map | 0.5.7 | BSD-3-Clause | runtime candidate | LICENSE |
| source-map-js | 1.3.0 | BSD-3-Clause | runtime candidate | LICENSE |
| stable-hash | 0.0.5 | MIT | development | dev |
| stackback | 0.0.2 | MIT | development | dev |
| std-env | 4.3.0 | MIT | development | dev |
| stop-iteration-iterator | 1.1.0 | MIT | development | dev |
| storybook | 11.0.7 | MIT | development | dev |
| string.prototype.includes | 2.0.1 | MIT | development | dev |
| string.prototype.matchall | 4.1.0 | MIT | development | dev |
| string.prototype.repeat | 1.0.0 | MIT | development | dev |
| string.prototype.trim | 1.2.11 | MIT | development | dev |
| string.prototype.trimend | 1.0.10 | MIT | development | dev |
| string.prototype.trimstart | 1.0.8 | MIT | development | dev |
| strip-bom | 3.0.0 | MIT | development | dev |
| strip-json-comments | 3.1.1 | MIT | development | dev |
| styled-jsx | 5.1.6 | MIT | runtime candidate | license.md |
| stylis | 4.2.0 | MIT | runtime candidate | LICENSE |
| supports-color | 10.2.2 | MIT | development | dev |
| supports-color | 7.2.0 | MIT | development | dev |
| supports-preserve-symlinks-flag | 1.0.0 | MIT | runtime candidate | LICENSE |
| symbol-tree | 3.2.4 | MIT | development | dev |
| tinybench | 2.9.0 | MIT | development | dev |
| tinyexec | 1.6.0 | MIT | development | dev |
| tinyglobby | 0.2.17 | MIT | development | dev |
| tinyrainbow | 3.2.1 | MIT | development | dev |
| tldts | 7.6.10 | MIT | development | dev |
| tldts-core | 7.6.10 | MIT | development | dev |
| to-regex-range | 5.0.1 | MIT | development | dev |
| tough-cookie | 6.1.1 | BSD-3-Clause | development | dev |
| tr46 | 6.0.0 | MIT | development | dev |
| ts-api-utils | 2.5.0 | MIT | development | dev |
| ts-dedent | 2.3.0 | MIT | development | dev |
| tsconfig-paths | 3.15.0 | MIT | development | dev |
| tslib | 2.9.1 | 0BSD | optional runtime | check target |
| type-check | 0.4.0 | MIT | development | dev |
| type-fest | 4.41.0 | (MIT OR CC0-1.0) | development | dev |
| typed-array-buffer | 1.0.3 | MIT | development | dev |
| typed-array-byte-length | 1.0.3 | MIT | development | dev |
| typed-array-byte-offset | 1.0.5 | MIT | development | dev |
| typed-array-length | 1.0.8 | MIT | development | dev |
| typescript | 5.9.3 | Apache-2.0 | runtime candidate | LICENSE.txt |
| typescript-eslint | 8.76.0 | MIT | development | dev |
| unbox-primitive | 1.1.0 | MIT | development | dev |
| undici-types | 7.24.6 | MIT | development | dev |
| unrs-resolver | 1.13.0 | MIT | development | dev |
| update-browserslist-db | 1.4.0 | MIT | development | dev |
| uri-js | 4.4.1 | BSD-2-Clause | development | dev |
| uri-js-replace | 1.0.4 | MIT | development | dev |
| use-sync-external-store | 1.7.0 | MIT | runtime candidate | LICENSE |
| vite | 8.4.4 | MIT | development | dev |
| vite-plugin-storybook-nextjs | 11.0.7 | MIT | development | dev |
| vitest | 4.1.12 | MIT | development | dev |
| void-elements | 3.1.0 | MIT | runtime candidate | LICENSE |
| w3c-xmlserializer | 5.0.0 | MIT | development | dev |
| webidl-conversions | 8.0.1 | BSD-2-Clause | development | dev |
| whatwg-mimetype | 4.0.0 | MIT | development | dev |
| whatwg-mimetype | 5.0.0 | MIT | development | dev |
| whatwg-url | 15.1.0 | MIT | development | dev |
| which | 2.0.2 | ISC | development | dev |
| which-boxed-primitive | 1.1.1 | MIT | development | dev |
| which-builtin-type | 1.2.1 | MIT | development | dev |
| which-collection | 1.0.2 | MIT | development | dev |
| which-typed-array | 1.1.24 | MIT | development | dev |
| why-is-node-running | 2.3.0 | MIT | development | dev |
| word-wrap | 1.2.5 | MIT | development | dev |
| ws | 8.23.4 | MIT | development | dev |
| xml-name-validator | 5.0.0 | Apache-2.0 | development | dev |
| xmlchars | 2.2.0 | MIT | development | dev |
| yallist | 3.1.1 | ISC | development | dev |
| yaml | 1.10.3 | ISC | runtime candidate | LICENSE |
| yaml-ast-parser | 0.0.43 | Apache-2.0 | development | dev |
| yargs-parser | 21.1.1 | ISC | development | dev |
| yocto-queue | 0.1.0 | MIT | development | dev |
| zod | 4.6.7 | MIT | development | dev |
| zod-validation-error | 4.0.2 | MIT | development | dev |
