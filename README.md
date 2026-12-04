<div align="center">
  <br />
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="src/assets/logos/kinora-gh-white.svg">
    <source media="(prefers-color-scheme: light)" srcset="src/assets/logos/kinora-gh-black.svg">
    <img src="src/assets/logos/kinora-gh-black.svg" alt="Kinora" width="420">
  </picture>
  <br />
  <br />
  <h3>Animated React components for websites people remember.</h3>
  <p>199 free animated components and backgrounds for React.<br />Tune them yourself, or hand them to your agent.</p>
  <p>
    <a href="https://kinora.dev/get-started/introduction"><strong>Documentation</strong></a> ·
    <a href="https://kinora.dev/get-started/installation"><strong>Installation</strong></a> ·
    <a href="https://kinora.dev/get-started/mcp"><strong>MCP</strong></a>
  </p>
  <br />
</div>

<a href="https://kinora.dev">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/assets/readme/hero-dark.webp">
    <source media="(prefers-color-scheme: light)" srcset="public/assets/readme/hero-light.webp">
    <img src="public/assets/readme/hero-light.webp" alt="A grid of Kinora components: Topography, Fluid Glass, Circular Gallery, Gradient ASCII, Split Text, Ballpit, Metallic Paint, Light Tunnel, Profile Card and Laser Flow" width="100%">
  </picture>
</a>

## What's inside

Every component has a live demo with controls, and comes in four flavors: JavaScript or TypeScript, styled with CSS or Tailwind.

