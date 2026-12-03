import code from '@content/Buttons/MorphButton/MorphButton.jsx?raw';
import css from '@content/Buttons/MorphButton/MorphButton.css?raw';
import tailwind from '@tailwind/Buttons/MorphButton/MorphButton.jsx?raw';
import tsCode from '@ts-default/Buttons/MorphButton/MorphButton.tsx?raw';
import tsTailwind from '@ts-tailwind/Buttons/MorphButton/MorphButton.tsx?raw';

export const morphButton = {
  dependencies: ``,
  usage: `import MorphButton from './MorphButton';

<MorphButton
  size="md"
  radius={999}
  background="#111118"
  textColor="#f8fafc"
  accentColor="#8b5cf6"
  loadingDuration={1600}
  successHold={1200}
  onAction={() => createProject()}
>
  Generate
</MorphButton>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
