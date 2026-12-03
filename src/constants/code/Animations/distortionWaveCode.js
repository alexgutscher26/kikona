import code from '@content/Animations/DistortionWave/DistortionWave.jsx?raw';
import css from '@content/Animations/DistortionWave/DistortionWave.css?raw';
import tailwind from '@tailwind/Animations/DistortionWave/DistortionWave.jsx?raw';
import tsCode from '@ts-default/Animations/DistortionWave/DistortionWave.tsx?raw';
import tsTailwind from '@ts-tailwind/Animations/DistortionWave/DistortionWave.tsx?raw';

export const distortionWave = {
  dependencies: 'None',
  usage: `import DistortionWave from './DistortionWave';

<DistortionWave
  revealed={sent}
  type="vertical"
  palette="colorful"
  source={buttonRef}
  revealedContent={<Sent />}
>
  <Draft />
</DistortionWave>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
