import code from '@content/Components/UsageMeter/UsageMeter.jsx?raw';
import css from '@content/Components/UsageMeter/UsageMeter.css?raw';
import tailwind from '@tailwind/Components/UsageMeter/UsageMeter.jsx?raw';
import tsCode from '@ts-default/Components/UsageMeter/UsageMeter.tsx?raw';
import tsTailwind from '@ts-tailwind/Components/UsageMeter/UsageMeter.tsx?raw';

export const usageMeter = {
  usage: `import UsageMeter from './UsageMeter';

<UsageMeter
  label="Workspace storage"
  unit="GB"
  limit={50}
  segments={[
    { id: 'files', label: 'Files', value: 21.4 },
    { id: 'media', label: 'Media', value: 14.2 },
    { id: 'backups', label: 'Backups', value: 6.8 }
  ]}
/>

<UsageMeter
  label="API requests"
  unit="requests"
  limit={250000}
  decimals={0}
  warnAt={0.8}
  segments={[{ id: 'read', label: 'Reads', value: 184000 }, { id: 'write', label: 'Writes', value: 92000 }]}
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
