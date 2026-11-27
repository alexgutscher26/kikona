import { CATEGORY_PREVIEW_PICKS, MARQUEE_PICKS } from '../constants/LandingPicks.js';
import { getComponentCatalog } from './catalog.js';

/**
 * Landing surfaces (the hero chip, the Features marquee and the 404 category previews) are picked
 * from the catalogue at build time instead of being hand-listed, so removing or publishing a
 * component can never leave a dead name or a missing video/OG card behind.
 *
 * `LandingPicks.js` adds optional curated overrides by manifest path. They are validated in
 * `scripts/consistency.test.js`; at runtime an unknown path is skipped and the derived newest
 * picks fill the rest, so a rename degrades instead of blanking the surface.
 */

export const displayName = item => item.meta.name.replace(/([a-z0-9])([A-Z])/g, '$1 $2');

const newestFirst = (a, b) =>
  String(b.meta.added ?? '').localeCompare(String(a.meta.added ?? '')) || a.meta.name.localeCompare(b.meta.name);

export const newestComponents = (count = 1) => [...getComponentCatalog()].sort(newestFirst).slice(0, count);

/** Curated picks first, then every other component of the category, newest first. */
const rankedFor = (category, curatedPaths = []) => {
  const catalog = getComponentCatalog();
  const byPath = new Map(catalog.map(item => [item.path, item]));
  const seen = new Set();
  const picks = [];

  for (const path of curatedPaths) {
    const item = byPath.get(path);
    if (!item || item.category !== category || seen.has(path)) continue;
    seen.add(path);
    picks.push(item);
  }

  for (const item of catalog.filter(entry => entry.category === category).sort(newestFirst)) {
    if (seen.has(item.path)) continue;
    seen.add(item.path);
    picks.push(item);
  }

  return picks;
};

/** Round-robins the curated/newest components of each category, so a marquee row never shows one category twice in a row. */
export const marqueeRows = ({ rows = 2, perRow = 8, categories = ['Backgrounds', 'Animations'] } = {}) => {
  const buckets = categories.map(category => rankedFor(category, MARQUEE_PICKS[category]));

  const interleaved = [];
  while (buckets.some(bucket => bucket.length)) {
    for (const bucket of buckets) {
      const item = bucket.shift();
      if (item) interleaved.push(item);
    }
  }

  const out = Array.from({ length: rows }, () => []);
  interleaved.slice(0, rows * perRow).forEach((item, index) => {
    out[index % rows].push({ name: displayName(item), to: item.path });
  });
  return out;
};

export const previewOf = item => ({
  name: displayName(item),
  video: item.meta.videoUrl.replace(/\.(webm|mp4)$/, ''),
  poster: `/og${item.path}.jpg`
});

/** Five curated/newest components of a category, for the 404 page's category previews. */
export const categoryPreviews = Object.fromEntries(
  [...new Set(getComponentCatalog().map(item => item.category))].map(category => {
    const previews = rankedFor(category, CATEGORY_PREVIEW_PICKS[category]).slice(0, 5).map(previewOf);
    // A category can never render with zero previews: fall back to the newest valid component.
    return [category, previews.length ? previews : newestComponents(1).map(previewOf)];
  })
);
