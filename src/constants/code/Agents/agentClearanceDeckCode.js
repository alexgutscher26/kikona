import code from '@content/Agents/AgentClearanceDeck/AgentClearanceDeck.jsx?raw';
import css from '@content/Agents/AgentClearanceDeck/AgentClearanceDeck.css?raw';
import tailwind from '@tailwind/Agents/AgentClearanceDeck/AgentClearanceDeck.jsx?raw';
import tsCode from '@ts-default/Agents/AgentClearanceDeck/AgentClearanceDeck.tsx?raw';
import tsTailwind from '@ts-tailwind/Agents/AgentClearanceDeck/AgentClearanceDeck.tsx?raw';

export const agentClearanceDeck = {
  dependencies: 'None',
  usage: `import AgentClearanceDeck from './AgentClearanceDeck';

<AgentClearanceDeck
  autoPlay
  speed={1}
  cycle
  pauseOnHover
  theme="dark"
  onSequenceComplete={() => console.log('Clearance cycle finished')}
/>

// Or hand it your own requests:
<AgentClearanceDeck
  initialRequests={[
    {
      requester: 'Vault Sentinel',
      risk: 'low',
      verb: 'Inspect file',
      scope: 'env.vault.enc',
      ttl: 6,
      auto: 'approved',
      note: 'Read-only scope'
    },
    {
      requester: 'IAM Supervisor',
      risk: 'high',
      verb: 'Execute',
      scope: 'revoke-all-session-tokens',
      tail: 'on edge auth nodes',
      ttl: 7,
      auto: 'rejected',
      note: 'Above the standing risk ceiling'
    }
  ]}
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
