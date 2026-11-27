# Contributing to Kinora

Thank you for considering contributing to Kinora! I appreciate your interest in making this project better.

To ensure a smooth collaboration, please read the following guidelines before getting started.

## Issue Tracker

We use the GitHub issue tracker to keep track of bugs, feature requests, and other project-related discussions. Before starting to work on a new feature or bug fix, please check the issue tracker to see if there's an existing issue or discussion related to it. If not, feel free to create a new issue.

## Branch Naming

When creating branches for your contributions, please follow the following naming convention:

`feat/<feature-name>`

For example, if you are working on a feature related to adding a new component, your branch name could be `feat/fix-x-component`. This naming convention helps us to easily track and associate contributions with their respective features.

## Pull Requests

We welcome pull requests from everyone as long as they respect the quality standards of this project. To submit a pull request, please follow these steps:

1. Fork the repository and create a new branch based on the branch naming convention mentioned above.
2. Make your changes in the new branch.
3. Submit a pull request to the main repository's `main` branch.
4. Provide a clear and descriptive title for your pull request, along with a detailed description of the changes you have made, and screenshots/videos where possible.
5. For components updates, ensure that changes are reflected in all related files. Each component change must be updated in all 4 variants of that particular component. If the change is something users would notice (a fix, a new prop), also add `{ date, note }` to the component's `updates` array in `src/constants/Information.js` so it shows up on the changelog.
6. Before you open a pull request, please make sure that your changes are tested locally, and everything looks good on desktop and mobile, also check the browser console for errors, and so on, so that we can keep this library at the highest quality possible. Run `npm run check:prop-docs` after changing defaults or prop tables; the production build also runs this check. It compares scalar component defaults across all four variants and their documentation. Run `npm run test:prop-docs` when editing the checker, and extend its parser for new declaration patterns instead of silently skipping them.
7. Any pull requests that fail to meet these requirements will be denied, so please make sure you respect them so that your work can go through.

## Authoring Components

Every component ships four times: the same public API written once with plain CSS, once with Tailwind, and both again in TypeScript. The registry publishes each variant separately, so a change is only complete when all four agree.

### The four variants

| Folder                               | Files                      | Registry item                            | Styling   |
| ------------------------------------ | -------------------------- | ---------------------------------------- | --------- |
| `src/content/<Category>/<Name>/`     | `<Name>.jsx`, `<Name>.css` | `JS-CSS` → `public/r/<Name>-JS-CSS.json` | Plain CSS |
| `src/tailwind/<Category>/<Name>/`    | `<Name>.jsx`               | `JS-TW` → `public/r/<Name>-JS-TW.json`   | Tailwind  |
| `src/ts-default/<Category>/<Name>/`  | `<Name>.tsx`, `<Name>.css` | `TS-CSS` → `public/r/<Name>-TS-CSS.json` | Plain CSS |
| `src/ts-tailwind/<Category>/<Name>/` | `<Name>.tsx`               | `TS-TW` → `public/r/<Name>-TS-TW.json`   | Tailwind  |

`npm run new:component <Category> <Name>` creates the folders and empty files. It is a scaffold only: it does not touch `Information.js`, `Categories.js`, `Components.js` or the presets.

### Rules that apply to every variant

