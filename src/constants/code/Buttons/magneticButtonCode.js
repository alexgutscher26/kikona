import code from '@content/Buttons/MagneticButton/MagneticButton.jsx?raw';
import css from '@content/Buttons/MagneticButton/MagneticButton.css?raw';
import tailwind from '@tailwind/Buttons/MagneticButton/MagneticButton.jsx?raw';
import tsCode from '@ts-default/Buttons/MagneticButton/MagneticButton.tsx?raw';
import tsTailwind from '@ts-tailwind/Buttons/MagneticButton/MagneticButton.tsx?raw';

export const magneticButton = {
  dependencies: ``,
  usage: `import MagneticButton from './MagneticButton';

<MagneticButton
  size="md"
  radius={14}
  strength={18}
  background="#f8fafc"
  textColor="#0b0b12"
  hoverBackground="#ffffff"
  onClick={() => open()}
>
  Pull me closer
</MagneticButton>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
