import code from '@content/Components/ShareSheet/ShareSheet.jsx?raw';
import css from '@content/Components/ShareSheet/ShareSheet.css?raw';
import tailwind from '@tailwind/Components/ShareSheet/ShareSheet.jsx?raw';
import tsCode from '@ts-default/Components/ShareSheet/ShareSheet.tsx?raw';
import tsTailwind from '@ts-tailwind/Components/ShareSheet/ShareSheet.tsx?raw';

export const shareSheet = {
  dependencies: `qrcode-generator`,
  usage: `import ShareSheet from './ShareSheet';

<ShareSheet
  url="https://your-site.example/story"
  title="A story worth sharing"
  variant="message"
  theme="auto"
  triggerLabel="Share"
  onShare={({ channel, url, message }) => console.log(channel, url, message)}
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
