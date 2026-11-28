import code from '@content/Components/Breadcrumbs/Breadcrumbs.jsx?raw';
import css from '@content/Components/Breadcrumbs/Breadcrumbs.css?raw';
import tailwind from '@tailwind/Components/Breadcrumbs/Breadcrumbs.jsx?raw';
import tsCode from '@ts-default/Components/Breadcrumbs/Breadcrumbs.tsx?raw';
import tsTailwind from '@ts-tailwind/Components/Breadcrumbs/Breadcrumbs.tsx?raw';

export const breadcrumbs = {
  usage: `import Breadcrumbs from './Breadcrumbs';

<Breadcrumbs
  items={[
    { label: 'Home', href: '/' },
    { label: 'Components', href: '/components' },
    { label: 'Badge' }
  ]}
  separator="chevron"
  variant="plain"
  size="md"
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
