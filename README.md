# windows-for-react

Monorepo of the [`react-web-windows`](packages/react-web-windows) package and its demo apps.

**Live demo:** https://tgundogdu.github.io/windows-for-react/ (the playground, deployed from `main` by the
Pages workflow).

```
packages/react-web-windows   published npm package (tsdown → ESM + .d.ts)
apps/playground              main demo: app shell, nested module menu, Generator for every option
apps/router-demo             react-router pages behind the windows; windows persist across routes
```

Both apps are private Vite + Tailwind apps that use the package from source.

## Development requirements

- **Node.js** `^22.22.2`, `^24.15.0` or `>=26`. The narrowest dev tools set this range
  (jsdom, Vitest, tsdown, react-router). Odd releases (23, 25) are not supported by them.
- **npm**: the version bundled with those Node releases (10+); workspaces need at least npm 7.

These only apply to working on this repo; apps using the package need no Node at runtime.

## Scripts (run from the root)

| Command | What it does |
|---|---|
| `npm install` | Installs every workspace; the apps link the local package |
| `npm run dev` | Starts both demos in one terminal: playground on http://localhost:5173, router demo on http://localhost:5174 (package source, instant HMR; Ctrl+C stops both) |
| `npm run dev:playground` | Starts only the playground |
| `npm run dev:router` | Starts only the react-router demo |
| `npm run build` | Builds the package, then both apps |
| `npm test` | Runs the package tests (Vitest: unit in Node, components in jsdom, type tests with tsc) |
| `npm run test:coverage` | Same, with a v8 coverage report in `packages/react-web-windows/coverage` |
| `npm run typecheck` | Type-checks the package and both apps |
| `npm run lint` | oxlint over the package and both apps |
| `npm run check:package` | `publint` + `attw`: verifies `exports`, files and types of the built package |
| `npm run changeset` | Records a change for the next release |

To build the playground against the built package instead of its source:
`npm run build:package`, then in `apps/playground` run `USE_PACKAGE_DIST=1 npm run build`.

## Releasing

1. `npm run changeset` for each user-facing change, commit the generated file.
2. On `main`, the Release workflow opens a "Version Packages" PR; merging it publishes to npm
   with provenance through npm trusted publishing (configure it once on npmjs.com).

The plan and design decisions are in [PLAN.md](PLAN.md).
