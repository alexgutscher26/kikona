import code from '@content/Components/CapabilityMatrix/CapabilityMatrix.jsx?raw';
import css from '@content/Components/CapabilityMatrix/CapabilityMatrix.css?raw';
import tailwind from '@tailwind/Components/CapabilityMatrix/CapabilityMatrix.jsx?raw';
import tsCode from '@ts-default/Components/CapabilityMatrix/CapabilityMatrix.tsx?raw';
import tsTailwind from '@ts-tailwind/Components/CapabilityMatrix/CapabilityMatrix.tsx?raw';

export const capabilityMatrix = {
  dependencies: 'None',
  usage: `import CapabilityMatrix from './CapabilityMatrix';

<CapabilityMatrix
  autoPlay
  speed={1}
  cycle
  pauseOnHover
  theme="dark"
  onSequenceComplete={() => console.log('Capability audit complete')}
/>

// Or register your own tools:
<CapabilityMatrix
  initialCapabilities={[
    {
      id: 'browser',
      name: 'Headless Agent Browser',
      category: 'Search',
      risk: 'moderate',
      active: true
    },
    {
      id: 'shell',
      name: 'Sandboxed Shell',
      category: 'System',
      risk: 'high',
      active: false,
      audit: true
    }
  ]}
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
