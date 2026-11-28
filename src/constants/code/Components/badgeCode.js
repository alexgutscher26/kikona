import code from '@content/Components/Badge/Badge.jsx?raw';
import css from '@content/Components/Badge/Badge.css?raw';
import tailwind from '@tailwind/Components/Badge/Badge.jsx?raw';
import tsCode from '@ts-default/Components/Badge/Badge.tsx?raw';
import tsTailwind from '@ts-tailwind/Components/Badge/Badge.tsx?raw';

export const badge = {
  usage: `import Badge from './Badge';

<Badge variant="soft" tone="success" dot>
  Operational
</Badge>

<Badge variant="gradient" tone="brand" icon={<Sparkle />}>
  New release
</Badge>

<Badge variant="outline" tone="danger" size="sm" shape="rounded">
  Failed
</Badge>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
