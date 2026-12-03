/**
 * Natural-language fallback for the docs search: "find me a dark glowing background" instead of a
 * single exact term. Strict search still runs first; these results fill in when a query reads like a
 * sentence. Matching is deliberately local and deterministic — descriptions and tags are already in
 * `searchIndex`, so no model or network call is involved.
 */
const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'any',
  'are',
  'as',
  'at',
  'be',
  'by',
  'can',
  'find',
  'for',
  'from',
  'get',
  'give',
  'i',
  'in',
  'is',
  'it',
  'like',
  'looking',
  'me',
  'my',
  'need',
  'of',
  'on',
  'or',
  'please',
  'show',
  'some',
  'something',
  'that',
  'the',
  'to',
  'want',
  'which',
  'with',
  'would'
]);

const CATEGORY_HINTS = {
  animation: 'Animations',
  animations: 'Animations',
  background: 'Backgrounds',
  backgrounds: 'Backgrounds',
  component: 'Components',
  components: 'Components',
  micro: 'Micro',
  interaction: 'Micro',
  interactions: 'Micro',
  button: 'Buttons',
  buttons: 'Buttons',
  cursor: 'Animations',
  cursors: 'Animations',
  text: 'Text Animations',
  typography: 'Text Animations',
  heading: 'Text Animations',
  headings: 'Text Animations'
};

const normalize = value => (value || '').toString().toLowerCase();
const wordsOf = value =>
  normalize(value)
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

export const isNaturalLanguageQuery = query => {
  const trimmed = normalize(query).trim();
  if (!trimmed) return false;
  if (/^(find|show|give|help|i need|i want|looking for|something|any)\b/.test(trimmed)) return true;
  return trimmed.split(/\s+/).length >= 3;
};

export const inferCategory = query => {
  for (const word of wordsOf(query)) if (CATEGORY_HINTS[word]) return CATEGORY_HINTS[word];
  return null;
};

export const keywordsOf = query => [
  ...new Set(wordsOf(query).filter(word => word.length > 1 && !STOP_WORDS.has(word)))
];

/**
 * @returns {{ item: object, score: number, reasons: string[] }[]} best matches, highest first
 */
export const rankNaturalLanguage = (items, query, limit = 8) => {
  const keywords = keywordsOf(query);
  const category = inferCategory(query);
  const phrase = normalize(query).trim();

  const ranked = [];
  for (const item of items) {
    if (category && item.categoryLabel !== category) continue;

    const title = normalize(item.title || item.name);
    const description = normalize(item.description);
    const props = (item.props || []).map(normalize);
    const tags = (item.tags || []).map(normalize);
    const reasons = [];
    let score = category ? 10 : 0;
    let matched = 0;

    if (category) reasons.push(`category:${category}`);
    if (phrase.length > 3 && (title === phrase || phrase.includes(title))) {
      score += 60;
      reasons.push('title');
    }

    for (const keyword of keywords) {
      if (title === keyword) {
        score += 40;
        matched += 1;
        reasons.push(`name:${keyword}`);
      } else if (title.includes(keyword)) {
        score += 24;
        matched += 1;
        reasons.push(`name:${keyword}`);
      } else if (tags.some(tag => tag === keyword)) {
        score += 22;
        matched += 1;
        reasons.push(`tag:${keyword}`);
      } else if (tags.some(tag => tag.includes(keyword))) {
        score += 14;
        matched += 1;
        reasons.push(`tag:${keyword}`);
      } else if (props.some(prop => prop.includes(keyword))) {
        score += 9;
        matched += 1;
        reasons.push(`prop:${keyword}`);
      } else if (description.includes(keyword)) {
        score += 5;
        matched += 1;
        reasons.push(`description:${keyword}`);
      }
    }

    if (!category && matched === 0) continue;
    if (keywords.length && matched === 0) continue;
    score -= (keywords.length - matched) * 2;
    if (matched >= Math.min(keywords.length, 2)) score += 8;

    ranked.push({ item, score, reasons: [...new Set(reasons)].slice(0, 3) });
  }

  return ranked.sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title)).slice(0, limit);
};
