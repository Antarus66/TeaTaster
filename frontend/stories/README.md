# Tea Taster Storybook

From frontend/ on Node 24, run `npm ci` and `npx playwright install chromium --only-shell`.
Start the catalog with `npm run storybook` and visit http://127.0.0.1:6024.
Run `npm run build-storybook` to generate storybook-static/ and `npm run test:storybook`
to check that build offline in Chromium. A failing check exits nonzero. No credentials
or running application are needed. To browse the static build run
`python3 -m http.server 6024 --bind 127.0.0.1 --directory storybook-static`.

Place typed *.stories.tsx examples under stories/, components/ or design-system/.
Keep them outside pages/. Use local fixtures and the framework's mock Pages Router.