- **Start with `'use client';`.** Consumers install these files into Next.js App Router and Remix projects, where a missing directive fails at the consumer's build, not ours.
- **Identical props and identical scalar defaults.** `npm run check:prop-docs` reads all four files, compares every prop default that is a plain string, number or boolean, and fails when they disagree. `npm run build` runs that check, so a drifted variant cannot ship.
- **Self-contained files.** The sources are copied verbatim into consumer projects, so they may import React and the npm packages they declare — never `src/utils`, `src/hooks`, `src/constants`, another component or a CSS file from elsewhere in this repo. Helpers live in the component's own folder.
- **Fill the parent box.** Size with `width/height: 100%` (or Tailwind's `w-full h-full`), not `100vh`: the docs stage, the card preview and the consumer's layout each set their own height.
- **Scope the CSS.** Prefix classes with the component (`silk-container`, `silk-canvas`) and avoid element selectors, `:root` and global resets. The stylesheet is imported next to the component and lands in someone else's page.
- **Type the TS variants.** Export `interface <Name>Props` with every public prop optional, plus `className?: string` and `style?: CSSProperties`. The registry ships these files for type-checking, and `jsrepo` derives the required `@types/*` devDependencies from what they import.
- **Keep demo state in the demo.** Which preset is selected, whether a control panel is open and similar UI state never belong in the component's props.

### Presets

Look presets live in `src/demo/<Category>/presets/<Name>.js` and are plain data:

```js
export const LOOK = { color: '#5227FF', speed: 5 /* every look prop */ };
export const PRESETS = { satin: LOOK, classic: { ...LOOK, sheen: 0, glow: 0 } };
export const PRESET_OPTIONS = [{ value: 'satin', label: 'Satin' } /* one entry per PRESETS key */];

export const presetProps = (value, { defaults = {} } = {}) => {
  const base = Object.fromEntries(Object.keys(LOOK).map(name => [name, defaults[name]]));
  return { ...base, ...PRESETS[value] };
};
```

- Presets carry look props only (colour, scale, speed, intensity). Interaction and accessibility switches stay in the demo.
- Every key in `LOOK`/`PRESETS` must be a prop the component accepts or a value the demo consumes. A typo like `hoverStrnegth: 2` fails `check:prop-docs`; a computed key such as `intensityScale` is fine when `presetProps` folds it into a real prop.
- Every `PRESET_OPTIONS.value` needs a matching `PRESETS` entry, and every preset keeps the rest of `LOOK` intact with spread — a preset is a variation, not a partial object.
- Name presets for how the effect looks ("Satin", "Velvet"), not for how it is built.

### What a component needs before it is reviewable

1. **The four variants**, with matching APIs and defaults.
2. **A demo** at `src/demo/<Category>/<Name>Demo.jsx`. It imports the **content** variant (JS + CSS) for the live stage, keeps its `DEFAULT_PROPS` in the file, renders a `PreviewTab` with a `Customize` panel and `<PropTable data={propData} />`, and a `CodeTab` with `<CodeExample>`. Give every prop a user is likely to change a control.
3. **A prop table.** `propData` is an array of `{ name, type, default, description }`. Write the default exactly as it appears in the source, quotes included: `default: "'#7B7481'"`. `check:prop-docs` compares each scalar default with the component, so a stale table fails the build. Use `-` for required props and prose for placeholders or URLs that are not literals.
4. **A snippet module** at `src/constants/code/<Category>/<camelCaseName>Code.js`, exporting `<camelCaseName>Code` with `usage`, `code`, `css`, `tailwind`, `tsCode` and `tsTailwind`, all read through `?raw` except `usage`. `usage` is hand-written: import the component, give it a sized wrapper, and pass the popular props.
5. **Metadata** in `src/constants/Information.js`:

   ```js
   'Backgrounds/Silk': {
     videoUrl: '/assets/video/silk.webm',
     description: 'One sentence on what it looks like and what it reacts to.',
     category: 'Backgrounds',
     name: 'Silk',
     docsUrl: 'https://kinora.dev/backgrounds/silk',
     tags: ['webgl', 'fabric', 'interactive'],
     added: '2025-05-22',
     updates: [{ date: '2026-11-08', note: 'Prevents canvas flicker while resizing.' }]
   }
   ```

   `description` is the card text, the meta description and the catalogue search text, and `docsUrl` must match the route (`/<category-slug>/<component-slug>`). `tags` are lowercase keywords shared across components (`webgl`, `interactive`, `hover`, `form`); add one when it describes the effect, not the implementation. `updates` is user-facing history: add `{ date, note }` for anything a user would notice, and `npm run changelog` plus the sitemap's `lastmod` pick it up. Internal refactors do not get an entry.

6. **A catalogue entry.** Add the display name to the right subcategory in `src/constants/Categories.js` and a loader to the category object in `src/constants/Components.js` (`silk: () => import('../demo/Backgrounds/SilkDemo')`). A component that is absent from `Categories.js` is hidden, not published — that is how unannounced work ships, and the policy comment at the top of `Information.js` explains the rest.
7. **Recorded media.** `npm run previews:record -- --only silk --force` writes the WebM, MP4 and poster variants the card and docs page play. Record both dark and light.
8. **An OG card.** `npm run og:images` generates `public/og/**` from the route; nothing is drawn by hand.

Before opening the PR, run the checks the build runs: `npm run check:prop-docs`, `npm run lint`, `npm run test:consistency` and `npm run build` (which also runs `verify:seo`). `npm run health` is the quick pre-flight for a single component: it reports a missing demo, video, OG card or invalid prop docs. Then look at the demo on desktop and mobile, in both themes, with the console open. Check `prefers-reduced-motion` too: every animation must still render a still frame and pause when it scrolls out of view.

## Removing a component

`scripts/removeComponent.js` runs the whole removal checklist. It is a dry run unless you pass `--apply`:

```bash
npm run remove:component -- Backgrounds/Silk --slug silk          # print the plan
npm run remove:component -- Backgrounds/Silk --slug silk --apply  # perform it
```

`<Category>/<Name>` must match the `Information.js` key. `--slug` is required because it names the video, studio-thumb, theme-prop and choreography entries; `--name "Display Name"` is only needed when the display name cannot be derived from the key. `--root` exists for the tooling tests and should not be used by hand.

The dry run lists every `delete` and `edit` it would make, then every warning. Read it — the warnings are the part that needs a human.

What it prunes:

- the four variant folders, the demo and the preset module;
- the snippet module that references `content/<Category>/<Name>/`;
- the four registry items `public/r/<Name>-{JS-CSS,JS-TW,TS-CSS,TS-TW}.json`;
- the video preview and poster variants (`<slug>{,-light}.{mp4,webm,webp}` and `<slug>{,-light}{-480.webp,.avif,-480.avif}`), the studio thumbnails and the OG card derived from `docsUrl`;
- the `Information.js` block, the `Categories.js` entry, the `Components.js` loader, the `backgroundThemeProps.js` entry, the `scripts/previews/choreography.json` entry and the `public/assets/studio/thumbs.json` key.

A warning means the script could not find something it expected — no metadata block, no category entry, no loader, or a `--name` that does not match — or that other files still mention the component. Those mentions are left alone on purpose: a landing marquee, a related-components list or a recipe may need a hand edit.

After `--apply`, regenerate the generated outputs:

```bash
npm run registry:build && npm run manifest && npm run llms:text && npm run sitemap && npm run rss && npm run og:routes
```

`npm run build` runs the same chain plus `vite build` and `verify:seo`, and is the safer choice.

## Showcase submissions

Showcase entries live in `src/constants/Showcase.js`, generated by the showcase script instead of being hand-edited. The Showcase page links to the **Showcase submission** issue form; a maintainer reviews the live site and then adds it locally:

```bash
npm run showcase:add -- --name "Ada" --url https://example.com --using Silk --image ./screenshot.png
npm run showcase:check
```

`showcase:add` checks that the component exists, downloads nothing, converts the screenshot to a 1200×750 WebP in `public/assets/showcase/`, and appends the entry. Pass `--force` to replace an existing screenshot with the same derived name. The check runs in the Catalogues workflow and fails on duplicate URLs, unknown components or missing images.

### If you miss a generation step

Nothing is lost: every output is derived from `Information.js`, `Categories.js` and the files on disk, so re-running the generator fixes it. The checks name the step you missed:

| Symptom                                                           | Fix                                                   |
| ----------------------------------------------------------------- | ----------------------------------------------------- |
| `test:consistency` reports the wrong registry item count          | `npm run registry:build`                              |
| the catalogue or `componentManifest.js` still lists the component | `npm run manifest`                                    |
| `sitemap.xml`, `llms.txt` or `rss.xml` still mention it           | `npm run sitemap`, `npm run llms:text`, `npm run rss` |
| an OG card survives                                               | `npm run og:images -- --prune-only`                   |
| media bytes are reported as unreferenced                          | `npm run audit:assets`                                |
| anything else                                                     | `npm run health`, then `npm run build`                |

Deletions have no undo inside the script, so review the dry run before you pass `--apply`.

## Note

### Search pages and static delivery

The production build generates readable HTML before JavaScript starts, then the React app replaces that document shell with the interactive interface. It is not full-app SSR or hydration. Keep the visible descriptions and headings in `src/utils/seo.js` and general page metadata in `src/constants/pageMetadata.js` in sync with the UI. Do not add hidden or crawler-only content.

`scripts/seoRoutes.js` is the shared route inventory for static documents and the sitemap. Add new public routes there. Private utility pages such as Favorites must stay `noindex` and out of the sitemap. Component `lastmod` values come from recorded release/update dates; pages without a reliable date omit it.

Cloudflare serves the generated assets first, with real 404 responses for missing routes. `worker/index.js` runs on asset misses to preserve legacy component redirects; normal static pages do not need a Worker invocation. Keep `html_handling: drop-trailing-slash` and the special output directory for URLs ending in `/index` together. Do not restore a catch-all homepage rewrite.

`wrangler.jsonc` is the deploy target (`dist` as static assets plus `worker/index.js`). Production is `npx wrangler deploy` after `npm run build`. Same-repository pull requests get a Cloudflare Preview from `.github/workflows/preview.yml`: `npx wrangler preview --name pr-<number>` creates or updates it, the URL is commented once and probed at `/health`, and closing the PR deletes it. `public/_headers` is generated by `npm run headers` — put cache and security rules in `scripts/generateHeaders.js` and `worker/securityHeaders.js`, never in the generated file.

Run `npm run test:seo` for metadata, content and alias tests. `npm run build` also runs `npm run verify:seo` against the output. To check actual Cloudflare HTTP behavior, run `npx wrangler dev --local --port 8788` after building, then `npm run verify:seo:http` in another terminal. Set `SEO_BASE_URL` to test another local or deployed origin. Check representative pages with JavaScript disabled as well as desktop/mobile and light/dark themes.

### Community contributions

New components from the community are currently not being accepted into the library, only component enhancements and bug fixes are open for contributions.

## Conclusion

I appreciate your interest in contributing! By following these guidelines, you can help us maintain a healthy and productive open-source community. I value your contributions and look forward to your pull requests!

If you have any questions or need further assistance, please don't hesitate to reach out to us through the issue tracker or other communication channels mentioned in the project's documentation.

Happy contributing!
