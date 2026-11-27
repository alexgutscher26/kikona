#!/usr/bin/env node
/**
 * Media manifest and uploader for the preview video library.
 *
 *   node scripts/syncMedia.js             # hash every file, write .cache/media-manifest.json
 *   node scripts/syncMedia.js --upload    # also PUT the files to Cloudflare R2 (S3 API)
 *
 * Required for --upload: R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET.
 * Files are uploaded with immutable cache headers; point the site at the bucket public origin with
 * VITE_MEDIA_BASE_URL (see MEDIA.md). - Implements the S3 signing with aws4fetch, so no SDK is shipped.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { AwsClient } from 'aws4fetch';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = path.join(ROOT, 'public', 'assets', 'video');
const MANIFEST = path.join(ROOT, '.cache', 'media-manifest.json');
const CONTENT_TYPES = {
  '.webm': 'video/webm',
  '.mp4': 'video/mp4',
  '.webp': 'image/webp',
  '.avif': 'image/avif'
};
const CONCURRENCY = 6;

const walk = dir =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap(entry => (entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]));

const buildManifest = () => {
  if (!fs.existsSync(SOURCE)) throw new Error('public/assets/video does not exist');
  const files = walk(SOURCE).sort();
  return files.map(file => {
    const bytes = fs.readFileSync(file);
    return {
      key: path.relative(path.join(ROOT, 'public'), file).split(path.sep).join('/'),
      bytes: bytes.length,
      sha256: crypto.createHash('sha256').update(bytes).digest('hex'),
      contentType: CONTENT_TYPES[path.extname(file)] ?? 'application/octet-stream'
    };
  });
};

const upload = async entries => {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } = process.env;
  const missing = ['R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_BUCKET'].filter(
    name => !process.env[name]
  );
  if (missing.length) throw new Error(`Missing ${missing.join(', ')} for --upload`);

  const client = new AwsClient({
    accessKeyId: R2_ACCESS_KEY_ID,
    secretAccessKey: R2_SECRET_ACCESS_KEY,
    service: 's3',
    region: 'auto'
  });

  let uploaded = 0;
  const failures = [];
  const queue = [...entries];

  const worker = async () => {
    while (queue.length) {
      const entry = queue.shift();
      const file = path.join(ROOT, 'public', entry.key);
      try {
        const response = await client.fetch(
          `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${R2_BUCKET}/${entry.key}`,
          {
            method: 'PUT',
            headers: {
              'Content-Type': entry.contentType,
              'Cache-Control': 'public, max-age=31536000, immutable'
            },
            body: fs.readFileSync(file)
          }
        );
        if (!response.ok) throw new Error(`${response.status} ${await response.text()}`);
        uploaded += 1;
        if (uploaded % 100 === 0) console.log(`  uploaded ${uploaded}/${entries.length}`);
      } catch (error) {
        failures.push(`${entry.key}: ${error.message}`);
      }
    }
  };

  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  console.log(`\nUploaded ${uploaded}/${entries.length} files to ${R2_BUCKET}.`);
  if (failures.length) {
    for (const failure of failures.slice(0, 10)) console.error(`  ${failure}`);
    if (failures.length > 10) console.error(`  … ${failures.length - 10} more`);
    process.exit(1);
  }
};

const main = async () => {
  const manifest = buildManifest();
  const total = manifest.reduce((sum, entry) => sum + entry.bytes, 0);

  fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
  fs.writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);

  console.log(
    `Media manifest: ${manifest.length} files / ${(total / (1024 * 1024)).toFixed(1)} MB → .cache/media-manifest.json`
  );

  if (process.argv.includes('--upload')) {
    await upload(manifest);
    console.log('Set VITE_MEDIA_BASE_URL to the bucket public origin and rebuild (see MEDIA.md).');
  } else {
    console.log('Dry run. Re-run with --upload and the R2_* environment variables to sync the bucket.');
  }
};

main().catch(error => {
  console.error(`Media sync error: ${error.message}`);
  process.exit(1);
});
