import react from '@vitejs/plugin-react';
import mdx from '@mdx-js/rollup';
import tailwindcss from '@tailwindcss/vite';
import unwrapNestedParagraphs from './scripts/mdx/unwrapNestedParagraphs.js';
import path from 'path';
import safeParser from 'postcss-safe-parser';

import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const ROUTE_CHUNK_BUDGET = 500 * 1024;
const VENDOR_CHUNK_NAMES = new Set([
  'preload',
  'react',
  'three',
  'react-three',
  'motion',
  'gsap',
  'shiki',
  'categories'
]);

const VENDOR_GROUPS = [
  {
    name: 'react',
    // Chakra shares React's CommonJS helpers; keeping it in the same chunk avoids a runtime cycle.
    test: /[\\/]node_modules[\\/](?:react|react-dom|scheduler|@chakra-ui|@ark-ui|@emotion|@zag-js)[\\/]/
  },
  { name: 'three', test: /[\\/]node_modules[\\/](three|three-stdlib)[\\/]/ },
  { name: 'react-three', test: /[\\/]node_modules[\\/]@react-three[\\/]/ },
  { name: 'motion', test: /[\\/]node_modules[\\/](motion|framer-motion)[\\/]/ },
  { name: 'gsap', test: /[\\/]node_modules[\\/](gsap|@gsap)[\\/]/ },
  { name: 'shiki', test: /[\\/]node_modules[\\/](shiki|@shikijs)[\\/]/ }
];

const vendorChunk = id => {
  const normalized = id.replace(/\\/g, '/');
  if (normalized.includes('vite/preload-helper')) return 'preload';
  if (normalized.endsWith('/src/hooks/useScrollToTop.js')) return 'preload';
  if (normalized.endsWith('/src/assets/logos/kinora-logo.svg')) return 'preload';
  if (normalized.endsWith('/src/constants/Categories.js')) return 'categories';
  return VENDOR_GROUPS.find(group => group.test.test(normalized))?.name;
};

const routeChunkBudget = () => ({
  name: 'kinora-route-chunk-budget',
  apply: 'build',
  generateBundle(_options, bundle) {
    const oversized = Object.values(bundle)
      .filter(asset => asset.type === 'chunk' && !asset.isEntry)
      .filter(asset => !VENDOR_CHUNK_NAMES.has(asset.name))
      .filter(asset => !/worker/i.test(asset.name) && !/worker/i.test(asset.fileName))
      .filter(asset => asset.code.length > ROUTE_CHUNK_BUDGET)
      .map(asset => `${asset.name} (${Math.round(asset.code.length / 1024)} KB, ${asset.fileName})`);

    if (oversized.length) {
      this.error(`Route chunk budget exceeded (${ROUTE_CHUNK_BUDGET / 1024} KB): ${oversized.join(', ')}`);
    }
  }
});

export default defineConfig({
  // MDX has to transform `.mdx` before the React plugin sees the file.
  plugins: [
    mdx({ providerImportSource: '@mdx-js/react', rehypePlugins: [unwrapNestedParagraphs] }),
    react(),
    tailwindcss(),
    routeChunkBudget()
  ],
  server: {
    // The Code tab's live sandbox loads the app from a sandboxed iframe, whose
    // origin is opaque (`null`). Vite's default localhost-only CORS allowlist
    // rejects it, so the module scripts would never load in development.
    cors: { origin: '*' },
    hmr: true,
    watch: {
      ignored: [
        '**/public/r/**',
        '**/public/og/**',
        '**/public/llms.txt',
        '**/public/llms-full.txt',
        '**/public/sitemap.xml',
        '**/public/rss.xml',
        '**/public/rss/**',
        '**/tests/.report/**',
        '**/tests/.results/**'
      ]
    }
  },
  resolve: {
    dedupe: ['react', 'react-dom'],
    alias: {
      // The reference Pro block imports its dependencies the way a consumer does, through the
      // `@/components/<Name>/<Name>` path the shadcn CLI installs to. These two entries point those
      // specifiers at this repo's own sources so the dev-only preview at /pro-pricing can render.
      // Specific keys must stay above the `@` prefix alias.
      '@/components/SpotlightCard/SpotlightCard': path.resolve(
        __dirname,
        'src/ts-tailwind/Components/SpotlightCard/SpotlightCard.tsx'
      ),
      '@/components/ShinyText/ShinyText': path.resolve(
        __dirname,
        'src/ts-tailwind/TextAnimations/ShinyText/ShinyText.tsx'
      ),
      '@': '/src',
      '@utils': path.resolve(__dirname, 'src/utils'),
      '@content': path.resolve(__dirname, 'src/content'),
      '@tailwind': path.resolve(__dirname, 'src/tailwind'),
      '@ts-default': path.resolve(__dirname, 'src/ts-default'),
      '@ts-tailwind': path.resolve(__dirname, 'src/ts-tailwind'),
      'react-virtualized': 'react-virtualized/dist/commonjs'
    }
  },
  css: {
    postcss: {
      parser: safeParser
    }
  },
  assetsInclude: ['**/*.glb'],
  build: {
    // Vendor chunks are intentionally split by family; route-specific chunks are enforced below.
    chunkSizeWarningLimit: 1024,
    rollupOptions: {
      input: {
        index: path.resolve(__dirname, 'index.html')
      },
      output: {
        manualChunks: id => vendorChunk(id)
      },
      onwarn(warning, warn) {
        if (warning.code === 'MODULE_LEVEL_DIRECTIVE' && warning.message.includes('use client')) return;
        warn(warning);
      }
    }
  }
});
