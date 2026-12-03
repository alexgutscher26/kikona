import code from '@content/Buttons/BeamButton/BeamButton.jsx?raw';
import css from '@content/Buttons/BeamButton/BeamButton.css?raw';
import tailwind from '@tailwind/Buttons/BeamButton/BeamButton.jsx?raw';
import tsCode from '@ts-default/Buttons/BeamButton/BeamButton.tsx?raw';
import tsTailwind from '@ts-tailwind/Buttons/BeamButton/BeamButton.tsx?raw';

export const beamButton = {
  dependencies: ``,
  usage: `import BeamButton from './BeamButton';

<BeamButton
  size="md"
  radius={999}
  colorA="#8b5cf6"
  colorB="#22d3ee"
  background="#0b0b12"
  textColor="#f8fafc"
  speed={3.2}
  glow
  onClick={() => ship()}
>
  Ship it
</BeamButton>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