| Category                                                | Count | What you'll find                                                  |
| ------------------------------------------------------- | ----: | ----------------------------------------------------------------- |
| [Text Animations](https://kinora.dev/c/text-animations) |    33 | Split text, typewriters, rotating words and scroll reveals        |
| [Animations](https://kinora.dev/c/animations)           |    35 | Cursor effects, hover interactions, borders and image effects     |
| [Components](https://kinora.dev/c/components)           |    40 | Cards, navigation, carousels and galleries                        |
| [Pricing](https://kinora.dev/c/pricing)                 |     5 | Plan cards, comparison tables, billing toggles and usage sliders  |
| [Micro](https://kinora.dev/c/micro)                     |    33 | Buttons, toggles, indicators and other small interface details    |
| [Backgrounds](https://kinora.dev/c/backgrounds)         |    47 | Gradients, particles, grids and shader effects for whole sections |

## Installation

Add any component with the [shadcn](https://ui.shadcn.com/) CLI. The suffix picks the flavor: `JS` or `TS`, then `CSS` or `TW`.

```bash
npx shadcn@latest add @kinora/SplitText-TS-TW
```

Or with [jsrepo](https://jsrepo.dev):

```bash
npx jsrepo@latest add https://kinora.dev/r/SplitText-TS-TW
```

Prefer to copy by hand? Open a component's Code tab, pick your flavor and paste the files into your project. The [installation guide](https://kinora.dev/get-started/installation) covers both.

### Use it with your agent

Kinora works with the shadcn MCP server, so Claude Code, Cursor, Codex, VS Code and Antigravity can find and add components for you. Add the registry to your `components.json`:

```json
{
  "registries": {
    "@kinora": "https://kinora.dev/r/{name}.json"
  }
}
```

Then connect your client, for example `npx shadcn@latest mcp init --client claude`, and ask for what you need. Kinora also runs a read-only MCP server at `https://kinora.dev/mcp` for catalogue search, prop schemas and install commands. See the [MCP guide](https://kinora.dev/get-started/mcp) for every client.

### Public JSON API and embeds

The Worker exposes the same generated catalogue as JSON, with CORS enabled:

- `GET https://kinora.dev/api/components.json` returns every visible component, its category, tags, dependencies and the shadcn/jsrepo commands for each variant. Prop schemas stay in the MCP catalogue.
- `GET https://kinora.dev/api/search?q=glow` ranks matches by name, tags and description. Optional `category=` and `limit=` (1–50) narrow the result.

Every component page also has a Code-tab **Embed** section with a copyable iframe. Embeds live at `/embed/<category>/<slug>` without the docs chrome, and accept props through the query string or a parent message:

```js
iframe.contentWindow.postMessage(
  { type: 'kinora:set-props', props: { text: 'Hello', speed: 4 } },
  'https://kinora.dev'
);
```

Only keys the demo declares are accepted, values are coerced to the declared prop type, and the iframe is `frame-ancestors *` while the rest of the site stays unframeable. The parent receives `{ type: 'kinora:ready' }` once the embed mounts.

## Development

```bash
npm ci
npm run dev
```

`npm run dev` starts two processes with `concurrently`:

| Process        | URL                     | What it does                                                                                                                       |
| -------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `registry:dev` | —                       | Watches the component sources and rebuilds `public/r` with jsrepo.                                                                 |
| `vite`         | `http://127.0.0.1:5173` | The docs site. Vite uses port 5173 by default and picks the next free port if it is taken, so check its banner for the actual URL. |

Run the two processes in separate terminals when you want a fixed port: `npm run registry:dev` and `npx vite --port 5179`. The registry watcher must be running for `npx shadcn add @kinora/...` to see local edits.

For that local shadcn flow, keep a `components.json` at the root (it is gitignored) with the standard shadcn fields and this registry, and leave the Vite server running:

```json
{
  "registries": {
    "@kinora": "http://127.0.0.1:5179/r/{name}.json"
  }
}
```

Run `npx shadcn init` first if the file does not exist; the registry key is the only local addition.

Quality gates: `npm run lint`, `npm run format:check`, `npm test`, `npm run typecheck:scripts` and `npm run build`. The pre-commit hook runs ESLint and Prettier on staged files through `lint-staged`; `.github/workflows/pr.yml` runs the same checks plus the production build and `verify:seo` on every pull request.

## Deployment

Kinora is a Cloudflare Worker: `worker/index.js` serves the generated pages from `dist` and runs on asset misses for legacy redirects, removed URLs and `/health`. There is no Node server to run in production.

**Production.** Build and deploy with the project's pinned Wrangler:

```bash
npm ci
npm run build
npx wrangler deploy
```

Set `CLOUDFLARE_ACCOUNT_ID` and a `CLOUDFLARE_API_TOKEN` with **Workers Scripts: Edit**. Attach `kinora.dev` as the Worker's custom domain in the Cloudflare dashboard; routes are not checked in. `npm run build` regenerates `public/r`, `llms.txt`, `sitemap.xml`, `rss.xml` and `public/_headers`, so deploy only after it passes.

**Preview deployments.** `.github/workflows/preview.yml` builds each same-repository pull request and runs `wrangler preview`, creating an isolated Preview named `pr-<number>`. Its URL is posted as one updated PR comment, probed at `/health`, and the Preview is deleted when the PR closes. Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as repository secrets. Forked PRs skip the job because secrets are not available to them; run a preview locally with `npx wrangler preview --name pr-123` after `npm run build`.

**AI usage examples (optional).** The Code tab can show **Generate with AI**, which sends the selected props to `POST /api/example` and adds a tailored example. It is off by default: set `OPENAI_API_KEY` as a Worker secret, build with `VITE_AI_EXAMPLES=1`, and optionally set `AI_MODEL` / `AI_BASE_URL` for another OpenAI-compatible provider. The endpoint only accepts a component name and serializable props, caps the request size, and rate-limits each IP; without the key it returns `501` and the button is not built at all.

**Favorites sync and usage counters (optional, D1).** The Favorites page can offer GitHub sign-in to sync saved component names, and component pages can show an aggregate view count. Both are off by default and both need a D1 database bound as `DB`:

```bash
npx wrangler d1 create kinora
# Put the returned database_id into a d1_databases entry with binding "DB" in wrangler.jsonc.
npx wrangler d1 execute kinora --file=worker/schema.sql --remote
```

Create a GitHub OAuth app whose callback is `https://kinora.dev/api/auth/github/callback`, then set `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` as Worker secrets and `SESSION_SECRET` to a random 32+ character string. `APP_ORIGIN` is already set to `https://kinora.dev` in `wrangler.jsonc`; change it for a fork. Build with `VITE_FAVORITES_SYNC=1` and/or `VITE_USAGE_COUNTERS=1`. The sync stores only a GitHub user id and component keys; counters store a component path and total, never an IP or account. Without the binding the endpoints return `503` and neither UI is built.

**Pro registry (optional).** Premium blocks are served from `/r/pro/<name>.json` to a licence key rather than as static
files. Put the sources in `pro-src/<item>/` (an `item.json` plus the files to ship), run `npm run pro:build`, and apply
the `pro_licenses` table from `worker/schema.sql`. `npm run license:issue -- --email ada@example.com --plan solo` prints
a key and the SQL that stores its hash; `license:revoke` retires one. Requests carry `Authorization: Bearer <key>` and
answer `503` without the `DB` binding. `pro-src/` is gitignored and the compiled items are bundled into the Worker,
never written to `public/` or `dist/` — keep the sources in a private repository.

**Newsletter (optional).** Set `VITE_NEWSLETTER_USERNAME` to a Buttondown handle at build time and the changelog renders its double opt-in form. Without it, the page offers the RSS feed and an email subscription link instead.

**Showcase submissions.** The Showcase page links to the GitHub issue form. After reviewing the issue and screenshot, a maintainer runs `npm run showcase:add -- --name "Ada" --url https://example.com --using Silk --image ./screenshot.png`; the script validates the component, converts the image to a 1200×750 WebP and appends the entry to `src/constants/Showcase.js`. `npm run showcase:check` validates every entry in CI.

**Caching.** `public/_headers` is generated by `npm run headers`: HTML and uncategorized assets use `no-cache`, `/assets/*` is cached for a day, `/assets/video/*` and Vite's hashed JS/CSS bundles are immutable for a year, and `/r/*` plus `/mcp/*` are cached for five minutes. `/mcp/*` also allows cross-origin reads for the Figma plugin. Re-recording a clip keeps its filename, so purge Cloudflare's cache for that URL after replacing one.

## Community

**Contributing.** Ideas and fixes are welcome. Browse the [open issues](https://github.com/kinora-ui/kinora/issues), suggest something with the [feature request template](https://github.com/kinora-ui/kinora/issues/new?template=2-feature-request.yml), and read the [contribution guide](https://github.com/kinora-ui/kinora/blob/main/CONTRIBUTING.md) before opening a pull request.

**Contributors.** Thanks to everyone who has helped build Kinora.

<br />
<br />

## Credit

Kinora occasionally draws inspiration from publicly available code examples. These are rewritten as full-fledged, customizable components for JS, TS, CSS and Tailwind. If you recognize your work, [open an issue](https://github.com/kinora-ui/kinora/issues) to request credit.

## License

[MIT + Commons Clause](https://github.com/kinora-ui/kinora/blob/main/LICENSE.md), free for personal and commercial use. Created and maintained by [Kinora](https://github.com/kinora-ui).
