# Media: moving the preview videos to a CDN

Today the preview library — `webm` + `mp4` clips, `webp`/`avif` posters and the 480px poster variants —
lives in `public/assets/video`: **149 MB across 2,413 files**. It ships inside the Worker bundle and the
repo, and it is the largest thing the site serves.

The site already supports loading that folder from a bucket or CDN. Nothing else moves.

## How the switch works

`src/utils/media.js` rewrites only `/assets/video/*` URLs:

```
VITE_MEDIA_BASE_URL=https://media.kinora.dev
/assets/video/silk.webm          → https://media.kinora.dev/assets/video/silk.webm
/assets/images/other.webp        → unchanged (stays local)
```

Browse cards, sidebar hover previews, the landing posters and the responsive poster variants all go
through `mediaUrl()`. The Worker's CSP already allows `https://media.kinora.dev` for `img-src` and
`media-src`; if you use another host, add it in `worker/securityHeaders.js` and run `npm run headers`.

## 1. Create the bucket (Cloudflare R2)

R2 is the natural target: the site is already on Cloudflare Workers, storage for 149 MB is inside the
free 10 GB tier, and egress is free.

1. Cloudflare dashboard → **R2** → **Create bucket**, name `kinora-media`.
2. **Settings → Public access**: either enable the `r2.dev` development URL or attach a custom domain
   (`media.kinora.dev`). A custom domain caches at the edge and is the option to use in production.
3. **Manage R2 API tokens → Create API token**, permission **Object Read & Write**, scoped to the
   bucket. Note the Access Key ID, Secret Access Key and account ID.

Do not put these values in the repo. Export them in the shell that runs the upload, or in CI secrets.

## 2. Upload

```bash
R2_ACCOUNT_ID=… R2_ACCESS_KEY_ID=… R2_SECRET_ACCESS_KEY=… R2_BUCKET=kinora-media \
  npm run media:sync -- --upload
```

`npm run media:sync` without `--upload` is a dry run: it hashes every file and writes
`.cache/media-manifest.json` (path, bytes, sha256, content type). The uploader PUTs each file with
`Cache-Control: public, max-age=31536000, immutable` — the filenames are stable, so a changed clip needs
a new name or a cache purge.

## 3. Point the build at it

```bash
VITE_MEDIA_BASE_URL=https://media.kinora.dev npm run build
```

Then verify:

- Network tab: clips and posters load from `media.kinora.dev`; no CSP violations.
- `curl -I https://media.kinora.dev/assets/video/silk.webm` returns `200` and the immutable
  `Cache-Control`.
- The `-light`, `-480.webp` and `.avif` variants exist for a sample component in both themes.

The Worker's cache rule also marks `/assets/video/**` immutable when it serves those files itself, so
the CDN and the bundle behave the same during the transition.

## 4. Remove the local copies (after verification)

Delete `public/assets/video` and regenerate (`npm run build`). `scripts/auditAssets.js` currently
requires local files for every `videoUrl`, so teach it about `VITE_MEDIA_BASE_URL` before deleting —
until then, keeping the folder is the rollback path.

## Budget and alerts

`media.config.json` sets a warning and a hard budget for the media folders; `npm run media:budget`
prints usage and fails CI past the budget (the Catalogues workflow runs it). Thresholds are 170 MB warn
/ 200 MB budget.

Provider-side cost alerts are dashboard settings, not API calls:

- Cloudflare → **Notifications** → add a **Billing** alert (usage-based budget) for R2 storage/operations.
- R2 usage is visible under **R2 → Metrics**; storage over the free 10 GB tier is the trigger to watch.

If the library ever moves to a paid CDN with metered egress, add an alert at 50% and 90% of the monthly
budget there as well; this repository cannot read provider billing without credentials.
