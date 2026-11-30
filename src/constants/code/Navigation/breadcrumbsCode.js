import code from '@content/Navigation/Breadcrumbs/Breadcrumbs.jsx?raw';
import css from '@content/Navigation/Breadcrumbs/Breadcrumbs.css?raw';
import tailwind from '@tailwind/Navigation/Breadcrumbs/Breadcrumbs.jsx?raw';
import tsCode from '@ts-default/Navigation/Breadcrumbs/Breadcrumbs.tsx?raw';
import tsTailwind from '@ts-tailwind/Navigation/Breadcrumbs/Breadcrumbs.tsx?raw';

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
