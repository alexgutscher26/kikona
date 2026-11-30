import code from '@content/Components/AgentActivityFeed/AgentActivityFeed.jsx?raw';
import css from '@content/Components/AgentActivityFeed/AgentActivityFeed.css?raw';
import tailwind from '@tailwind/Components/AgentActivityFeed/AgentActivityFeed.jsx?raw';
import tsCode from '@ts-default/Components/AgentActivityFeed/AgentActivityFeed.tsx?raw';
import tsTailwind from '@ts-tailwind/Components/AgentActivityFeed/AgentActivityFeed.tsx?raw';

export const agentActivityFeed = {
  dependencies: 'None',
  usage: `import AgentActivityFeed from './AgentActivityFeed';

<AgentActivityFeed
  preset="general"
  autoPlay
  speed={1}
  pauseOnHover
  theme="dark"
/>

// Or the infrastructure stream, with the filters held still:
<AgentActivityFeed preset="devops" animation="inactive" autoPlay={false} />`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
