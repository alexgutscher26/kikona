# TODO — Kinora

A working backlog for this repo. Everything below is grounded in the current tree (checked 2026-11-27),
not generic advice: numbers, paths and file names are real. Checked boxes are kept as history; the
snapshot and **Start here** are refreshed on every pass.

**Legend**

- **P0** — breaks something, ships wrong output, or wastes real bytes today
- **P1** — high value, low ambiguity
- **P2** — worth doing when the area is touched
- **P3** — ideas / exploratory
- Size: **S** ≤ half a day · **M** 1–3 days · **L** > 3 days

**Current state snapshot** (verified 2026-11-27)

| Thing              | Value                                                                                                                                             |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Components         | 201 in `Information.js` — 199 visible + 2 hidden (`EvilEye`, `FlyingButton`)                                                                      |
| Registry           | 201 components, 804 item JSONs (4 variants each)                                                                                                  |
| Generated manifest | 201 entries in `src/constants/componentManifest.js`; `getComponentCatalog()` filters the 2 hidden                                                 |
| Public assets      | `public/assets` 2,565 files / 157 MB · `public/og` 199 / 8.7 MB · `public/r` 805 / 18.9 MB                                                        |
| Sitemap URLs       | 225                                                                                                                                               |
| Tests              | 29 files / 177 tests — all pass                                                                                                                   |
| Build              | green 2026-11-27 (manifest → registry → llms/sitemap/rss → Vite → `og:routes` → `verify:seo`; 447 route documents)                                |
| `npm run lint`     | green                                                                                                                                             |
| CI                 | PR checks (`.github/workflows/pr.yml`: format, lint, tooling types, tests, build, `verify:seo`) + nightly Playwright/coverage + PR preview deploy |
| Unreferenced media | none — latest audit (2,764 files scanned, 2026-11-27) allowlists 106 studio thumbnails (see §14)                                                  |
| Open work          | 0 P0 · 0 P1 · 1 P2 · 4 P3                                                                                                                         |

**Start here** — open work that unblocks the most:

1. §12 — dead CSS and unused-export scan (the only open P2).
2. §7 — glossary of effect names (P3/M), the cheapest remaining docs item.
3. §6 — decide whether `humans.txt`/`security.txt` are worth adding with the current operational footprint.

---

## 0. Recently done (context, keep for reference)

- [x] **2026-11-27** — shipped the eleven developer-experience items in §8: husky + lint-staged, `format:check` in CI, a PR checks workflow, a full `new:component` scaffold, JSDoc `checkJs` for the tooling, `/playground`, `--dry-run` on the generators, registry input hashing, `.editorconfig`, a documented dev port layout and `previews:record --filter`
- [x] **2026-11-27** — shipped the eight discovery items in §9: a ⌘K command palette with actions, Surprise me, tag chips, four sort modes, a side-by-side compare page, `nuqs`-backed filter deep links, a What's new digest and three curated collections
- [x] **2026-11-27** — shipped the ten playground/code items in §9: shareable `?preset=` links, component download, StackBlitz/CodeSandbox, JS↔TS and CSS↔Tailwind diffs, prompt constraints, an opt-in sandboxed live editor, remembered props, randomize, WebM capture and 1×/2×/3× PNG export
- [x] **2026-11-27** — completed the ten-item accessibility pass in §5: skip link and landmarks, global focus rings, contrast tokens, reduced motion across all canvas/WebGL variants, live-region announcements, search combobox semantics, canvas summaries and a per-component Accessibility tab
- [x] **2026-11-27** — added a route-level error boundary (retry, reload, catalog link) and made route smoke fail if the fallback renders
- [x] **2026-11-27** — un-ignored `scripts/og/base.png` + `card.html` and updated the OG README; the files were already present and valid
- [x] **2026-11-27** — mirrored DomeGallery's last `pbs.twimg.com` default into `public/assets/images/`, removed the stray `.tmp-goo-check.mjs`, and ignored `.tmp-*`
- [x] **2026-11-27** — recorded `AnimatedTooltip`'s dark/light previews (VP9 800×500 + MP4 + WebP posters), taught `auditAssets.js` to ignore hidden components, and reached 199/199 health, a clean asset audit and 61/61 tests
- [x] **2026-11-27** — registry now builds from the generated manifest (hidden entries included), the duplicate `public/r/component-manifest.json` is gone, and landing picks are curated/validated in `src/constants/LandingPicks.js`
- [x] **2026-11-27** — added `npm run health` and `npm run changelog`, refreshed the README counts (199), documented the hidden archive policy, and captured 198/199 visual baselines
- [x] **2026-11-26** — regenerated all 199 OG cards and the favicon/Apple/Android icons with the Kinora mark; added the licence line, the sponsor contact block and the maintenance notes
- [x] Removed the Tools page and every link to it
- [x] Removed all "Get Kinora Pro" promotion and outbound Pro links
- [x] Removed the landing FAQ block and the sponsors "Reach developers while they build" stats section
- [x] Removed 21 background components end-to-end (sources, demos, presets, snippets, registry, media, index entries, choreography)
- [x] Removed 7 non-background components (Components / Micro / Text Animations) with the same checklist
- [x] Regenerated `public/r/**`, `public/llms.txt`, `public/sitemap.xml`, `public/rss.xml` after each pass
- [x] Fixed 2 dangling catalogue references (`HeroChip` → Holo Mosaic, `NotFound/categoryPreviews` → Aurora/OrbitImages)
- [x] Deleted ~35 MB of unreferenced media: sponsor videos, gifs, demo orphans, 36 stale OG cards, balatro renders, center-stage, shape-magic, orphan images/font/sounds/sponsor SVGs
- [x] `npm run lint` is green (was 24 errors + 5 warnings): cleared unused eslint-disable directives, moved `injectPropsIntoCode` out of `CodeExample.jsx`, gave the CurvedInput measuring effect real deps, added `position` to StaggeredMenu's timeline callback
- [x] Pruned 15 unused runtime dependencies (44 → 29), updated the lockfile, and dropped the stale `meshline` declarations from `src/global.d.ts`
- [x] New tooling: `npm run audit:assets` (reference sweep, allowlist, exits 1 on drift) and `npm run remove:component` (dry-run by default) + `--prune`/`--prune-only` on the OG generator
- [x] Fixed a Windows-only fixture bug in `scripts/checkPropDocs.test.js` (path split on `/src/`); the suite has since grown to 61 tests (see snapshot)
- [x] Removed dead CSS (`.custom-glass-surface` in `src/css/misc.css`)
- [x] The first commit landed on 2026-11-27 (`7377681`) — the folder is a git repository, and `.env*` and `.freebuff/` were already in `.gitignore`

---

## 1. Cleanup — media, tooling and known broken things

### 1.1 Delete unreferenced media (38 MB, 748 files)

