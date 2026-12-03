import { getComponentCatalog } from './catalog.js';

export { SITE_URL, DEFAULT_DESCRIPTION, HOME_SEO } from './siteSeo.js';

export const INDEX_SEO = {
  title: 'Browse Free React Components | Kinora',
  description:
    'Browse the Kinora library of free animated React components. Find text effects, backgrounds, cards, galleries and micro interactions with live demos.',
  heading: 'Components',
  path: '/get-started/index',
  intro: ''
};

export const CATEGORY_SEO = {
  'text-animations': {
    title: 'React Text Animations — Free Components | Kinora',
    description:
      'Free React text animation components: split text, typewriter effects, rotating text, scroll reveals and more. Try live demos and customize the source.',
    heading: 'Text Animations',
    label: 'Text Animations',
    path: '/c/text-animations',
    intro: ''
  },
  animations: {
    title: 'React Animation Effects — Free Components | Kinora',
    description:
      'Explore free React animation effects for cursors, hover interactions, scroll reveals, borders and images. Customize each effect in a live demo.',
    heading: 'Animations',
    label: 'Animations',
    path: '/c/animations',
    intro: ''
  },
  components: {
    title: 'Interactive React UI Components — Free Library | Kinora',
    description:
      'Free interactive React UI components for cards, navigation, carousels and galleries. Preview each component and use the JavaScript or TypeScript source.',
    heading: 'Components',
    label: 'Components',
    path: '/c/components',
    intro: ''
  },
  backgrounds: {
    title: 'Animated React Backgrounds — Free Components | Kinora',
    description:
      'Free animated React backgrounds, including gradients, particles, grids and shader effects. Explore live previews and customize the look of your page.',
    heading: 'Backgrounds',
    label: 'Backgrounds',
    path: '/c/backgrounds',
    intro: ''
  },
  buttons: {
    title: 'Modern React Button Components — Free Library | Kinora',
    description:
      'Free modern React buttons: aurora gradients, orbiting beam borders, magnetic pull, split-slice labels and morphing loading states. Live demos and copyable source.',
    heading: 'Buttons',
    label: 'Buttons',
    path: '/c/buttons',
    intro: ''
  },
  navigation: {
    title: 'React Navigation Components — Menus, Docks and Sidebars | Kinora',
    description:
      'Free React navigation components: breadcrumbs, docks, pill menus, sidebars and staggered menus. Preview each one live and copy the JavaScript or TypeScript source.',
    heading: 'Navigation',
    label: 'Navigation',
    path: '/c/navigation',
    intro: ''
  },
  galleries: {
    title: 'React Gallery and Carousel Components | Kinora',
    description:
      'Free React gallery components: circular carousels, dome galleries, masonry walls, drift walls and image comparisons. Live demos with editable source.',
    heading: 'Galleries',
    label: 'Galleries',
    path: '/c/galleries',
    intro: ''
  },
  agents: {
    title: 'React Interfaces for AI Agents | Kinora',
    description:
      'Free React components for AI products: agent pipelines, capability matrices, voice conversations, task monitors and usage meters. Live demos and source.',
    heading: 'Agents',
    label: 'Agents',
    path: '/c/agents',
    intro: ''
  },
  pricing: {
    title: 'React Pricing Sections — Free Components | Kinora',
    description:
      'Free React pricing sections: plan cards, comparison tables, a billing toggle, a usage slider and a stacked plan deck. Live demos with JavaScript or TypeScript source.',
    heading: 'Pricing',
    label: 'Pricing',
    path: '/c/pricing',
    intro: ''
  },
  micro: {
    title: 'React Micro Interactions — Free Components | Kinora',
    description:
      'Free React micro interaction components for buttons, toggles, indicators and other interface details. Explore interactive demos and copy the source.',
    heading: 'Micro Interactions',
    label: 'Micro',
    path: '/c/micro',
    intro: ''
  }
};

