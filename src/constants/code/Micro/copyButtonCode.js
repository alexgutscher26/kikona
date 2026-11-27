import code from '@content/Micro/CopyButton/CopyButton.jsx?raw';
import css from '@content/Micro/CopyButton/CopyButton.css?raw';
import tailwind from '@tailwind/Micro/CopyButton/CopyButton.jsx?raw';
import tsCode from '@ts-default/Micro/CopyButton/CopyButton.tsx?raw';
import tsTailwind from '@ts-tailwind/Micro/CopyButton/CopyButton.tsx?raw';

export const copyButton = {
  dependencies: `motion`,
  usage: `import CopyButton from './CopyButton';

<CopyButton value="https://kinora.dev/invite/8f2c" />

<CopyButton
  value={shareUrl}
  label="Copy invite link"
  copiedLabel="Copied to clipboard"
  size="md"
  resetDelay={1600}
  onCopy={value => console.log('copied', value)}
/>

<CopyButton value="npm install motion" label="Copy command" size="sm" />`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
