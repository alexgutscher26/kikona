// Landing page templates sold as Kinora Pages.
// Only pages with status 'live' have a route; the rest render as "Soon" in the nav.
export const LANDING_PAGES = [
  {
    slug: 'ai-visibility',
    name: 'AI Visibility',
    tagline: 'Get your brand named in ChatGPT, Claude and Google.',
    meta: '10 sections · Dashboard hero',
    status: 'live'
  },
  {
    slug: 'studio',
    name: 'Studio',
    tagline: 'An editorial page for design and development studios.',
    meta: '9 sections · Work and pricing',
    status: 'live'
  },
  {
    slug: 'product-launch',
    name: 'Product launch',
    tagline: 'A one-page launch with product shots and a feature tour.',
    meta: '9 sections',
    status: 'soon'
  },
  {
    slug: 'developer-tool',
    name: 'Developer tool',
    tagline: 'Docs-first hero, install snippets and usage pricing.',
    meta: '8 sections',
    status: 'soon'
  }
];

export const landingPagePath = slug => `/pages/${slug}`;
