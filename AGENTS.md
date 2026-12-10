# Yacd-meta

Pure frontend SPA dashboard for Clash / mihomo (Clash.Meta). Communicates directly with the backend `external-controller` HTTP/WebSocket API (`https://wiki.metacubex.one/api/`).

## Tech Stack

- Framework and language: React 19, TypeScript 7 (Go rewrite; incompatible with ESLint / `typescript-eslint`), Vite 8. Navigation uses hash links and the browser’s `hashchange` event.
- Styling and UI: Sass Modules, native HTML dialogs, local Feather SVGs, and react-window.
- State management: TanStack Query 5 (server state) + Jotai 3 (client state).
- Use Node.js 24 with its bundled npm, oxlint, and oxfmt. The exact Node.js version is in `.nvmrc`.

## Build and Check Commands

```sh
npm ci            # Install the versions in package-lock.json
npm start         # Start dev server at http://127.0.0.1:3000
npm run build     # Build production assets in ./public
npm run serve     # Preview production build
npm run typecheck # Type check (tsc --noEmit)
npm run lint      # Lint with oxlint (npm run lint:fix to apply fixes)
npm run format    # Format and sort imports (npm run format:check to verify)
```

- This repository has no test suite, no `*.test.*` files, and no test runner. Do not add a `test` script or run `npm test`.

## Architecture and Dependency Rules

- Enforce strict one-way layered dependencies: `app -> pages -> components -> modules -> store -> api`.
- `src/components/*` must not import from `src/api/*` at runtime (`import type` only). Place API calls and mutations in `src/modules/<feature>/hooks.ts`.
- `src/modules/*` must not import from `src/components/*`.
- Keep only feature subdirectories under `src/components/`; do not place loose `.tsx` files at its root.
- Use the `~/*` path alias (mapped to `src/*`) for cross-directory imports, and `./` within the same directory.
- Use TanStack Query for server state and Jotai for client state.
- Switching or editing the active backend config clears in-flight requests and WebSockets via `window.location.reload()`. Preserve this behavior when modifying backend management logic.

## Idioms and Conventions

```ts
// Good: build requests via request-helper, call through module hooks, surface errors with readErrorMessage + toast
import { getURLAndInit, readErrorMessage } from '~/misc/request-helper';
import { toast } from '~/store/toast';

const { url, init } = getURLAndInit(apiConfig);
const res = await fetch(url + '/proxies', init);
if (!res.ok) toast('error', await readErrorMessage(res));

// Bad: importing ~/api/* in a component, hand-building Authorization headers, or displaying res.statusText directly
```

- Roll back Query cache and trigger `toast` when an optimistic update fails (see `useSwitchProxy`).
- Keep UI copy in English. Use the shared messages in `src/i18n/en.ts` for component labels.

## Boundaries and Tooling Quirks

- **No ESLint**: TypeScript 7 removed the legacy JS compiler API, so `typescript-eslint` crashes on startup. `.oxlintrc.json` disables the `correctness` category and enables individual rules by name; add new rules individually rather than re-enabling categories (which pulls in React Compiler rules that misfire on this repo). Use the `oxlint-` prefix for inline suppressions.
- Run `npm run format` to sort imports with oxfmt. Keep the custom `sortImports` groups in `.oxfmtrc.json` to preserve the ordering of `.module.scss` and side-effect imports.
- **Build output goes to `public/`**: `vite.config.mts` sets `build.outDir` to `public` for static hosting and gh-pages. Do not change it to `dist/`.
- **URL query deep links**: On startup, `src/store/app.ts` parses `hostname`, `port`, and `secret` from URL query parameters. Keep this compatible when changing initialization or backend config code.
- npm uses `allowScripts` in `package.json` and `strict-allow-scripts` in `.npmrc`. Only esbuild is allowed to run install scripts. npm skips the install scripts for `@parcel/watcher` and `fsevents`.
- **Security**: Never write backend secrets, `.env` files, or credentials into repository files or git history.
