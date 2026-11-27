import { categoryPreviews as derived } from '../../../utils/landingPicks';

/**
 * The 404 gallery needs one preview deck per category. It is derived from the catalogue (newest
 * five per category), which guarantees every preview has real metadata and a rendered OG poster.
 * If a category ever came back empty we re-use the first valid preview rather than reading
 * `metadata.name` off `undefined`.
 */
const firstValid = () =>
  Object.values(derived)
    .map(previews => previews[0])
    .find(Boolean) ?? { name: '', video: '', poster: '' };

export const categoryPreviews = Object.fromEntries(
  Object.entries(derived).map(([category, previews]) => [category, previews.length ? previews : [firstValid()]])
);
