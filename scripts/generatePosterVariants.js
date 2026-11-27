import fs from 'fs';
import path from 'path';
import process from 'process';
import sharp from 'sharp';
import { writePosterVariants } from './posterVariants.js';

const ROOT = process.cwd();
const ROOTS = [path.join(ROOT, 'public/assets/video'), path.join(ROOT, 'public/assets/advent')];
const force = process.argv.includes('--force');
const CONCURRENCY = 8;

const posters = ROOTS.flatMap(dir =>
  fs
    .readdirSync(dir)
    .filter(file => file.endsWith('.webp') && !file.endsWith('-480.webp'))
    .map(file => path.join(dir, file))
);

let cursor = 0;
let written = 0;
const failures = [];

const worker = async () => {
  while (cursor < posters.length) {
    const poster = posters[cursor++];
    try {
      written += (await writePosterVariants(poster, { sharp, force })).length;
    } catch (error) {
      failures.push(`${path.relative(ROOT, poster)}: ${error.message}`);
    }
  }
};

await Promise.all(Array.from({ length: Math.min(CONCURRENCY, posters.length) }, worker));

console.log(`posters: ${posters.length}, variants written: ${written}`);
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
}
