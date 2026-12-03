import code from '@content/Buttons/AuroraButton/AuroraButton.jsx?raw';
import css from '@content/Buttons/AuroraButton/AuroraButton.css?raw';
import tailwind from '@tailwind/Buttons/AuroraButton/AuroraButton.jsx?raw';
import tsCode from '@ts-default/Buttons/AuroraButton/AuroraButton.tsx?raw';
import tsTailwind from '@ts-tailwind/Buttons/AuroraButton/AuroraButton.tsx?raw';

export const auroraButton = {
  dependencies: ``,
  usage: `import AuroraButton from './AuroraButton';

<AuroraButton
  size="md"
  radius={999}
  colorA="#8b5cf6"
  colorB="#22d3ee"
  colorC="#f472b6"
  baseColor="#0b0b12"
  textColor="#f8fafc"
  speed={9}
  glow
  onClick={() => generate()}
>
  Generate with Aurora
</AuroraButton>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
