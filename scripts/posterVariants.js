import fs from 'fs';

export const POSTER_VARIANTS = [
  { suffix: '-480.webp', width: 480, format: 'webp', options: { quality: 74, effort: 5 } },
  { suffix: '.avif', width: null, format: 'avif', options: { quality: 52, effort: 4 } },
  { suffix: '-480.avif', width: 480, format: 'avif', options: { quality: 52, effort: 4 } }
];

/**
 * @param {string} poster
 * @param {{ sharp?: any, force?: boolean }} [options]
 */
export async function writePosterVariants(poster, { sharp, force = false } = {}) {
  if (!sharp) throw new Error('writePosterVariants needs a sharp instance');
  const base = poster.replace(/\.webp$/i, '');
  const sourceMtime = fs.statSync(poster).mtimeMs;
  const written = [];

  for (const variant of POSTER_VARIANTS) {
    const file = `${base}${variant.suffix}`;
    if (!force && fs.existsSync(file) && fs.statSync(file).mtimeMs >= sourceMtime) continue;
    let image = sharp(poster);
    if (variant.width) image = image.resize({ width: variant.width, withoutEnlargement: true });
    await image[variant.format](variant.options).toFile(file);
    written.push(file);
  }

  return written;
}

export function posterVariantFiles(poster) {
  const base = poster.replace(/\.webp$/i, '');
  return POSTER_VARIANTS.map(variant => `${base}${variant.suffix}`);
}
