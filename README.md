# Food Forest Planner

A modular permaculture food-forest planner: draw your site, pick plants that fit
your zones, build guilds, plan water with guardrails, and watch the canopy fill
in over twenty years. Royal theme, plain language, keyboard-first interaction.

## 5-minute quickstart

```bash
corepack enable            # only if pnpm is not installed yet
pnpm install               # installs the workspace
pnpm dev                   # starts the app at http://localhost:3000
```

Other useful commands:

```bash
pnpm test            # Vitest across packages, modules, and the web registry
pnpm typecheck       # tsc --noEmit for every workspace package
pnpm lint            # ESLint for the whole monorepo
pnpm check:modules   # module contract: registry sync, README.mdx, .describe()
pnpm build           # docs generation + docs site + web app
pnpm --filter @ffp/web test:e2e   # Playwright + axe smoke over every module page
pnpm --filter @ffp/web size        # first-load JS budget check (100 KB)
```

The docs site runs on port 3001 with `pnpm --filter @ffp/docs dev`.

## Architecture

```
food-forest-planner/
|-- apps/
|   |-- web/     Next.js App Router app. Nav + routes are generated from
|   |            apps/web/src/registry.ts; module UIs are lazy-loaded.
|   `-- docs/    Docs site. Feature list, guides, and data-reference tables are
|                generated from manifests, README.mdx files, and Zod schemas.
|                TypeDoc renders the core API into apps/docs/public/api.
|-- packages/
|   |-- core/    Pure TypeScript: module kit (defineModule, registry
|   |            validation), geometry growth curve, lunar math (suncalc),
|   |            water catchment + dig guardrails, all Zod schemas.
|   |-- ui/      Themed accessible primitives: Button, Card, Dialog, Tabs,
|   |            VisuallyHidden, SkipLink, Glossary. CSS Modules + tokens only.
|   |-- theme/   Design tokens as CSS custom properties + a TS export, with a
|   |            unit test enforcing WCAG AA on every text/background pair.
|   `-- data/    Seed plant library and companion graph as validated JSON.
`-- modules/
    |-- site-map/   Upload + calibrate + draw; keyboard-equivalent object table.
    |-- plants/     Seed plant library page and AI-research rules.
    |-- companions/ Typed companion graph + guild builder.
    |-- succession/ Timeline slider scaling canopy radii over years 1..20.
    |-- earthworks/ Catchment math + suggestion rules with hard guardrails.
    `-- lunar/      Offline moon calendar, tradition-labelled guidance, ICS.
```

Data flow, briefly: `packages/core` holds every pure function and schema;
`packages/data` validates seed JSON against those schemas; each module keeps
its own pure `logic/` and thin `ui/`; the web app is the only place that
renders modules, and it does so exclusively through the registry.

## How to add a module

1. Create `modules/<your-module>/` with `manifest.ts`, `ui/page.tsx`
   (default-export a server component), pure logic in `logic/`, tests next to
   the logic, and `README.mdx` (the docs guide page).
2. In the manifest, call `defineModule({ id, title, nav: { href, icon, order },
   schemas?, docs: "./README.mdx", dependsOn?: [] })`. Keep the manifest
   data-only: never import `./ui/...` from it. The `/modules/<id>` route loads
   `ui/page.tsx` by convention, so module client code stays off every other
   page. `pnpm check:modules` enforces this.
3. Add two lines to `apps/web/src/registry.ts`: the manifest import and one
   entry in the `registry` array. That is the entire wiring step.

Navigation entries, `/modules/<id>` routes, docs feature listings, docs guide
pages, and the README/schema contract checks all follow automatically. Removing
a module is the mirror image: delete its folder and delete its registry lines.
`pnpm check:modules` fails loudly if only one of the two happens.

## Runtime dependencies and why each one exists

| Dependency | Why |
| --- | --- |
| `next`, `react`, `react-dom` | App Router with Server Components by default; client islands only where interaction exists. |
| `zod` | Validation for every server action and route; schema `.describe()` doubles as docs copy. |
| `suncalc` | Offline moon phase math; no API calls or keys. |
| `sharp` | Re-encodes uploads and strips EXIF/GPS metadata. |
| `@radix-ui/react-dialog`, `@radix-ui/react-tabs` | Accessible behavior for the only two complex widgets; no full UI kit, no CSS-in-JS runtime. |
| `next-mdx-remote`, `remark-gfm` | Render module README.mdx and generated reference tables in the docs app. |

Development-time dependencies are `vitest`, `tsx`, `typescript`, ESLint,
`typedoc`, `zod-to-json-schema`, `@playwright/test`, `@axe-core/playwright`,
`size-limit` replaced by apps/web/scripts/first-load-size.mjs (gzip sum of the chunks the home page loads), and Changesets. No runtime dependency beyond the list above.

## Security notes

- `middleware.ts` sets a nonce-based CSP with `strict-dynamic`, HSTS,
  `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and
  `frame-ancestors 'none'`.
- Server actions validate with Zod and authorize through the single
  `requireUser()` stub in `apps/web/src/lib/auth.ts`, marked `server-only`.
  The stub has a TODO for real Auth.js/Better Auth passkey sessions.
- Uploads are size-limited, magic-byte sniffed, SVG-rejected, re-encoded, and
  stripped of location metadata.
- Stored locations are ZIP codes or two-decimal coordinates, never addresses.
- `.env.example` documents variables; no secrets live in the repository.
- Renovate keeps dependencies current; CodeQL runs weekly and on PRs.

## Accessibility notes

Skip link, landmarks, gold focus rings, labelled forms, error summaries,
44px minimum touch targets, table equivalents for every canvas, patterns plus
text for zone information (never color alone), `prefers-reduced-motion`
support, and tap-to-define glossary terms for swale, guild, dynamic
accumulator, and chop-and-drop.
