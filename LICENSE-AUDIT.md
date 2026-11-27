# License audit — 2026-11-27

What is installed, what the repo ships, and which obligations need a human decision. Regenerate the
inventory with:

```bash
npm run audit:licenses          # 926 installed packages, grouped by license
node scripts/licenseAudit.js --strict   # non-zero exit when anything needs review
```

## The repository itself

`LICENSE.md` is **MIT + Commons Clause**, not OSI open source:

- Use inside an application, website or product is allowed, including commercially.
- Selling, sublicensing or redistributing the components themselves — alone, in a bundle or as a port
  — is not.
- Copyright is held by David Haz and the Kinora contributors, which reflects the project's origin in
  [react-bits](https://github.com/DavidHDev/react-bits).

The registry (`public/r/*.json`) republishes the same component source under those terms, so the
restriction travels with anything installed from it.

## Installed packages

926 packages are installed. 904 are permissive (MIT, ISC, Apache-2.0, BSD, 0BSD, BlueOak, MPL-2.0,
Unlicense, OFL, CC0). The ones that need a decision:

| Package                          | License                                | Status                                                                                                                                                                                                                            |
| -------------------------------- | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `gsap` 3.13.0                    | GreenSock standard "no charge" license | **Review.** Free for sites, apps and products; not for products that compete with GSAP, and the library itself may not be resold. Components that import it list `gsap` as a dependency, so each consumer accepts the same terms. |
| `@gsap/react` 2.1.2              | "SEE LICENSE AT gsap.com"              | **Review.** Same terms as GSAP.                                                                                                                                                                                                   |
| `sentry` 0.50.0                  | FSL-1.1-Apache-2.0                     | **Unused.** `npm ls sentry` shows no dependant; it is a stray install, not in `package.json`. Remove with `npm prune`.                                                                                                            |
| `@img/sharp-win32-x64` 0.34.5    | Apache-2.0 AND LGPL-3.0-or-later       | Build-time only (`sharp` is a devDependency used by the OG/image scripts); not shipped to visitors. LGPL obligations therefore stop at the build machine.                                                                         |
| `@pandacss/is-valid-prop` 0.54.0 | missing                                | Transitive of Chakra UI. Panda CSS is MIT upstream; the published manifest just omits the field. Track upstream.                                                                                                                  |
| `webgl-constants` 1.1.1          | missing                                | Transitive of `three`/drei. Upstream is MIT; same missing-metadata issue.                                                                                                                                                         |
| `geist` 1.7.0                    | SIL Open Font License 1.1              | Embedding and web use are allowed; the font may not be sold on its own.                                                                                                                                                           |
| `@axe-core/playwright` 4.14.1    | MPL-2.0                                | Test-only. File-level copyleft; no source files are modified.                                                                                                                                                                     |
| `argparse` 3.0.4                 | PSF-2.0                                | Permissive; flagged only because the allowlist spells it `Python-2.0`.                                                                                                                                                            |
| `type-fest` (3 versions)         | MIT OR CC0-1.0                         | Permissive; flagged only because the allowlist expects a single identifier.                                                                                                                                                       |

### Fonts

The page loads Bricolage Grotesque, Gochi Hand, Press Start 2P and Google Sans Code from Google Fonts,
and Geist is self-hosted from `public/assets/fonts`. Google Fonts families are served under their own
licenses (most OFL, some Apache-2.0); confirm the Google Sans Code license before self-hosting it.
`TextPressure` and `VariableProximity` also import Roboto Flex from Google Fonts at runtime.

### Images and media

- The six DomeGallery defaults were Unsplash hotlinks; they are now mirrored as WebP under
  `public/assets/images/dome-gallery/` (Unsplash License: free commercial use, attribution
  appreciated, no compiling a competing image service).
- Other demos still hotlink `images.unsplash.com`, `picsum.photos` and one DeviantArt image. That is
  tracked as remaining debt in `TODO.md` §11; the CSP allows those origins for now.
- Component previews and posters are generated from the project's own demos.

## Component provenance

- The library grew out of **react-bits** (David Haz), whose copyright line is kept in `LICENSE.md`.
- Explicit attributions in source comments: `TextPressure` ("Component ported from
  codepen.io/JuanFuentes"), `ShapeWaves` ("Inspired by vercel.com/labs" — inspiration, no copied
  code claimed), `Ballpit` (credit to `@soju22` in the snippet comment), `ScrambledText` (CodePen
  `creativeocean`).
- **Action:** the two CodePen ports need a recorded permission or a replacement. "Inspired by"
  references do not carry an obligation, but the ported components do unless the CodePen author
  licensed the code permissively. This is the one open provenance question in the audit.
- Icons come from `@hugeicons/core-free-icons` (MIT per its manifest); social cards fetch avatars
  from the public APIs they integrate with.

## Snippet dependencies

Every component lists its own dependencies in the registry, so consumers install them under their own
licenses: `three`, `@react-three/fiber`, `@react-three/drei`, `motion`, `matter-js`, `ogl`, `vgpu`,
`face-api.js`, `@use-gesture/react`, `react-haiku` and `@hugeicons/*` are MIT/ISC/Unlicense. `gsap` is
the only non-OSI dependency a consumer inherits, and its terms are surfaced here rather than in each
snippet.

## Open items

1. Decide on the GSAP dependency (keep and document, or replace for a permissive alternative).
2. Remove the stray `sentry` package.
3. Confirm permission for the CodePen ports, or rewrite them.
4. Mirror or replace the remaining Unsplash/Picsum/DeviantArt demo hotlinks.
5. Chase the two packages with no license field upstream.