const catalog = getComponentCatalog();
const componentsByPath = new Map(catalog.map(item => [item.path, item]));
const componentTypes = {
  'text-animations': 'React Text Animation',
  animations: 'React Animation Effect',
  components: 'React Component',
  backgrounds: 'React Background',
  micro: 'React Micro Interaction',
  pricing: 'React Pricing Section',
  buttons: 'React Button Component',
  navigation: 'React Navigation Component',
  galleries: 'React Gallery',
  agents: 'React Agent Interface'
};
const stopWords = new Set([
  'a',
  'an',
  'and',
  'as',
  'at',
  'by',
  'for',
  'from',
  'in',
  'into',
  'is',
  'it',
  'of',
  'on',
  'or',
  'that',
  'the',
  'to',
  'with',
  'your',
  'react',
  'component',
  'components',
  'animated',
  'animation',
  'effect',
  'effects',
  'customizable'
]);
const tokens = value =>
  new Set(
    String(value)
      .toLowerCase()
      .match(/[a-z0-9]+/g)
      ?.filter(word => word.length > 2 && !stopWords.has(word)) ?? []
  );

/** @type {[string, string[]][]} */
const EFFECT_FAMILIES = [
  [
    'cursor',
    ['cursor', 'pointer', 'trail', 'follow', 'magnet', 'splash', 'swarm', 'ghost', 'glow', 'target', 'crosshair']
  ],
  ['scroll', ['scroll', 'parallax', 'sticky', 'viewport', 'reveal']],
  ['text', ['text', 'letter', 'character', 'word', 'typewriter', 'scramble', 'decrypt', 'marquee']],
  ['gallery', ['gallery', 'carousel', 'wheel', 'dome', 'spiral', 'masonry', 'wall', 'stack']],
  ['navigation', ['nav', 'menu', 'dock', 'sidebar', 'tabs', 'stepper', 'pager']],
  ['controls', ['button', 'switch', 'toggle', 'slider', 'radio', 'checkbox', 'input', 'rating']],
  ['feedback', ['toast', 'notification', 'status', 'alert', 'chip', 'badge']],
  ['physics', ['physics', 'spring', 'bounce', 'elastic', 'jelly', 'squish', 'drag', 'throw']],
  ['cards', ['card', 'tilt', 'spotlight', 'profile', 'bento', 'glass']],
  ['background', ['background', 'shader', 'webgl', 'particle', 'grid', 'wave', 'aurora', 'gradient', 'light']],
  ['3d', ['3d', 'three', 'globe', 'cube', 'model', 'depth', 'orbit']],
  ['social', ['github', 'instagram', 'facebook', 'twitter', 'linkedin', 'avatar', 'profile']]
];

const familiesFor = item => {
  const text = `${item.name} ${item.meta.description} ${(item.meta.tags ?? []).join(' ')}`.toLowerCase();
  return new Set(
    EFFECT_FAMILIES.filter(([, words]) => words.some(word => text.includes(word))).map(([family]) => family)
  );
};

const relatedComponents = item => {
  const keywords = tokens(`${item.name} ${item.meta.description} ${(item.meta.tags ?? []).join(' ')}`);
  const families = familiesFor(item);
  return catalog
    .filter(candidate => candidate.path !== item.path && candidate.categorySlug === item.categorySlug)
    .map(candidate => {
      const candidateKeywords = tokens(
        `${candidate.name} ${candidate.meta.description} ${(candidate.meta.tags ?? []).join(' ')}`
      );
      const candidateFamilies = familiesFor(candidate);
      const familyScore = [...families].filter(family => candidateFamilies.has(family)).length;
      const keywordScore = [...keywords].filter(word => candidateKeywords.has(word)).length;
      return { candidate, score: familyScore * 100 + keywordScore };
    })
    .sort((a, b) => b.score - a.score || a.candidate.name.localeCompare(b.candidate.name))
    .slice(0, 3)
    .map(({ candidate }) => ({ name: candidate.name, path: candidate.path, description: candidate.meta.description }));
};

export const getComponentSEO = item => {
  const category = CATEGORY_SEO[item.categorySlug];
  const type = componentTypes[item.categorySlug] ?? 'React Component';
  const dateModified = (item.meta.updates ?? [])
    .map(update => update.date)
    .sort()
    .at(-1);
  return {
    title: `${item.name} — ${type} | Kinora`,
    description: `${item.meta.description} Explore the ${item.name} React demo and source code.`,
    heading: item.name,
    name: item.name,
    path: item.path,
    intro: item.meta.description,
    image: `/og/${item.categorySlug}/${item.slug}.jpg`,
    imageAlt: `${item.name}, a Kinora component`,
    category: { name: category?.label ?? item.category, path: category?.path ?? INDEX_SEO.path },
    datePublished: item.meta.added,
    dateModified,
    related: relatedComponents(item)
  };
};

export const getComponentSEOByPath = path => {
  const item = componentsByPath.get(path);
  return item ? getComponentSEO(item) : null;
};
