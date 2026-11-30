import code from '@content/Agents/AgentActivityFeed/AgentActivityFeed.jsx?raw';
import css from '@content/Agents/AgentActivityFeed/AgentActivityFeed.css?raw';
import tailwind from '@tailwind/Agents/AgentActivityFeed/AgentActivityFeed.jsx?raw';
import tsCode from '@ts-default/Agents/AgentActivityFeed/AgentActivityFeed.tsx?raw';
import tsTailwind from '@ts-tailwind/Agents/AgentActivityFeed/AgentActivityFeed.tsx?raw';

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
