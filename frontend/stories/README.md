# Tea Taster Storybook

From frontend/ on Node 24, run `npm ci` and `npx playwright install chromium --only-shell`.
Start the catalog with `npm run storybook` and visit http://127.0.0.1:6024.
Run `npm run build-storybook` to generate storybook-static/ and `npm run test:storybook`
to check that build offline in Chromium. A failing check exits nonzero. No credentials
or running application are needed. To browse the static build run
`python3 -m http.server 6024 --bind 127.0.0.1 --directory storybook-static`.

Place typed *.stories.tsx examples under stories/, components/ or design-system/.
Keep them outside pages/. Use local fixtures and the framework's mock Pages Router.

Use the language toolbar to change between English and Ukrainian. The viewport menu
offers 1440 × 900 and 390 × 844. The preview loads the production tokens and theme,
with isolated translations and no session or draft provider. Use useTranslation for UI strings.
Choose a sidebar path starting with Foundations, Atoms, Molecules, Organisms,
Templates or Pages. Reference your public design-system export directly as the
story meta component or in JSX. Type-only exports do not count. Keep the public
barrel reserved for visual exports. Include variants, focus, errors and density
where applicable. Exercise interactions with Playwright or a story play function.

Rebuild before testing changes. The Playwright catalog suite reads the static
index, resolves component symbols through TypeScript, denies external network
requests and checks rendered examples with axe. Run `npm run tokens` after
editing token values and commit the regenerated stylesheet with its source.

Use **Pages / Review / Saved Workspace** for Spring Mist with the live tasting wheel. Select infusion 2, reset to All infusions and switch Details on a phone. Compare Archived, Public, Untracked, Twenty Groups and Missing Wheel. In Correction Failure, open Edit metadata and apply to inspect the retained form. The catalog uses local fixtures. Real link creation, repeat tasting and trash are covered by browser journeys. **Foundations / Paper / Page Background** shows the shared canvas behind both surfaces.
