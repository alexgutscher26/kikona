import code from '@content/Components/DeployPipeline/DeployPipeline.jsx?raw';
import css from '@content/Components/DeployPipeline/DeployPipeline.css?raw';
import tailwind from '@tailwind/Components/DeployPipeline/DeployPipeline.jsx?raw';
import tsCode from '@ts-default/Components/DeployPipeline/DeployPipeline.tsx?raw';
import tsTailwind from '@ts-tailwind/Components/DeployPipeline/DeployPipeline.tsx?raw';

export const deployPipeline = {
  dependencies: 'None',
  usage: `import DeployPipeline from './DeployPipeline';

<DeployPipeline
  title="CI/CD Pipeline Protocol"
  subtitle="Execute build and deployment stages sequentially."
  speed={900}
  autoRun
  failAt={4}
  skipAt={3}
  closable
  onClose={() => {}}
  onRetry={() => {}}
  width={460}
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
