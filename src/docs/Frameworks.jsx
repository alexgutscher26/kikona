import DocsButtonBar from './DocsButtonBar';
import CodeBlock from './CodeBlock';
import CommandList from './CommandList';
import CopyPageButton from './CopyPageButton';
import useScrollToTop from '../hooks/useScrollToTop';

const REGISTRY_CONFIG = `{
  "registries": {
    "@kinora": "https://kinora.dev/r/{name}.json"
  }
}`;

const NEXT_USAGE = `// app/page.jsx — a Server Component can render it directly
import Silk from '@/components/Silk';

export default function Page() {
  return (
    <main style={{ position: 'relative', height: '100vh' }}>
      <Silk color="#5227FF" />
    </main>
  );
}`;

const NEXT_DYNAMIC = `'use client';

import dynamic from 'next/dynamic';

const Silk = dynamic(() => import('@/components/Silk'), { ssr: false });

export default function Hero() {
  return <Silk color="#5227FF" />;
}`;

const VITE_USAGE = `import Silk from './Silk';

export default function Hero() {
  return (
    <div style={{ position: 'relative', height: '100vh' }}>
      <Silk color="#5227FF" />
    </div>
  );
}`;

const REMIX_USAGE = `import Silk from '~/components/Silk';

export default function Index() {
  return (
    <div style={{ position: 'relative', height: '100vh' }}>
      <Silk color="#5227FF" />
    </div>
  );
}`;

const ASTRO_USAGE = `---
import Silk from '../components/Silk';
---

<section style="position: relative; height: 100vh;">
  <Silk client:visible="react" color="#5227FF" />
</section>`;