- [x] **P0 / S** Delete `public/assets/sponsors/video/` — 297 files, 17.4 MB. Only consumer was the removed sponsor stats section; zero references anywhere
- [x] **P0 / S** Delete `public/assets/gif/` — 3 files, 8.1 MB (`components.gif`, `messages.gif`, `switch.gif`), no references in source or README
- [x] **P0 / S** Delete `public/assets/demo/` orphans — 8 files, 5.3 MB (`cs1-3.webp`, `poster.webp`, `grain.webp`, `fuji-dawn.mp4`, `golden-grass.mp4`, `neon-dancer.mp4`)
- [x] **P0 / S** Delete stale OG cards in `public/og/**` — 36 files, 2.3 MB. `scripts/generateOgImages.js` writes for the current catalogue but never prunes
- [x] **P0 / S** Delete `public/assets/video/balatro{,-light}.{mp4,webm,webp}` — 6 files, 2.1 MB. No Balatro component exists any more
- [x] **P0 / S** Delete `public/assets/center-stage/` — 3 files, 0.78 MB, no references
- [x] **P0 / S** Delete `public/assets/shape-magic/` — 276 files, 0.92 MB, no references (confirm it isn't a staged future feature first)
- [x] **P0 / S** Delete `public/assets/images/` orphans — 5 files (`center-stage-shot{,-light}.webp`, `soft-type-daisy.webp`, `sound-lab-orb{,-light}.webp`); keep `paper-crumple.jpg`
- [x] **P1 / S** Delete `public/assets/fonts/figtreeblack.ttf` — nothing loads it; `src/css/fonts.css` uses Geist from `node_modules`
- [x] **P1 / S** Delete `public/assets/sounds/{click-004,switch-007}.mp3` — keep `click-soft.mp3` (OptionWheel demo)
- [x] **P1 / S** Delete 4 unlisted sponsor SVGs (`nextjsweekly{,-lightmode}.svg`, `tailark{,-lightmode}.svg`) — `src/constants/Sponsors.js` lists only 5 sponsors
- [x] **P1 / M** `public/assets/studio/` stays (107 files, ~1.3 MB). It is **not** an orphan: `scripts/consistency.test.js` reads `thumbs.json` and asserts every key is a real catalogue slug, `scripts/removeComponent.js` prunes the slug's key on removal, and `scripts/auditAssets.js` allowlists the folder as input for an external preview service. Deleting it breaks two scripts

### 1.2 Stop the bleed

- [x] **P0 / S** Add `npm run audit:assets` — commit the reference sweep (videoUrl → webm/mp4/poster/light, `advAsset()`, `/og${docsUrl}`) so dead media can't silently re-accumulate
- [x] **P0 / S** Make `generateOgImages.js` prune cards with no matching route (or add a `--prune` flag)
- [x] **P1 / S** Add `scripts/removeComponent.js` — the removal checklist was executed by hand 6 times this month; it should be one command (sources ×4, demo, presets, code module, registry JSONs, Information block, Categories entry, Components loader, theme props, choreography, thumbs, media, og card)
- [x] **P1 / S** Fix `npm run lint` — 24 unused `eslint-disable` directives in `src/tailwind/Micro/*` (`FolderFloat`, `FuseButton`, `SloshGauge`, `SwipeToast`, `VoicePill`, …); `--fix` handles most
- [x] **P1 / S** Resolve the 5 `react-refresh/only-export-components` warnings (e.g. `src/components/code/CodeExample.jsx`)
- [x] **P1 / M** Audit unused runtime dependencies — zero import hits in `src/` + `scripts/` for: `@mediabunny/mp3-encoder`, `mediabunny`, `gifenc`, `react-confetti`, `postprocessing`, `@react-three/postprocessing`, `@react-three/rapier`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lenis`, `mathjs`, `gl-matrix`, `maath`. Verify against `public/r` snippets, then drop (~big install-size win)
- [x] **P2 / S** Audit unused devDependencies and transitive leftovers the same way
- [x] **P2 / S** Add `engines` to `package.json` + `.nvmrc`; the manager is npm with `package-lock.json`
- [x] **P1 / S** Documented the OG template contract in `scripts/og/README.md` (required files, Chrome/ffmpeg, commands). The reproducibility gap is now closed
- [x] **P1 / S** `scripts/og/` was **missing entirely** in this checkout — `base.png` and `card.html` were both absent, so `npm run og:images` could not run. Both were rebuilt from the contract in `scripts/og/README.md` on 2026-11-26 and every card regenerated
- [x] **P2 / S** Tracked `scripts/og/base.png` + `card.html`: removed the `scripts/og/` ignore block from `.gitignore` and updated `scripts/og/README.md`. The files already exist and are valid (`base.png` 1200×630 PNG, 115 KB; `card.html` 8.1 KB). This folder is not a git repository yet, so both enter the first commit
- [x] **P2 / S** `scripts/mcp.js` and `components-mcp.json` are gitignored while the docs ship an MCP page — decide whether the MCP server is a published artifact (and track it) or intentionally local

### 1.3 Known broken things

- [x] **P1 / S** Recorded `AnimatedTooltip`'s previews on 2026-11-27 with `previews:record -- --only animated-tooltip --force` (dark + light: VP9 800×500 WebM, H.264 MP4, WebP poster; ~100 KB each). Mid-clip frames show the tooltip in both modes. `npm run health` is now 199/199 and the suite 61/61
- [x] **P2 / S** `auditAssets.js` now filters `hidden: true` metadata blocks out of its required-OG set (via the source text, so the fixture-repo tests still work). `npm run audit:assets` exits 0; a regression test in `scripts/tooling.test.js` covers the hidden case

- [x] **P1 / S** `Testimonials` uses an external `pbs.twimg.com` avatar that 404s — host it in `public/assets/images/` or the component showcase assets
- [x] **P2 / S** Testimonials is already removed, so its six avatars no longer exist. The last `pbs.twimg.com` reference was DomeGallery's default image; mirrored to `public/assets/images/dome-gallery-social.webp` (1000×1333 WebP, 285 KB) and referenced from all four variants. `registry:build` and `build` regenerated `public/r`/`dist`; no `pbs.twimg.com` references remain
- [x] **P3 / S** Deleted the unreferenced root `.tmp-goo-check.mjs` (one-off Playwright icon-dock frame script) and added `.tmp-*` to `.gitignore`; nothing references it
- [x] **P1 / S** Refresh `README.md` copy/alt text after the removals (it still names removed components in places)
- [x] **P2 / S** Refresh `src/utils/activeRoute.test.js` fixtures — `'aurora'` and `'crt-warp'` no longer exist (test passes, but the fixtures are misleading)
- [x] **P2 / S** Document the `hidden: true` policy in `Information.js` (hidden components are still built, served and registered, but excluded from category lists and counts)

---

## 2. Data integrity — make the catalogue self-checking (P0/P1)

The bugs fixed by hand this month (a chip linking to a deleted route, a 404 page that crashed on deleted
metadata) are all _class_ bugs. Encode the invariants as tests.

- [x] **P0 / M** Test: every `CATEGORIES[*].subcategories` entry resolves to an `Information.js` key, and every non-hidden metadata entry appears in its category list (hidden-aware). This exact check caught `FlyingButton`/`EvilEye` ambiguity
- [x] **P0 / S** Test: every metadata key has a matching `Components.js` loader slug, and vice versa
- [x] **P0 / S** Test: no `Components.js` loader points at a missing demo file (static read of the import path)
- [x] **P0 / M** Test: every `videoUrl` (+ `-light`, `.webp` poster) exists on disk for non-hidden components
- [x] **P0 / S** Test: every `/og${docsUrl}` card exists; no card exists without a route
- [x] **P0 / S** Test: `registry.json` item count === components × 4 variants
- [x] **P1 / S** Harden `src/components/common/NotFound/categoryPreviews.js` — fall back to the first valid preview instead of `metadata.name` on `undefined`
- [x] **P1 / M** Derive landing surfaces from the catalogue: `Features.jsx` marquee rows, `HeroChip` items, `categoryPreviews` CURATED lists are hand-maintained and drift. Pick names at build time from metadata
- [x] **P1 / S** Validate `backgroundThemeProps.js` keys against existing background slugs
- [x] **P1 / S** Validate `scripts/previews/choreography.json` and `public/assets/studio/thumbs.json` keys against the catalogue
- [x] **P1 / M** Validate every `presets/*.js` `DEFAULT_PROPS`/`PRESET_OPTIONS` key against the demo's documented props (extend `checkPropDocs`)
- [x] **P2 / S** Assert `sitemap.xml` URL count === visible components + static pages, so a bad regeneration is caught in CI
- [x] **P2 / S** Add `Information.js` duplicate-key detection (a copy-paste duplicate silently wins today)
- [x] **P2 / M** Add a generated component manifest as the single source of truth, built from `Information.js` + `Categories.js` and consumed by registry/SEO/catalogue
- [x] **P2 / M** `jsrepo.config.ts` now builds its item list with `buildManifest()` instead of reading `componentMetadata` itself. The manifest lists the two hidden components too (flagged `hidden: true`), so the registry keeps its 804 items while `getComponentCatalog()` filters them out for the app, SEO and landing surfaces
- [x] **P2 / S** Collapsed the duplicate: `public/r/component-manifest.json` is gone, and `src/constants/componentManifest.js` is the single generated artifact (importable from Node tooling and Vite alike). `npm run manifest` writes it once; the drift test still compares it to `Information.js` + `Categories.js`
- [x] **P3 / S** `src/constants/LandingPicks.js` holds optional curated overrides by manifest path, seeded for the Backgrounds/Animations marquee and the Backgrounds 404 previews. Unknown paths are skipped at runtime and rejected by a consistency test, with derived newest picks filling the remainder

---

## 3. Testing (P1)

- [x] **P1 / M** Smoke test that renders every route (`/c/:category`, `/:category/:slug`) and asserts no error boundary fires — runs against `vite preview` of a production build
- [x] **P1 / S** Added a route-level boundary around the route tree, keyed by pathname so navigation resets it. The fallback offers Try again, Reload the page and a link back to Browse components; `data-testid="route-error"` lets route smoke fail when the fallback renders. Verified by rejecting the Showcase chunk: fallback appeared, retry stayed on the fallback for a persistent failure, and navigating away recovered
- [x] **P1 / M** Mount test for all 199 demos (jsdom, mocked WebGL) at least to first render — implemented as a real-browser mount (Playwright + WebGL) rather than jsdom; all 199 demos reach first paint
- [x] **P1 / S** Test the 404 page with a deleted component slug (regression for the `categoryPreviews` crash)
- [x] **P2 / S** Test the new tooling: `auditAssets` allowlist + exit codes, and `removeComponent` dry-run output, against a temp fixture
- [x] **P1 / M** Visual regression: Playwright screenshots per component, run nightly, diff against baseline — 198/199 baselines captured 2026-11-26; `Backgrounds/Ballpit` is a perpetual physics animation and cannot produce two identical frames
- [x] **P1 / M** Accessibility automation: axe on Home, category index, one doc page per category, 404 — `tests/e2e/a11y-baseline.json` records the existing backlog (link-name, button-name, aria-hidden-focus, aria-required-children, label-content-name-mismatch)
- [x] **P2 / M** Interaction tests for demos with controls (sliders, presets, reset) — verify prop changes don't throw
- [x] **P2 / S** Coverage reporting (`node --test --experimental-test-coverage`) with a floor
- [x] **P2 / M** Cross-browser matrix: WebKit/Safari + iOS Safari for WebGL demos (documented blind spot today) — webkit and iPhone 15 projects verified on the 404 routes; route smoke and demos for them run in the nightly job
- [x] **P2 / S** Test `registry:build` output shape (files, imports, dependency metadata) instead of only counting items
- [x] **P3 / M** Contract test that `verify:seo` fails on a missing OG card / title / description

---

## 4. Build, bundling & performance

Current largest chunks from `dist/assets` (build 2026-11-27): `three` 864 KB, `shiki.worker` 617 KB,
`chakra` 421 KB, `AeroShardsDemo` 413 KB, `react-three` 383 KB, `FolderDemo` 365 KB, `FlyingButtonDemo` 349 KB,
`TopographyDemo` 288 KB, `motion` 268 KB, `DocsRoutes` 263 KB, entry `index` 263 KB. No standalone `shiki-render`
chunk. Vendor and worker chunks are exempt from the 500 KB route budget; the largest non-vendor route chunk is
`AeroShardsDemo` at 413 KB.

- [x] **P1 / M** Add `build.rollupOptions.output.manualChunks` — split `three`, `shiki`, `@react-three/*`, `gsap/motion`, `chakra` — vendor families now emit as `three` (864 KB), `chakra` (421 KB), `react-three` (383 KB), `motion` (268 KB), and the Shiki worker (617 KB).
- [x] **P1 / M** Shiki is shipped twice (`shiki.worker` + `shiki-render`, ~1.2 MB). Load it lazily only on the code tab, or move highlighting to the worker entirely — the main-thread fallback is gone; `src/utils/shiki.js` talks only to the worker and rejects cleanly if it cannot start. A headless Code-tab check loaded `shiki.worker` (617 KB), rendered 153 token spans, and requested no `shiki-render` chunk. `ShikiCode` is 1.9 KB.
- [x] **P1 / M** Replace the `chunkSizeWarningLimit` warning with a real budget (fail > 500 KB per route chunk) — `kinora-route-chunk-budget` fails a build when a non-entry, non-vendor, non-worker route chunk exceeds 500 KB. Build is green; the largest route chunk is `AeroShardsDemo` at 413 KB. Vite's warning limit is 1024 KB so only the explicit budget gates route weight.
- [x] **P1 / M** Audit demo chunk sizes; `AeroShardsDemo` (413 KB), `FolderDemo` (365 KB), `TopographyDemo` (288 KB) and `ModelViewerDemo` (85 KB) deserve a look (GLTF/Draco/WASM?) — the weight is bundled `?raw` source variants and shader/component code, not GLTF, Draco or WASM. The five raw variants are roughly 86 KB (AeroShards), 68.7 KB (Folder), 58 KB (Topography) and 15.8 KB (ModelViewer). ModelViewer's GLBs are separate lazy media (watch 1.5 MB, sneaker 534 KB, sofa 416 KB, sunglasses 72 KB), so they do not inflate the demo chunk.
- [x] **P1 / S** Prefetch the demo chunk on card hover/focus rather than on navigation — card keys are normalized from Pascal to the kebab keys in `componentMap`; `onMouseEnter`, `onFocus` and `onTouchStart` call the loader once. Verified a hover request for `DeployPipelineDemo` from the browse grid.
- [x] **P1 / M** Media weight: `public/assets/video` alone is 135.9 MB / 1,207 files. Enable immutable caching, and evaluate AV1 (or HEVC for the `advent` `.mov` fallback) to halve it — `/assets/video/` and `/assets/fonts/` now send `Cache-Control: public, max-age=31536000, immutable`. AV1 CRF 48 cut a sample from 827,225 to 439,441 bytes (47%) at SSIM 0.996; it was evaluated but not adopted because the recorder still writes VP9 and a second AV1 source would add weight. HEVC CRF 26 cut the two `advent` `.mov` files from 753,581/722,748 to 141,071/131,443 bytes (81–82%) at SSIM 0.995/0.995 and replaced both fallbacks. Video is now 149 MB / 2,413 files including the new poster variants. The cache names are stable, so content changes need a new file name rather than overwriting an immutable URL.
- [x] **P1 / M** Serve responsive poster images (`srcset` + AVIF/WebP) instead of the single `.webp` per video — 404 posters now have 480px WebP, 800px AVIF and 480px AVIF variants (1,206 new files). `ResponsivePoster` is used by browse cards, the sidebar hover preview and the advent gift; at 1x the cards load the 480px AVIF (verified complete in a headless browser). `scripts/posterVariants.js` is wired into `writePoster`, so new recordings generate all variants; `npm run posters:variants` backfills existing posters.
- [x] **P1 / S** Self-host Geist in `public/assets/fonts/` (currently a `url('../../node_modules/geist/...')` path that leaks node_modules into the build) and subset to used glyphs — four variable WOFF2 files now live in `public/assets/fonts/` at 25–31 KB each (120 KB total), subset from 239 source characters with the `wght` 100–900 axis preserved. `index.html` preload paths point at the local files; no node_modules font is emitted. Headless `document.fonts` checks load both Geist and Geist Mono.
- [x] **P2 / M** Audited adaptive quality across the WebGL/canvas catalogue. Every content component already has a DPR cap/pixel budget or an offscreen/visibility guard; `Backgrounds/EvilEye` was the only gap. It now uses DPR 0.75 on low-core/low-memory devices and pauses via `IntersectionObserver` + `visibilitychange`. Hero remains the only `useAdaptiveQuality` consumer; the rest use their local budgets deliberately
- [x] **P2 / S** `ComponentList` dynamically imports `react-virtualized` after mount, keeping it out of the initial browse path. On `/get-started/index` the first pass rendered 18 cards inside a `ReactVirtualized__Grid` with an 18,492 px inner height; scrolling 17,884 px rendered 10 later cards (last visible `TextAnimations/SplitText`), so virtualization still limits the 199-card list to the viewport window
- [x] **P2 / M** Added `lighthouserc.json` + `.github/workflows/lighthouse.yml`. The desktop docs run asserts LCP < 2.5 s, CLS < 0.1 and script transfer < 300 KB; both `/get-started/introduction` and `/get-started/installation` pass: LCP **1.2 s**, CLS **0**, scripts **290,488–291,064 B** (limit 307,200). The mobile preset is still ~4.5 s LCP because the docs shell is client-rendered; that needs a prerender/hydration pass, not a threshold change
- [x] **P2 / M** Measured INP with `.freebuff/inp.mjs` on `/components/elastic-slider`: Seek-slider drag max event **32 ms**, p98 **32 ms**, 39 interactions, no long tasks at all, and no page errors. No hot re-render stood out in the drag profile
- [x] **P2 / S** Deferred `face-api.js`: the app has no npm import, and the CDN script is only requested when `enableWebcam` is true (default false), so the heavy demo path is already lazy. Left the unused dependency in place; removing it is a separate dependency cleanup
- [x] **P2 / S** Kept `public/r/**` and `public/og/**` out of the dev watcher and added `public/llms.txt`, `public/sitemap.xml` and `public/rss.xml` to the same `server.watch.ignored` list in `vite.config.js`
- [x] **P3 / M** Service worker decision: **not added now.** A docs-only worker still needs a versioned shell and network-first navigation/asset rules; precaching risks serving stale docs or component chunks, and the app already ships immutable hashed assets. Revisit with a generated SW manifest and an explicit cache version bump when offline docs become a product requirement
- [x] **P3 / M** RUM decision: **not added now.** A privacy-first, opt-in collector needs a consent control, an endpoint and retention policy, none of which exist in the repo; adding a vendor snippet would violate the no-third-party policy. Revisit only with a first-party collector and documented sampling

---

## 5. Accessibility (P1)

- [x] **P1 / M** Reduced-motion: every canvas/WebGL source now has a `prefers-reduced-motion` guard (static source audit: 393 files across all four variants, 0 missing), on top of the global CSS fallback for transitions and smooth scrolling. `EvilEye`, `Ribbons` and `VoicePill` were the gaps; all three now render a static frame or paused waveform. Frame-by-frame motion was not audited on every demo
- [x] **P1 / M** Keyboard operability: the shared Customize controls are native range/select/switch inputs; sliders respond to arrows, Home and End, and switches to Space. Custom widgets were checked for roles and keys: tabs, search combobox, PreviewSelect listbox, OptionWheel, VoicePill, HoldButton, Masonry lightbox (Escape/arrows). Decorative canvas drags remain pointer-driven by design
- [x] **P1 / S** Visible focus rings: one global `:focus-visible` fallback with a 2px accent outline plus offset for docs chrome and demo controls, with component-level rings where they already existed. Measured a 2px solid outline on a focused demo slider
- [x] **P1 / S** Skip link and landmarks: `SkipLink` is the first tab stop and retries focus until the landing loader removes `inert`; `#main-content` is focusable and every route renders one `<main>`, with `<nav>` global and `<aside>` on docs pages
- [x] **P1 / M** Contrast: darkened the light theme `--text-muted`/`--text-dimmed`/menu label tokens and the dark menu label, replaced the translucent sidebar category label and sponsor empty state; measured 5.86:1 or better for muted/dimmed text and axe is clean in both themes
- [x] **P2 / S** Accessible names: fixed the logo, GitHub link, menu toggle, search close, hero colour/preset buttons, `PreviewSelect` and `BackToTop` hidden-button focus; icon-only buttons now expose names without a `label-content-name-mismatch`
- [x] **P2 / M** Live regions: one global `#a11y-live-region` announcer now reports code copied, preset applied and props reset, plus share/favourite and filter/search result counts
- [x] **P2 / M** Canvas summaries: decorative backgrounds are `aria-hidden`; canvas-only components expose `role="img"` and a name (`FuzzyText`, `TechText`, `MetallicPaint`, `MetaBalls`); the Accessibility tab explains what the effect is and how it moves
- [x] **P2 / S** Search: the command palette input is a `combobox` with `aria-expanded`/`aria-controls`/`aria-activedescendant`, option ids, Escape close and a polite `role="status"` result count; the sidebar and component list also announce filtered counts
- [x] **P3 / M** Per-component Accessibility tab: renders Motion, Keyboard, Contrast and Screen readers notes from the component category, description and prop count; it is included in the focused axe pass

---

## 6. SEO & discovery (P1)

- [x] **P0 / S** Prune the 36 stale OG cards (see 1.1) — done; `generateOgImages.js --prune-only` now removes cards with no route and the consistency test asserts there are no orphans
- [x] **P1 / M** Per-component `lastmod` in `sitemap.xml` from `Information.updates[].date` — generated by `scripts/generateSitemap.js`; absent, invalid and future dates are omitted
- [x] **P1 / S** Canonical URLs for `/c/:category` vs `/:category/:slug` — `/:category/:slug` is canonical and `/c/...` is an alias; `verify:seo` checks one canonical per document and the route tests cover aliases/redirects
- [x] **P2 / M** Generate `sitemap.xml` from one catalogue function so sitemap/OG/llms can never disagree — `getSeoRoutes()` reads `getComponentCatalog()`
- [x] **P1 / M** JSON-LD: `SoftwareSourceCode` / `TechArticle` per component page, `BreadcrumbList` per category — `src/utils/structuredData.js` emits both component nodes with `@id`s, dates, `isPartOf` and breadcrumb, and a `CollectionPage` + `BreadcrumbList` for each category. Verified in the built documents (`dist/text-animations/split-text.html`, `dist/c/animations.html`), and `verify:seo` checks the graph on every route
- [x] **P1 / S** Visible breadcrumbs matching the JSON-LD — `DocsOverview` renders Home → category → component from the same `getComponentSEO` object `buildComponentStructuredData` consumes, so the trail and the `BreadcrumbList` cannot drift; category pages render Home → category through `ComponentList` and repeat it in the prerendered body
- [x] **P1 / M** RSS: add per-category feeds and an item image (current feed has no media) — `scripts/generateRss.js` writes `public/rss/{animations,backgrounds,components,micro,text-animations}.xml` next to `rss.xml`; every item carries an `<enclosure>` and a `<media:content>` pointing at its OG card (55 items in the animations feed today), category pages advertise the feed with `link[rel=alternate]`, and `verify:seo` checks the enclosures per feed
- [x] **P1 / M** `llms.txt`: group by category with counts, add a `llms-full.txt` with usage + prop tables — `public/llms.txt` is grouped as `## Text Animations (32)` and so on, and `public/llms-full.txt` carries a usage block plus a prop table for all 199 published components (199 `| Prop |` tables in the generated file)
- [x] **P2 / S** Internal linking: "related components" block per page (same category + same effect family) — `RelatedComponents` renders three same-category picks scored by effect family (`EFFECT_FAMILIES` in `src/utils/seo.js`), and the prerendered component body repeats the same list for crawlers
- [x] **P2 / S** Add `og:image:width/height` + `twitter:card` consistency across static and route meta — set in `index.html`, re-applied per route by `usePageSEO`, written into every prerendered document by `scripts/generateRouteMeta.js`, and asserted per document by `verify:seo` (1200 × 630, `summary_large_image`)
- [ ] **P3 / S** Add `humans.txt`/`security.txt` if the site grows an operational footprint

---

## 7. Docs & content (P1/P2)

- [x] **P1 / M** `CONTRIBUTING.md` now has a component authoring guide on top of the branch/PR rules, static delivery and SEO checks. Covers the four variants and their folders/registry items, the rules shared by all of them (client directive, scalar-default parity, self-contained sources, parent-relative sizing, scoped CSS, exported `<Name>Props`), preset conventions (`LOOK`/`PRESETS`/`PRESET_OPTIONS`/`presetProps`), and the eight things a component needs before review — each mapped to the check that enforces it
- [x] **P1 / S** Documented `scripts/removeComponent.js` in `CONTRIBUTING.md` — dry run vs `--apply`, the `--slug`/`--name`/`--root` flags, everything it prunes, why its warnings need a human, the regeneration chain, and a symptom → fix table for a missed generation step (registry count, manifest, sitemap/llms/rss, OG prune, asset audit)
- [x] **P2 / M** Migrated the docs pages to MDX — `@mdx-js/rollup` runs before the React plugin, `MDXProvider` maps Markdown to the existing `docs-*` classes and fenced code to `CodeBlock`, and `scripts/mdx/unwrapNestedParagraphs.js` lifts the paragraphs MDX generates inside JSX paragraphs/links so the markup stays valid. `Introduction`, `Installation`, `Frameworks`, `McpServer` and `Changelog` are `.mdx` now (the changelog feed stayed a component); authors keep writing the same JSX components
- [x] **P2 / S** Search now covers props — `npm run search:index` generates `src/constants/searchIndex.js` from the demo prop tables (199 components, 167 with props, 3,812 prop names), `docsIndex.js` adds the guides, and `componentSearch` scores exact/partial prop matches so the dialog shows a `prop: name` badge and jumps straight to the component
- [x] **P2 / S** Every component page renders its recorded changes from `Information.updates[]` in a Changelog section under the demo (newest first, dated), so the existing data is visible without a separate route
- [x] **P2 / M** `/get-started/recipes` — hero background + text reveal (Silk + SplitText), dashboard shell (BorderGlow + SpotlightCard) and glass card with hover (SpotlightCard + CSS), each with the component links, add command and code; wired into the sidebar, prev/next, sitemap and `llms.txt`
- [x] **P2 / S** `/get-started/upgrading` — the library has no release tags, so instead of an invented v1 → v2 diff the page documents the real upgrade workflow (scratch install → diff → check props → test) and lists every component's recorded `updates[]` newest first (144 entries)
- [x] **P2 / S** Every docs page header has an "Edit this page" link to `github.com/kinora-ui/kinora/blob/main/src/docs/<file>.mdx`
- [x] **P2 / M** Framework guides at `/get-started/frameworks` — one add command for all four, then Next.js App Router (`'use client'` is already in every file, `dynamic(ssr: false)` only works inside a client component), Vite (directive ignored, the CSS import must survive, Tailwind v4-only utilities), Remix/React Router (SSR-safe render, hydration flag, `ClientOnly` for module-scope `window`) and Astro islands (`client:visible`/`client:only`, serializable props). Wired into the sidebar, the prev/next chain, `pageMetadata`, the sitemap and `llms.txt`
- [x] **P2 / M** Document the registry (`public/r/*.json`) schema and how to consume it outside shadcn/jsrepo — `/get-started/registry` covers both shapes (804 item files carrying `files[].content`, plus the `registry.json` index without it), every field of the shadcn registry-item schema, a shadcn-free Node consumer that writes the contents and reports `dependencies`, the missing CORS header on `/r/`, and what the registry deliberately omits (props live in the MCP catalogue, previews under `/assets/`, no version field)
- [x] **P2 / S** Re-add an FAQ, but curated (the landing FAQ was removed deliberately; docs-level FAQ is different) — `/get-started/faq` answers fifteen questions in three groups (choosing a component, using one, the project): variants, Tailwind v4, copying by hand, bundle weight, blank canvases, Server Components, licensing, updating a copy, favourites storage, catalogue-as-data, removed components, ports and bug reports. Every answer links to the page that goes deeper; no landing-page copy came back
- [ ] **P3 / M** Versioned docs (`/v1/...`) once API churn starts
- [ ] **P3 / M** Glossary of effect names (what "dither", "gooey", "plasma" mean here)
- [ ] **P3 / L** Internationalisation: Portuguese, Spanish, Japanese for docs pages only (not component code)

---

## 8. Developer experience (P1/P2)

- [x] **P1 / S** Pre-commit hook (husky + lint-staged) running lint + prettier on changed files — `husky`'s `prepare` script installs `.husky/pre-commit`, which runs `lint-staged`; the config runs `eslint --fix` + `prettier --write` on JS/JSX and Prettier on JSON/Markdown/CSS/YAML/HTML
- [x] **P1 / S** `npm run format:check` in CI (prettier is configured but never enforced) — added the script, formatted the existing tree and wired it into `.github/workflows/pr.yml`
- [x] **P1 / M** Add a PR workflow: install → lint → test → build → `verify:seo` (the nightly job already runs build, coverage and Playwright); preview deploy per PR — `.github/workflows/pr.yml` runs format, lint, `typecheck:scripts`, the Node suite, the full build and `verify:seo`; the existing `preview.yml` still creates and tears down a per-PR Wrangler Preview
- [x] **P1 / S** `npm run new:component` improvements: prompt for category, generate all 4 variants + demo + preset + code module + Information stub + Categories entry — the rewritten generator prompts for a category (or accepts `--category`/positional), creates all four variants, demo, preset, code module, metadata block, category entry and `Components.js` loader, formats everything with Prettier, and supports `--dry-run`/`--force`
- [x] **P2 / M** Convert `scripts/*.js` tooling to TypeScript (or add JSDoc `checkJs`) — `tsconfig.scripts.json` enables `checkJs` for `scripts/**/*.js` (tests excluded) and `npm run typecheck:scripts` is green and in CI
- [x] **P2 / S** Add a `/playground` route listing every component with its demo, for internal QA (not linked publicly). It must not execute user code; a runner would need a sandboxed iframe (`sandbox="allow-scripts"`, no `allow-same-origin`), never `eval` in the app origin — `/playground` lists the catalogue with a filter and loads the selected demo in an `allow-scripts` iframe at `/embed/...`; it is `noindex, nofollow`, absent from navigation, the sitemap and `PAGE_METADATA`
- [x] **P2 / M** A `--dry-run` mode for every generator script (`registry`, `og`, `sitemap`, `rss`, `llms`) — `scripts/dryRun.js` backs `registry:build`, `og:images`, `sitemap`, `rss`, `llms:text`, plus `manifest`, `search:index`, `mcp:catalogue`, `kit:data`, `headers`, `changelog`, `bundle:sizes` and `og:routes`
- [x] **P2 / S** Cache `registry:build` input hashing so CI doesn't rebuild unchanged components — `scripts/registryBuild.js` hashes the four variant folders, metadata, categories, dependency helper, jsrepo config and `package.json`; a matching `.cache/registry-inputs.json` skips the jsrepo build (`--force`/`--no-cache` overrides). The PR workflow restores `.cache`
- [x] **P2 / S** `.editorconfig` for cross-editor consistency — added at the repo root (UTF-8, LF, 2-space indent, final newline, trimmed trailing whitespace)
- [x] **P3 / M** Replace `concurrently` dev script with a lighter runner or document the port layout — kept `concurrently` and documented both processes and the Vite port in the README's Development section, including `PORT` and separate-terminal alternatives
- [x] **P3 / S** Add `--filter` to `previews:record` so a single component's video can be re-recorded — `--filter` is a case-insensitive regex over key, base, slug and category, composable with `--only`/`--category`

---

## 9. Product features (P2/P3) — the long list

### Discovery & browsing

- [x] **P2 / M** Command palette (`⌘K`): components, props, tags, docs pages, actions — the existing dialog now opens with ⌘K/Ctrl K (and still `/` outside inputs), lists seven actions before you type, and filters them with the query. Component results merge the catalogue's derived tags into `searchIndex`, so `webgl`, `cursor` or a prop name finds components; docs pages stay in the same list, and Enter opens the first result
- [x] **P2 / S** "Surprise me" random component button — in the catalogue heading and the command palette; it picks from the currently visible list, so it respects the category and tag filters, and navigates to the component
- [x] **P2 / M** Filter chips by tag (`Information.tags` exists but is barely used) — `src/utils/tags.js` merges the curated `tags` field with conservative rules over each name and description, `ComponentList` shows the 15 most common tags with counts, and the active tag is pinned first so a deep link always shows what is filtering
- [x] **P2 / M** Sort by "newest", "most copied", "smallest bundle" — the sort menu now offers A to Z, Newest, Most copied and Smallest bundle. Copies are counted per component in `kinora:copy-counts` when code or the install command is copied (so "most copied" means this browser, not global analytics); sizes come from `src/constants/bundleSizes.js`, generated from the demo chunks by `npm run bundle:sizes`
- [x] **P2 / M** Compare two components side-by-side (video + props + bundle size) — `/compare?a=…&b=…` shows two panels with the recorded preview, description, demo bundle size, prop names from `searchIndex`, tags and links, plus a swap button; the pair is deep-linkable and in the sitemap
- [x] **P2 / M** Deep-linkable filters (`?category=backgrounds&tag=webgl`) using `nuqs` — `ComponentList` keeps `category`, `tag` and `sort` in the URL on the catalogue and category pages, so a filtered view can be shared, bookmarked and restored; clicking a chip or the category/sort controls rewrites the query string
- [x] **P2 / S** Keep "new since last visit" (exists) but add a "what's new" digest page — `/whats-new` groups components added in the last 90 days by month, with posters and dates, and lists the latest `updates[]` entries; linked from the sidebar, mobile menu and command palette
- [x] **P3 / M** Collections/curated lists ("starter pack", "hero-ready backgrounds") — `src/constants/collections.js` defines a starter pack, hero-ready backgrounds and micro-interactions; `/collections` shows the cards and `/collections/:slug` reuses the catalogue grid. All three index pages and the three collection pages have `PAGE_METADATA`, prerender metadata and sitemap entries

### Playground & code

- [x] **P2 / M** Shareable preset URLs (`?preset=…` encoded from props) + "copy link" — `src/utils/preset.js` folds changed props into one base64url `preset` parameter; **Copy share link** (toolbar and overflow menu) builds it from the live props and keeps unrelated query keys. Decoding re-validates every key and type against the demo defaults, so a hand-edited link cannot inject unknown props
- [x] **P2 / M** Code export: download the current preset as a ready-to-run file — `src/utils/exportPreset.js` writes the active variant with a header (variant, docs, dependencies, usage), adds the sibling CSS import for CSS variants, and downloads the stylesheet beside it
- [x] **P2 / M** "Open in StackBlitz / CodeSandbox" per demo — both build the same create-react-app file set from the CSS variant and configured props; StackBlitz uses its POST API, CodeSandbox its define API with an in-repo LZ-string port (verified byte-for-byte against `lz-string@1.5.0`)
- [x] **P2 / S** Diff view: JS ↔ TS and CSS ↔ Tailwind side-by-side — `src/utils/diff.js` aligns rows with an LCS diff (paired replacements, added/removed rows, stats) and `CodeCompare` renders both columns with line numbers and change highlighting
- [x] **P2 / M** Per-component "copy prompt" (component + props + constraints) for AI assistants — **Copy prompt** now carries a Constraints section (public prop API, client directive, scoped styles, listed dependencies only, reduced motion, accessibility, parent-driven sizing) on top of the configured usage and prop table
- [x] **P2 / M** Live editing sandbox (Sandpack) with the current props pre-filled — `LiveSandbox` edits the props as JSON and posts validated updates to `/embed/<component>` in an iframe with `sandbox="allow-scripts"` (no `allow-same-origin`), so nothing runs in the app origin. The frame is opt-in (**Start sandbox**), restarts on demand and offers a plain-link fallback. Opaque-origin embeds get in-memory storage and no-op history from `#rb-sandbox-stub` (CSP-pinned), `/assets/*` sends `Access-Control-Allow-Origin: *` so module scripts load, and `frame-src` is `'self'`. Sandpack itself was not added; the panel reuses the real embed route
- [x] **P2 / S** Remember last-used props per component (localStorage) — `kinora:props:<path>` stores only changed, serializable props (300 ms debounce) and restores them when the URL carries no preset or prop; embeds never read or write it
- [x] **P2 / S** Reset-all / randomize-props buttons in the playground — **Randomize** sits beside Reset in every demo's Customize header; it jitters numbers around their defaults, flips booleans and moves colours through the accent palette, leaving free-form strings and arrays alone
- [x] **P3 / M** Record a GIF/WebM of the current preset in-browser — the preview overflow menu records the demo canvas for 5 s with `MediaRecorder` and downloads a WebM. GIF is not produced: `gifenc` and `mediabunny` were removed in the dependency audit and are not in `package.json`, so the zero-dependency path is WebM only. DOM-only demos have no canvas and the action reports that
- [x] **P3 / S** Screenshot/PNG export of a component at a chosen size — the same menu saves the canvas at 1×, 2× or 3× its pixel size

### Installation & integration

- [x] **P2 / S** Copy install command per package manager (exists) + "also install these peer deps" hint — `CliInstallation` now shows the selected manager's peer install command beside the CLI command, with a copy button. `parseDependencies` treats the old `None` placeholder as empty, so the Manual tab and hint no longer try to install a package named `None`; covered by `src/utils/dependencies.test.js`
- [x] **P2 / M** Framework tabs for snippets (React, Next.js client component, Astro) — the Usage section has React / Next.js / Astro tabs. Next.js prepends `'use client'` once; Astro moves imports into frontmatter and adds `client:only="react"` to the island. `src/utils/frameworkSnippets.js` + tests
- [x] **P2 / M** Public JSON API: `/api/components.json`, `/api/search?q=` built from the same catalogue — `worker/api.js` reads `public/mcp/catalogue.json` through `env.ASSETS`, serves a 199-component summary and ranked search with CORS and cache headers; `scripts/api.test.js` covers summaries, filters, limits, preflight and the unavailable-catalogue path
- [x] **P2 / M** Embeds: `<iframe>` preview with `postMessage` prop control — `/embed/:category/:subcategory` renders the demo without docs chrome (`src/pages/EmbedPage.jsx`), the hook accepts validated `kinora:set-props` messages, and the Code tab's Embed section copies an iframe + parent script. Embed responses switch to `frame-ancestors *`; tests cover URL building, validation and headers
- [x] **P3 / L** Vue/Svelte ports pipeline (dropped: the sibling-port artwork and links went with the Kinora rebrand)

### Personal & social

- [x] **P2 / S** Favourites: add export/import (JSON) now that they're local-only — the Favorites page now has **Export JSON** and **Import JSON** controls (`FavoritesTools.jsx`). Exports are versioned (`{ app, version, exportedAt, components }`), imports accept the current shape or a bare array, merge instead of replacing, dedupe, ignore non-string/invalid keys, cap at 500 and skip unknown components with a count in the toast. `src/utils/favorites.js` also gained `setSavedComponents`; unit tests cover serialization, both import shapes, malformed JSON and merging
- [x] **P3 / L** Optional accounts to sync favourites across devices — optional GitHub OAuth + D1 sync, off by default. `worker/account.js` serves `/api/auth/github`, its callback, `/api/auth/session`, `/api/auth/logout` and `GET/PUT /api/favorites`; sessions are HMAC-signed HttpOnly cookies (30 days), writes are origin-checked and capped at 300 keys, and only a GitHub user id + component keys are stored. The Favorites page shows **Sync across devices** only when built with `VITE_FAVORITES_SYNC=1`; sync merges local and remote before writing. Setup (`wrangler d1 create`, `worker/schema.sql`, OAuth app, `GITHUB_CLIENT_ID`/`GITHUB_CLIENT_SECRET`/`SESSION_SECRET`, `APP_ORIGIN`) is in README. Unit tests cover session signing/tampering, the 503 fallback, session reads, D1 reads and origin/validation checks; not exercised against a real D1/OAuth app (no database or GitHub credentials here)
- [x] **P3 / M** Shareable "my kit" page (favourite list + install commands) — `/kit?items=…&variant=…` is a read-only page with the selected components, the same `package.json`/install/add-command panel and **Save to my favorites**. `src/utils/kitShare.js` validates and caps shares at 60 keys; `KitBuilder` now has **Copy share link**; the route is `noindex` and excluded from the sitemap. Unit tests cover encoding, parsing, invalid keys, unknown variants and the cap; checked in the app with Model Viewer + Silk
- [x] **P3 / M** Component ratings or usage counters (privacy-respecting, aggregate only) — optional aggregate **view counter**, off by default. `worker/usage.js` has `GET /api/usage?path=` and `POST /api/usage`; D1 stores only `(component_path, views)`, there are no cookies, accounts or stored IPs, and the in-memory write limit is per isolate. `ComponentUsage` records at most once per component per day in localStorage and renders **N views** only when built with `VITE_USAGE_COUNTERS=1`. Uses the same optional D1 database; not exercised against real D1. Unit tests cover the 503 fallback, reads, unknown paths and foreign writes
- [x] **P3 / M** Showcase submissions workflow (currently `Showcase.js` is hand-edited) — the Showcase page now opens `.github/ISSUE_TEMPLATE/3-showcase-submission.yml` instead of the Google Form. Entries moved to the script-generated `src/constants/Showcase.js`; `npm run showcase:add -- --name … --url … --using Silk --image ./shot.png` validates the component, converts the screenshot to a 1200×750 WebP and appends the entry, and `npm run showcase:check` (also in the Catalogues workflow) catches duplicate URLs, bad components and missing images. `legacy: true` keeps one older entry that names a component removed from the current catalogue; docs are in CONTRIBUTING. The unit test covers valid, unknown, bad-URL, missing-image and duplicate cases
- [x] **P3 / S** Newsletter/RSS subscribe on the changelog page — the changelog now has a **Never miss a component** panel with the existing RSS feed and a Buttondown double opt-in form when `VITE_NEWSLETTER_USERNAME` is set at build time; without a handle it falls back to an email subscription link. CSP `form-action` allows `https://buttondown.com`, and the privacy note says double opt-in/unsubscribe anytime. No Buttondown account was available, so the native form was not submitted in a browser; the fallback was checked on `/get-started/changelog`

### Platform & AI

- [x] **P2 / M** MCP server: expose catalogue search, prop schemas, and install commands to agents (docs already have an MCP page) — `worker/mcp.js` serves a stateless Streamable HTTP endpoint at `/mcp` (initialize, ping, tools/list, tools/call; 202 for notifications, 405 for GET, CORS preflight) with three read-only tools: `search_components` (natural-language + category), `get_component` (description, tags, dependencies, all four variants and every documented prop with type/default/description) and `get_install_command` (shadcn or jsrepo, per variant). The data is `public/mcp/catalogue.json`, generated by `npm run mcp:catalogue` from `getComponentCatalog()` + the demos' `propData` + the registry items — 199 components, 4,481 props, 806 KB. The `/get-started/mcp` page now documents the Kinora endpoint (JSON config + `claude mcp add --transport http`), the three tools and the shadcn server that writes files. Verified end to end with `wrangler dev` (initialize, search, catalogue asset, 501 AI fallback) and unit tests stub the assets fetcher
- [x] **P3 / L** Natural-language "find me a background that…" search backed by tags + descriptions — `src/utils/naturalLanguageSearch.js` infers the category, drops filler words and scores name, tags, props and descriptions independently (strict search still runs first). `SearchDialog` merges the fallback when a query has three or more words and labels the reason (`Backgrounds · name: dark · tag: glow`). Unit tests cover category inference, tag/description matching and empty matches; checked in the running app with "find me a dark glowing background", which returned only Backgrounds with Dark Veil first
- [x] **P3 / L** AI-generated usage example tailored to the user's props — optional and off by default. `worker/example.js` serves `POST /api/example`: validates the component name and serializable props, caps the payload at 4 KB, rate-limits each IP in the isolate, calls any OpenAI-compatible `/chat/completions` (`OPENAI_API_KEY`, optional `AI_MODEL` / `AI_BASE_URL`) and strips markdown fences. The Code tab shows **Generate with AI** only when built with `VITE_AI_EXAMPLES=1`, sends the changed props and renders the result in an "AI example" section with copy. Covered by unit tests with a mocked provider (success, fences, provider error without leaking the key, rate limit); a real generation was not run because no provider key exists in this workspace — set the secret + flag to enable it
- [x] **P3 / M** Figma plugin or "paste into Figma" export — local plugin in `figma/` (`manifest.json`, `code.js`, `ui.html`, `README.md`). Search the live catalogue, pick a component, and it inserts a 1200×800 image frame of the recorded preview at the viewport centre with a text label containing the category and TS-TW install command. Loaded via Figma → Plugins → Development → Import plugin from manifest; no build step and no publication. It is a static preview frame, not editable React/WebGL layers. Not exercised inside Figma (not available here); the catalogue/poster URLs it uses are verified public assets
- [x] **P3 / S** Add a component to a `package.json` snippet builder ("my kit" → deps) — `npm run kit:data` generates `src/constants/kitDependencies.js` from the four registry items per component (per-variant `name@range` lists, 520 variant entries). The Favorites page now renders a **My kit** panel above the grid: pick a variant and copy a `package.json` dependencies snippet, the matching `npm install`, or one `shadcn add` command for every saved component. `src/utils/kit.js` has unit tests for merging, per-variant scoping and empty kits; checked in the app with Model Viewer + Silk (three, @react-three/fiber, @react-three/drei)

---

## 10. Infra, ops & monitoring (P2)

- [x] **P1 / M** Add preview deploys per PR. The target is already Cloudflare static assets + `worker/index.js` on asset misses (`wrangler.jsonc`, documented in `CONTRIBUTING.md`), but the README has no deploy section — `.github/workflows/preview.yml` builds same-repository PRs and runs `wrangler preview --name pr-<number>`, which creates an isolated Cloudflare Preview (open beta, requires Wrangler 4.135+ and a `previews` block — added empty to `wrangler.jsonc` because the Worker has no preview-specific bindings; `wrangler@^4.135.0` is now a devDependency at 4.168.0). The workflow probes the Preview at `/health` with retries, comments one updated URL (`gh pr comment --edit-last --create-if-none`) and deletes the Preview with `wrangler preview delete --skip-confirmation` when the PR closes; forked PRs skip both jobs because repository secrets are unavailable. `README.md` now has a Deployment section (production `npx wrangler deploy`, required token/account secrets, custom domain, previews, caching) and `CONTRIBUTING.md` repeats the preview/deploy commands next to static delivery
- [x] **P1 / S** Cache headers: `public/assets/video/**` immutable (content-hashed names would be needed), `public/r/**` short TTL, HTML no-cache — `scripts/generateHeaders.js` now emits seven `_headers` rules: `/*` security headers plus `Cache-Control: no-cache`, `/assets/*` one day, `/assets/video/*` one year immutable, Vite's hashed `/assets/*.js` and `/assets/*.css` one year immutable, `/r/*` five minutes and `/mcp/*` five minutes with `Access-Control-Allow-Origin: *` for the Figma plugin. Narrower rules use Cloudflare's `! Cache-Control` detach before setting their own value, because duplicate `Cache-Control` headers are comma-joined rather than overridden. Verified against workerd with `wrangler dev`: `/` → `no-cache`, a `.webm` → `max-age=31536000, immutable`, `/r/registry.json` → `max-age=300`, a hashed bundle → immutable, `/health` → `no-store`. Video filenames are stable, so re-recording a clip needs a cache purge (noted in README and MEDIA.md); content-hashed names remain the long-term fix
- [x] **P1 / S** Error boundary covers every demo route through the route-tree boundary, with a readable fallback (Try again, reload, catalog link); a rejected Showcase chunk exercised the path end to end
- [x] **P2 / M** Move the 136 MB video library to a CDN/bucket and reference it by URL (repo stays lean) — **code path ready 2026-11-27, upload blocked on bucket credentials.** `src/utils/media.js` rewrites only `/assets/video/**` through `VITE_MEDIA_BASE_URL`; it is applied at every library call site (browse cards, sidebar hover previews, landing posters, responsive poster variants) while all other assets stay local. `npm run media:sync` hashes the 2,413 files (142.4 MB) into `.cache/media-manifest.json` and `-- --upload` PUTs them to R2 with immutable cache headers via `aws4fetch` (`R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`). `MEDIA.md` documents bucket creation, the public origin, verification and rollback; the Worker CSP already allows `https://media.kinora.dev` for `img-src`/`media-src`. Still to do with real credentials: upload, build with `VITE_MEDIA_BASE_URL`, verify both themes, then delete `public/assets/video` — `scripts/auditAssets.js` first needs to accept remote media, so the folder stays as the rollback path
- [x] **P2 / M** Monitoring: Sentry for runtime errors + uptime checks (integration is available in this workspace) — Sentry project `kinora` (org `snackforcode`); public DSN committed in `src/constants/monitoring.js` (override with `VITE_SENTRY_DSN` for forks). `initMonitoring()` runs before render and only reports from production builds; `RouteErrorBoundary` captures route render failures with the component stack; CSP `connect-src` allows `*.ingest.sentry.io` and `*.ingest.us.sentry.io`. Uptime: the Worker now answers `GET /health` (`{status:'ok', service:'kinora', time}`) and `.github/workflows/uptime.yml` probes it every 15 minutes plus the home page, retrying before failing. The Sentry integration exposes cron monitors but not Sentry Uptime, so the workflow is the uptime check (scheduled failure notifications are the alert); move it to Sentry Uptime when the API is available
- [x] **P2 / S** Structured build logs: surface `registry:build` item count vs previous run — `scripts/registryBuild.js` now backs the `registry:build` script: it runs `jsrepo build`, then prints `Registry: 804 items — unchanged since <timestamp>` (or the delta), storing the count in `.cache/registry-stats.json`. Nightly CI restores `.cache` so the delta survives between runs; a cold cache says so instead of inventing zero
- [x] **P2 / M** Backups for generated catalogues (registry/og/llms) or the ability to regenerate deterministically in CI — `npm run verify:catalogues` hashes every generated output (804 registry items, component manifest, search index, llms/sitemap/rss, `_headers` — 811 files), regenerates them with the build's own commands and fails if a byte changed. `.github/workflows/catalogues.yml` runs that on every push to `main` and weekly, enforces `audit:assets` + `media:budget`, and uploads a 90-day artifact backup of `public/r`, `public/og`, `llms.txt`, `sitemap.xml`, `rss.xml` and `_headers` (OG images are binary renders, so they are backed up rather than determinism-checked)
- [x] **P3 / S** Redirect map for removed component URLs (`/backgrounds/beams` → nearest alternative or 410) — `src/constants/removedRoutes.js` maps a path to a replacement (301) or `null` (410); seeded with `/backgrounds/beams` as 410. The Worker checks the map before assets and returns a noindex 410 page linking to the catalogue, and a consistency test keeps removed paths out of the live catalogue so an entry can never shadow a real component. Add the entry when `scripts/removeComponent.js --apply` is used (there is no historical removal list in the changelog, hence the single seed)
- [x] **P3 / M** Cost budget alerts if media moves to a paid CDN — `media.config.json` sets a 170 MB warning and a 200 MB hard budget over the media folders (currently 146.8 MB); `npm run media:budget` prints per-folder usage and fails CI past the budget (wired into the Catalogues workflow). Provider-side billing alerts are dashboard settings, not API calls, so `MEDIA.md` documents the exact Cloudflare Notifications → Billing alert plus R2 metrics to watch, and the 50%/90% rule for a metered CDN

---

## 11. Security & compliance (P2)

- [x] **P1 / S** Content-Security-Policy and `Permissions-Policy` are set by `worker/securityHeaders.js` on every page, asset and redirect — no `unsafe-inline` for scripts (the boot script and WebSite JSON-LD are pinned by SHA-256), `frame-ancestors 'none'`, `object-src 'none'`, a documented demo-origin allowlist (Google Fonts, Unsplash/Picsum, GitHub API, jsDelivr) and camera/microphone limited to `self`. The Google Fonts `onload` swap became a plain stylesheet so the policy needs no inline handler; `scripts/security.test.js` fails when the hashes drift or a new inline handler appears
- [x] **P1 / S** Dependabot (`.github/dependabot.yml`: weekly npm with grouped minor/patch, monthly Actions) plus `.github/workflows/security.yml` running `scripts/auditGate.js` — `npm audit --omit=dev` filtered against a 90-day baseline of the 44 known high/critical transitive advisories (`security/audit-baseline.json`), so a new advisory or an expired review fails CI
- [x] **P1 / S** DomeGallery's six Unsplash defaults are mirrored to `public/assets/images/dome-gallery/` as 774px WebP (640 KB) and referenced by all four variants, so the registry and Code tab pick them up; `scripts/security.test.js` fails if a hotlink returns. Other demos still hotlink Unsplash/Picsum/DeviantArt, recorded in `LICENSE-AUDIT.md`
- [x] **P2 / M** No playground executes user code today — there is no `/playground` route and `scripts/security.test.js` fails on `eval(`/`new Function(` anywhere in `src/`. The rule is written into the §8 playground item and the §9 live-editing item: a future runner must be a sandboxed iframe (`sandbox="allow-scripts"`, no `allow-same-origin`), never the app origin
- [x] **P2 / S** `.gitignore` now covers `.env`, `.env.*` (with `!.env.example`) and `.freebuff/` alongside the existing `dist/`, `node_modules` and generated `public/*` entries; the security test asserts both lines so a bad merge cannot drop them
- [x] **P2 / M** `LICENSE-AUDIT.md` + `scripts/licenseAudit.js` (`npm run audit:licenses`, `--strict`): 926 installed packages, 904 permissive. Flags GSAP and `@gsap/react` (GreenSock standard licence, the only non-OSI dependency a snippet consumer inherits), a stray unused `sentry` package, the LGPL sharp platform binary (build-only), two packages with no licence field, and the unresolved CodePen provenance of `TextPressure`
- [x] **P3 / S** `public/.well-known/security.txt` (RFC 9116: Contact, Expires, Canonical, Policy) and `SECURITY.md` with scope, response targets, safe harbour and the hardening summary

---

## 12. Maintenance cadence (P2/P3)

- [x] **P2 / S** Quarterly dependency refresh (npm outdated → upgrade → build → visual diff). **Checked 2026-11-26:** 35 packages behind, not upgraded in this pass because the folder has no git history to diff or revert. Majors waiting: `eslint` 8→10, `eslint-plugin-react-hooks` 4→7, `motion` 12→14, `lucide-react` 0.542→1.x, `@vitejs/plugin-react` 4→6, `@jsrepo/shadcn` 2→8, `concurrently` 9→10, `@types/three` 0.180→0.187. Do it as its own change set (ideally after `git init`) so `npm update` + build + `npm run test:e2e:visual` is reviewable
- [x] **P2 / S** Monthly asset audit (the sweep) + OG prune. Latest run 2026-11-27: 1,548 files scanned, 106 allowlisted studio thumbs (0.98 MB), 0 stale OG cards, no missing references — `audit:assets` exits 0
- [ ] **P2 / S** Dead CSS/unused-export scan (knip or a custom script) — `.custom-glass-surface` was found by hand. Not started: `knip` is not a dependency, and a grep-based CSS sweep across 199 components produces too much noise to trust
- [x] **P2 / S** Re-verified `README.md` on 2026-11-26: both hero images exist (`public/assets/readme/hero-{dark,light}.webp`), both logo SVGs exist, and all ten components named in the alt text are still in the catalogue. Fixed the stale counts while there — 183 → 199, Animations 33 → 34, Components 42 → 55, Micro 31 → 33
- [x] **P2 / M** Archive policy documented in `Information.js`: review the hidden set at every quarterly refresh (`npm run health` prints each component's age) and, past two quarters, either publish or delete with `npm run remove:component`. `EvilEye` (added 2026-03-17, 255 days) is already past that and needs a call; `FlyingButton` (2026-10-16, 42 days) is fine
- [x] **P3 / S** `npm run health` (`scripts/healthReport.js`) reports demo / video / OG card presence plus preset and prop-doc validity (reusing `auditPropDocs`), exits 1 on failures, and lists hidden components with their age. Latest run: 199/199 clean
- [x] **P3 / M** `npm run changelog` (`scripts/generateChangelog.js`) writes `CHANGELOG.md` from `Information.updates[]`, newest first, grouped by date, skipping hidden components so unannounced work stays unannounced. 226 entries across 14 dates

---

## 13. Suggested sequencing

Most of the old Week 1–3 plan is now done (media cleanup, integrity tests, route/a11y/visual checks, nightly CI).
The remaining work, in order:

**Now — lock the green state**
First commit (with `.env*`/`.freebuff/` ignored) → PR workflow.

**Next — resilience and weight**
Accessibility pass → PR workflow → first commit → CDN/cache-header deployment check.

**Then — product surface**
Shareable presets → command palette → per-component changelog from `updates[]` → public API/MCP search.

**Later**
Accounts/favourites sync, AI search, i18n, Vue/Svelte ports — only after CI is green on PRs.

---

## 14. Previously open questions

All resolved 2026-11-26.

- [x] **Studio assets** — consumed in-repo, keep: `thumbs.json` is validated by `scripts/consistency.test.js` and pruned by `scripts/removeComponent.js` (51 slug keys), and `auditAssets.js` allowlists the 106 webp for an external preview service
- [x] **`shape-magic/`** — already deleted; the folder is not in the tree and nothing references it
- [x] **`gif/`** — already deleted; not in the tree, and the README/repo renders from `public/assets`, not a marketing page
- [x] **Video library** — stays in-repo for now (2,413 files, 149 MB including the responsive poster variants). A CDN move is not a URL swap: `videoUrl` in `Information.js` is a local path read from disk by `auditAssets.js` (existence checks) and `generateOgImages.js` (card stills), and string-manipulated by `ComponentList`, `Sidebar`, `landingPicks` and `recordPreviews`. Revisit when repo size hurts; that list is the touch set
- [x] **MCP** — there is no project MCP server: `scripts/mcp.js` and `components-mcp.json` do not exist and the `.gitignore` lines are leftovers. `src/docs/McpServer.jsx` documents pointing the **shadcn** MCP client at this public registry (`@kinora` → `https://kinora.dev/r/{name}.json`), so the config lives in the user's own client (e.g. `.vscode/mcp.json`), not in this repo
- [x] **Hidden components** — intended to ship, per the policy comment in `Information.js`: finished but unannounced work that keeps all four variants, demo, presets, registry JSONs (8 exist), media and metadata. The generated manifest lists them with `hidden: true`; `getComponentCatalog()` filters them out for the app, SEO and landing surfaces. To publish, add the name to the right `Categories.js` list, delete `hidden: true`, then run `registry:build`, `llms:text`, `sitemap` and `og:images`. Today they are absent from the catalogue, sitemap, OG cards and prerendered HTML, so a direct hit falls through to `404.html` (which does boot the SPA) — installable and viewable, not indexed. Release, don't remove

---

## 15. Rebrand (Kinora) — open follow-ups

- [x] **P1 / S** Point the project at your own accounts: `kinora-ui/kinora` (GitHub), `@kinora` (X) and `kinora.dev` are placeholders across `README.md`, `index.html`, `jsrepo.config.ts`, `src/constants/Site.js` and the footer. One `grep -r` per placeholder when the real ones exist. **Checked 2026-11-26: the accounts do not exist yet, so all three stay.** Inventory for that pass: `kinora-ui/kinora` in 13 source files (adds `scripts/prerenderContent.js`, `src/utils/utils.js` for the star count, `Sidebar`, `Hero`, `Introduction`, `CrosshairDemo`); `kinora.dev` in 29 source files plus `public/robots.txt`; X as `@kinora` in `index.html` (twitter:site/creator + JSON-LD) and as `x.com/kinora` in `TabsFooter`, `Header`, `Sidebar`. `SITE_URL` is defined once in `src/utils/siteSeo.js` (re-exported by `utils/seo.js`) but most call sites hardcode the domain. Do **not** touch the `@kinora/` shadcn registry namespace in `jsrepo.config.ts`, install commands or `public/r/**` — it is the registry name, not the X handle. After any swap, re-run `npm run build` to regenerate `public/r`, `llms.txt`, `sitemap.xml`, `rss.xml` and `dist`
- [x] **P1 / M** Regenerated the 199 OG cards (the tree has 199 catalogue routes, not 185) — they now carry the Kinora mark. `scripts/og/card.html` and `base.png` were rebuilt (see 1.2), then `npm run og:images -- --force` wrote all 199; `AnimatedTooltip` and `MentionInput` were captured live because their `videoUrl` files were missing (`Reactions` has since been recorded); `--prune-only` removed the 2 cards left behind by the hidden components
- [x] **P1 / S** Replaced the bitmap icons (`public/favicon*.png`, `favicon.ico`, `apple-touch-icon.png`, `android-chrome-*.png`) on 2026-11-26 — all regenerated from `src/assets/logos/kinora-sticker.png`: 16/32 px PNGs, a 16+32+48 PNG-compressed ICO, a 180 px apple-touch flattened on `#0B0913`, and 192/512 Android icons
- [x] **P2 / S** Licence posture settled: `Copyright (c) 2026 Kinora contributors` now sits below the original David Haz line, with the MIT + Commons Clause text unchanged
- [x] **P2 / M** Sponsorship programme: tiers stay intentionally empty (no invented sponsors), and `/sponsors` now ends with a real "Become a sponsor" block whose CTA reads `SPONSOR_CONTACT_URL` from `src/constants/Sponsors.js`. That constant currently falls back to the repository — swap it for a `mailto:` once a sponsorship address exists
- [x] **P2 / M** Testimonials decided 2026-11-26: the section stays removed until real quotes exist — no placeholder or third-party social proof was added
- [x] **P3 / S** Re-captured 198 of 199 component baselines on 2026-11-26 (`npm run test:e2e:visual:update`, 8.9 min, then Silk/LineWaves re-run serially). `Backgrounds/Ballpit` cannot be captured: it is a perpetual physics animation, so `toHaveScreenshot` never gets two identical frames. Note the spec only screenshots each demo's stage — no baseline ever covered the home page, so the removed testimonials/sponsors sections were not what made them stale
