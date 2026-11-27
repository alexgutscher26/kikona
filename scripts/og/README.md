# OG card template files

`npm run og:images` (see `scripts/generateOgImages.js`) renders each component's social card from two
files that live in this folder:

| File        | Purpose                                                                                                                      |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `base.png`  | 1200×630 background plate the card is composited onto                                                                        |
| `card.html` | the HTML/CSS template rendered in headless Chrome; it receives the title, category line, logo and (optionally) a video frame |

Both are referenced as `BASE_IMAGE` and `TEMPLATE` at the top of `scripts/generateOgImages.js` and are
**tracked in this repository**, so a fresh clone can regenerate OG cards without a separate download.
Keep them in sync with the generator; do not re-add `scripts/og/` to `.gitignore`.

Regenerating also needs:

- a Chrome/Chromium binary on `PATH` (or one of the paths in `CHROME_CANDIDATES`)
- `sharp` (devDependency) to post-process the render
- `ffmpeg` on `PATH` when a component should use a video frame instead of a live capture

Usage:

```bash
npm run og:images                         # only stale cards
npm run og:images -- --force              # every card
npm run og:images -- --only beams,aurora  # a subset
npm run og:images -- --prune-only         # delete cards with no matching route
```

`--prune` deletes cards that no longer belong to a catalogue route before regenerating; `--prune-only`
deletes them and exits.
