import code from '@content/Components/DeployPipeline/DeployPipeline.jsx?raw';
import css from '@content/Components/DeployPipeline/DeployPipeline.css?raw';
import tailwind from '@tailwind/Components/DeployPipeline/DeployPipeline.jsx?raw';
import tsCode from '@ts-default/Components/DeployPipeline/DeployPipeline.tsx?raw';
import tsTailwind from '@ts-tailwind/Components/DeployPipeline/DeployPipeline.tsx?raw';

export const deployPipeline = {
  dependencies: 'None',
  usage: `import DeployPipeline from './DeployPipeline';

<DeployPipeline />

// Or script the stages and their pacing yourself:
<DeployPipeline
  steps={[
    {
      id: 'checkout',
      title: 'Source Code Checkout',
      duration: '12s',
      owner: { name: 'Maya Chen', role: 'Release' },
      detail: 'Cloned main@4f21c9b and restored the build cache.'
    },
    {
      id: 'build',
      title: 'Production Edge Build',
      duration: '46s',
      owner: { name: 'Rin Takahashi', role: 'Platform' },
      detail: 'Bundling 18 edge functions for the production bucket.'
    }
  ]}
  cycle={[
    { active: 0, duration: 1800 },
    { active: 1, duration: 2400 },
    { active: -1, duration: 2600 }
  ]}
  speed={1}
  pauseOnHover
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