const Frameworks = () => {
  useScrollToTop();

  const commands = [
    { key: 'shadcn', label: 'shadcn', command: 'npx shadcn@latest add https://kinora.dev/r/Silk-TS-TW.json' },
    { key: 'jsrepo', label: 'jsrepo', command: 'npx jsrepo@latest add https://kinora.dev/r/Silk-TS-TW' }
  ];

  return (
    <section className="docs-section">
      <div className="docs-page-header">
        <h1 className="docs-title">Frameworks</h1>
        <CopyPageButton />
      </div>

      <p className="docs-lead">
        Components are plain React source, so the add command is the same everywhere. What changes is where the
        component is allowed to run.
      </p>

      <p className="docs-paragraph dim">
        Every background and canvas component fills its parent, so the wrapper needs a height. A canvas in a parent with
        no height renders nothing, which is the most common &quot;it does not work&quot; report.
      </p>

      <h2 className="docs-section-title">The command</h2>

      <CommandList items={commands} />

      <p className="docs-paragraph">
        Swap <code>Silk</code> for any component and the suffix for your variant: <code>JS-CSS</code>,{' '}
        <code>JS-TW</code>, <code>TS-CSS</code> or <code>TS-TW</code>. With shadcn, the URL form needs no setup. The
        shorter <code>@kinora/Silk-TS-TW</code> form needs the registry in <code>components.json</code>:
      </p>

      <CodeBlock language="json" showLineNumbers>
        {REGISTRY_CONFIG}
      </CodeBlock>

      <h2 className="docs-section-title">Next.js (App Router)</h2>

      <p className="docs-paragraph">
        Every installed file starts with <code>&apos;use client&apos;;</code>, so a Server Component can import and
        render it directly. Keep that first line when you edit the file: the hooks and canvas refs need the client
        boundary, and removing it fails at build time with a Server Component error.
      </p>

      <CodeBlock language="jsx" showLineNumbers>
        {NEXT_USAGE}
      </CodeBlock>

      <ul className="docs-list">
        <li className="docs-list-item">
          Nothing renders on the server except an empty <code>&lt;canvas&gt;</code>. WebGL starts in an effect after
          hydration, so there is no mismatch to guard against.
        </li>
        <li className="docs-list-item">
          If you do want to skip the server render, <code>dynamic(..., &#123; ssr: false &#125;)</code> only works
          inside a client component in the App Router:
        </li>
      </ul>

      <CodeBlock language="jsx" showLineNumbers>
        {NEXT_DYNAMIC}
      </CodeBlock>

      <h2 className="docs-section-title">Vite</h2>

      <p className="docs-paragraph">
        There is no server render, so the component works as soon as it mounts. <code>&apos;use client&apos;;</code> is
        ignored by Vite: leave it in place so the same file still works in Next.js.
      </p>

      <CodeBlock language="jsx" showLineNumbers>
        {VITE_USAGE}
      </CodeBlock>

      <ul className="docs-list">
        <li className="docs-list-item">
          The CSS variant is two files. Keep the <code>import &apos;./Silk.css&apos;;</code> line when you move it; Vite
          bundles the stylesheet, but only if the import survives.
        </li>
        <li className="docs-list-item">
          The Tailwind variants target Tailwind v4. They use utilities that v3 does not have (<code>not-*</code>,{' '}
          <code>in-data-[...]</code>, <code>@container</code> variants), so upgrade before installing one.
        </li>
        <li className="docs-list-item">
          Adding SSR later (React Router, <code>vite-plugin-ssr</code>) does not change anything for these components,
          unless a file reads <code>window</code> outside an effect — then render it after mount.
        </li>
      </ul>

      <h2 className="docs-section-title">Remix and React Router</h2>

      <p className="docs-paragraph">
        Remix v2 and React Router v7 in framework mode both server-render the route. The component&apos;s markup is safe
        to render: the canvas only starts in <code>useEffect</code>, after hydration.{' '}
        <code>&apos;use client&apos;;</code> is inert here.
      </p>

      <CodeBlock language="jsx" showLineNumbers>
        {REMIX_USAGE}
      </CodeBlock>

      <ul className="docs-list">
        <li className="docs-list-item">
          If a hydration warning appears, the component is generating random values during render. Mount it behind a
          flag instead of changing the component: <code>const [ready, setReady] = useState(false)</code> flipped in an
          effect, then render it once <code>ready</code> is true.
        </li>
        <li className="docs-list-item">
          A file that reads <code>window</code> or <code>document</code> at module scope will throw during the server
          render. Load it on the client only — <code>&lt;ClientOnly&gt;</code> from <code>remix-utils</code> in Remix,
          or the same <code>useState</code> flag in React Router.
        </li>
        <li className="docs-list-item">
          Interactive components take callbacks as props, so keep them in the route file and pass them down; routes are
          client-hydrated in both frameworks.
        </li>
      </ul>

      <h2 className="docs-section-title">Astro islands</h2>

      <p className="docs-paragraph">
        Add the React integration first, then install the component into <code>src/components</code>:
      </p>

      <CodeBlock language="bash">npx astro add react</CodeBlock>

      <CodeBlock language="jsx" showLineNumbers>
        {ASTRO_USAGE}
      </CodeBlock>

      <ul className="docs-list">
        <li className="docs-list-item">
          <code>client:visible</code> is the right choice for a background below the fold: Astro skips hydration until
          the island scrolls into view. Use <code>client:load</code> for a hero that must start immediately.
        </li>
        <li className="docs-list-item">
          Astro still server-renders the island, which produces the wrapper and an empty canvas. If a component reads{' '}
          <code>window</code> during render, switch that island to <code>client:only=&quot;react&quot;</code> so no
          server render happens at all.
        </li>
        <li className="docs-list-item">
          Props crossing the <code>.astro</code> boundary must be serializable: strings, numbers, booleans and plain
          objects. Functions such as <code>onChange</code> cannot be passed from a <code>.astro</code> file — put the
          interactive wrapper in a <code>.jsx</code> island and pass the callback there.
        </li>
        <li className="docs-list-item">
          For Tailwind variants, use <code>@tailwindcss/vite</code> (v4) in <code>astro.config.mjs</code> so the classes
          resolve.
        </li>
      </ul>

      <DocsButtonBar
        next={{ label: 'MCP Server', route: '/get-started/mcp' }}
        previous={{ label: 'Installation', route: '/get-started/installation' }}
      />
    </section>
  );
};

export default Frameworks;
