import { collections } from './collections.js';

export const PAGE_METADATA = {
  '/get-started/introduction': {
    title: 'Introduction to Kinora | Free React Components',
    heading: 'Introduction',
    description:
      'Free, open source animated React components and backgrounds in JavaScript or TypeScript, with plain CSS or Tailwind. See what is inside, how to install it and how it works with AI.',
    intro:
      'Kinora is a free, open source library of animated React components and backgrounds that you copy into your project and make your own.'
  },
  '/get-started/design-principles': {
    title: 'Design Principles | Kinora',
    heading: 'Design Principles',
    description:
      'The ten principles behind every Kinora component: source you own, props-first APIs, four flavours, motion with restraint, explicit dependencies and a free license.',
    intro: 'Ten decisions behind every component: what we ship, what we leave out, and what you are free to change.'
  },
  '/get-started/colors': {
    title: 'Colors | Kinora',
    heading: 'Colors',
    description:
      'The Kinora colour system: brand, background, surface, text, border, code and control tokens, their light and dark values, and how to change them.',
    intro:
      'Seven token groups cover the whole interface: one file, two themes, and no colour hard-coded inside a component.'
  },
  '/get-started/theming': {
    title: 'Theming | Kinora',
    heading: 'Theming',
    description:
      'How Kinora theming works: data-theme switching with next-themes, token overrides, radius, motion, typography, custom themes and per-component theme props.',
    intro: 'One attribute for light and dark, custom properties for everything else, and no theme object to import.'
  },
  '/get-started/styling': {
    title: 'Styling | Kinora',
    heading: 'Styling',
    description:
      'How to style Kinora components: className and style, BEM classes, data-state attributes, the CSS and Tailwind flavours, dynamic variables and responsive rules.',
    intro: 'Styles are not an API you opt into. They are the file next to the component, and you can read all of it.'
  },
  '/get-started/installation': {
    title: 'Install Kinora Components | Kinora',
    heading: 'Installation',
    description:
      'Install Kinora components with the shadcn or jsrepo CLI, or copy the source. Choose JavaScript or TypeScript and CSS or Tailwind.',
    intro:
      'Every component installs as source code you own. Pull it in with one CLI command, or copy the files by hand.'
  },
  '/get-started/frameworks': {
    title: 'Use Kinora in Next.js, Vite, Remix and Astro | Kinora',
    heading: 'Frameworks',
    description:
      'Install Kinora components in Next.js App Router, Vite, Remix or React Router, and Astro islands, with the client directive, SSR and canvas caveats for each.',
    intro:
      'Components are plain React source, so the add command is the same everywhere. What changes is where the component is allowed to run.'
  },
  '/get-started/recipes': {
    title: 'React Component Recipes: Hero, Dashboard, Glass Card | Kinora',
    heading: 'Recipes',
    description:
      'Three working compositions built from Kinora components: a shader hero with a text reveal, a dashboard shell, and a glass card with a hover state.',
    intro:
      'Components are the parts. These are three combinations that already work, with the props that matter and the layout each one needs.'
  },
  '/get-started/upgrading': {
    title: 'Upgrading Kinora Components | Kinora',
    heading: 'Upgrading',
    description:
      'How to pick up component changes when you copied the source, plus the recorded change history for every component.',
    intro:
      'There is no package to bump: components are files you own. Upgrading means re-adding the current source and merging it into yours.'
  },
  '/get-started/registry': {
    title: 'Component Registry JSON Schema | Kinora',
    heading: 'Registry',
    description:
      'Kinora publishes every component as shadcn registry-item JSON: the item and index shapes, every field, and how to install components without shadcn or jsrepo.',
    intro:
      'Every component is published as JSON under /r/. The format is the shadcn registry-item schema, so the CLIs read it directly, and so can your own scripts.'
  },
  '/get-started/mcp': {
    title: 'React Component Registry MCP Setup | Kinora',
    heading: 'MCP Server',
    description:
      'Connect your coding agent to the Kinora MCP server for catalogue search, prop schemas and install commands, with the shadcn MCP server writing the files.',
    intro:
      'Connect your coding agent to the Kinora MCP server for catalogue search, prop schemas and install commands, then let shadcn write the files.'
  },
  '/get-started/agent-skills': {
    title: 'Agent Skills | Kinora for AI Assistants',
    heading: 'Agent Skills',
    description:
      'Install the Kinora agent skill so Claude Code, Cursor, OpenCode, Codex or Antigravity knows how to find, install and restyle Kinora components.',
    intro:
      'A skill is a folder an agent reads before it starts: how to install a component, which flavour to pick, and what not to break.'
  },
  '/get-started/theming-for-agents': {
    title: 'Theming for Agents | Kinora',
    heading: 'Theming for Agents',
    description:
      'Teach a coding agent to restyle Kinora globally or author a complete theme with light and dark variants, using the kinora-theming skill, with prompts and examples.',
    intro:
      'A second skill for the job that needs judgement: restyle the whole app, or author a complete theme from a description of the look.'
  },
  '/get-started/llms': {
    title: 'LLMs.txt | Kinora for AI Assistants',
    heading: 'LLMs.txt',
    description:
      'Kinora publishes an llms.txt index and a full reference for AI assistants, generated from the same metadata as the site, plus how to point Claude, Cursor or Windsurf at them.',
    intro:
      'Two plain-text files make the whole catalogue legible to an agent: an index to route the task, and a full reference with usage and props.'
  },
  '/get-started/changelog': {
    title: 'Kinora Changelog | New Components and Updates',
    heading: 'Changelog',
    description: 'Keep up with the newest additions to Kinora.',
    intro: 'Keep up with the newest additions to Kinora.'
  },
  '/get-started/faq': {
    title: 'Kinora FAQ | Variants, SSR, Licensing and Updates',
    heading: 'FAQ',
    description:
      'Answers to the questions that come up most: which variant to install, Tailwind and SSR caveats, licensing, updates and reading the catalogue as data.',
    intro:
      'Short answers to the questions that come up before and after installing. Each one points at the page that goes deeper.'
  },
  '/pages/ai-visibility': {
    title: 'AI Visibility Landing Page Template | Kinora',
    heading: 'AI Visibility',
    description:
      'A minimal light and dark landing page template for an AI visibility tool, with a dashboard hero, pricing and FAQ.',
    intro: 'A landing page template for a tool that gets brands named in ChatGPT, Claude and Google.'
  },
  '/pages/studio': {
    title: 'Design & Development Studio Template | Kinora',
    heading: 'Studio',
    description:
      'A warm, editorial landing page template for design and development studios, with selected work, services, process, packages and contact.',
    intro:
      'A landing page template for design and development studios, with a portfolio, productized packages and a contact section.'
  },
  '/showcase': {
    title: 'Kinora - Showcase',
    heading: 'Showcase',
    description: 'See how developers around the world are using Kinora components in their projects.',
    intro: 'See how developers around the world are using Kinora in their projects.'
  },
  '/sponsors': {
    title: 'Kinora - Sponsors',
    heading: 'Sponsors',
    description:
      'Sponsors keep Kinora free and open source. Meet the teams supporting the components, and see how to support the project.',
    intro:
      'Kinora is free and open source. Sponsors are what keep every component free to use, and keep new ones shipping.'
  },
  '/favorites': {
    title: 'Kinora - Favorites',
    heading: 'Favorites',
    description: 'Your saved Kinora components on this browser.',
    intro: 'Your saved Kinora components on this browser.',
    robots: 'noindex, follow'
  },
  '/kit': {
    title: 'Shared Kinora Kit | Components and Install Commands',
    heading: 'Shared kit',
    description: 'A shared Kinora kit with its components, dependencies and install commands.',
    intro: 'A shared Kinora kit with its components, dependencies and install commands.',
    robots: 'noindex, follow'
  },
  '/compare': {
    title: 'Compare Kinora Components | Props and Bundle Size',
    heading: 'Compare components',
    description:
      'Put two Kinora components side by side: the recorded preview, the props each one exposes, its tags and its demo bundle size.',
    intro:
      'Two components, side by side: the recorded preview, the props each one exposes, its tags and the size of its demo bundle.'
  },
  '/whats-new': {
    title: "What's New at Kinora | Latest Components and Updates",
    heading: "What's new",
    description: 'Components added in the last 90 days and the latest updates to existing Kinora components.',
    intro: 'Everything that landed in the last 90 days, grouped by month, with the latest component updates.'
  },
  '/collections': {
    title: 'Kinora Collections | Curated Component Sets',
    heading: 'Collections',
    description: 'Curated sets of Kinora components: a starter pack, hero-ready backgrounds and micro-interactions.',
    intro: 'Curated sets that work well together, so you do not have to start from a blank catalogue.'
  },
  ...Object.fromEntries(
    collections.map(collection => [
      `/collections/${collection.slug}`,
      {
        title: `${collection.title} | Kinora Collection`,
        heading: collection.title,
        description: collection.description,
        intro: collection.description
      }
    ])
  )
};
