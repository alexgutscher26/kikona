/**
 * Component tags.
 *
 * `Information.js` has a `tags` field, but almost every entry is empty, so a tag filter built on it
 * alone would show one chip. These rules read the name and description that every entry already has
 * and merge the result with the curated tags, which keeps the filter useful without hand-editing 199
 * metadata entries. Rules are intentionally conservative: a component should get a handful of tags,
 * not every word that appears in its description.
 */
const RULES = [
  { tag: 'webgl', test: /\b(webgl|shader|glsl|three\.js|three|ogl|gpu)\b/i },
  { tag: '3d', test: /\b(3d|three|perspective|tilt|depth|isometric)\b/i },
  { tag: 'canvas', test: /\b(canvas|pixels?|particles?|drawing|webgl|ogl)\b/i },
  { tag: 'cursor', test: /\b(cursor|pointer|mouse)\b/i },
  { tag: 'text', test: /\b(text|words?|letters?|font|typeface|heading|glyph|marquee)\b/i },
  { tag: 'scroll', test: /\b(scroll|parallax|sticky)\b/i },
  { tag: 'hover', test: /\bhover\b/i },
  { tag: 'click', test: /\b(click|tap|press)\b/i },
  { tag: 'drag', test: /\b(drag|swipe|fling|gesture)\b/i },
  { tag: 'image', test: /\b(images?|photos?|pictures?|gallery|posters?)\b/i },
  { tag: 'button', test: /\bbuttons?\b/i },
  { tag: 'card', test: /\b(cards?|bento|tiles?)\b/i },
  { tag: 'menu', test: /\b(menu|nav|navigation|sidebar|dock|tabs?)\b/i },
  { tag: 'loader', test: /\b(loader|loading|spinner|skeleton|progress)\b/i },
  { tag: 'background', test: /\b(background|backdrop|gradient|noise|aurora|mesh|grid|waves?)\b/i },
  { tag: 'glass', test: /\b(glass|frosted|blur|refract|prism)\b/i },
  { tag: 'accessibility', test: /\b(accessible|aria|keyboard|focus|reduced motion)\b/i }
];

export const tagsFor = meta => {
  const explicit = Array.isArray(meta?.tags)
    ? meta.tags.map(tag => String(tag).toLowerCase().trim()).filter(Boolean)
    : [];
  const haystack = `${meta?.name ?? ''} ${meta?.description ?? ''}`;
  const derived = RULES.filter(rule => rule.test.test(haystack)).map(rule => rule.tag);
  return [...new Set([...explicit, ...derived])].sort();
};

export const collectTags = items => {
  const counts = new Map();
  for (const item of items || []) {
    for (const tag of item?.tags || []) counts.set(tag, (counts.get(tag) || 0) + 1);
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
};
