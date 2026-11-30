import { useMemo } from 'react';
import { Box } from '@chakra-ui/react';

import { CodeTab, PreviewTab, TabsLayout } from '../../components/common/TabsLayout';
import useComponentProps from '../../hooks/useComponentProps';
import { ComponentPropsProvider } from '../../components/context/ComponentPropsContext';

import CodeExample from '../../components/code/CodeExample';
import PropTable from '../../components/common/Preview/PropTable';
import Customize from '../../components/common/Preview/Customize';
import PreviewSwitch from '../../components/common/Preview/PreviewSwitch';
import PreviewSelect from '../../components/common/Preview/PreviewSelect';

import AgentUsageCard from '../../content/Components/AgentUsageCard/AgentUsageCard';
import { agentUsageCard } from '../../constants/code/Components/agentUsageCardCode';

const DEFAULT_PROPS = {
  theme: 'dark',
  defaultWorking: false,
  defaultExpanded: false
};

const THEME_OPTIONS = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' }
];

const AgentUsageCardDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { theme, defaultWorking, defaultExpanded } = props;

  const propData = useMemo(
    () => [
      {
        name: 'title',
        type: 'string',
        default: "'Site Reliability Agent'",
        description: 'Title of the agent or service.'
      },
      {
        name: 'description',
        type: 'string',
        default: "'Autonomous incident mitigation and cluster telemetry.'",
        description: 'Subtitle description beneath the title.'
      },
      { name: 'usedHours', type: 'number', default: '185', description: 'Number of hours consumed so far.' },
      { name: 'totalHours', type: 'number', default: '320', description: 'Total monthly quota in hours.' },
      {
        name: 'resetLabel',
        type: 'string',
        default: "'Resets in 8 days'",
        description: 'Helper text indicating when the billing quota resets.'
      },
      {
        name: 'costItems',
        type: 'AgentUsageCostItem[]',
        default: 'DEFAULT_COST_ITEMS',
        description: 'Breakdown of hourly costs per component or model, each with a name, role and hourly cost.'
      },
      {
        name: 'defaultWorking',
        type: 'boolean',
        default: 'false',
        description: 'Initial working state; the card advances consumed hours live while working.'
      },
      {
        name: 'defaultExpanded',
        type: 'boolean',
        default: 'false',
        description: 'Initial expanded state of the cost breakdown accordion.'
      },
      {
        name: 'onWorkingChange',
        type: '(working: boolean) => void',
        default: '-',
        description: 'Callback triggered when the agent is started or paused.'
      },
      { name: 'theme', type: "'dark' | 'light'", default: "'dark'", description: 'Card theme.' },
      {
        name: 'className',
        type: 'string',
        default: "''",
        description: 'Additional class name applied to the outer section.'
      },
      { name: 'style', type: 'CSSProperties', default: '-', description: 'Inline styles for the outer section.' }
    ],
    []
  );

  return (
    <ComponentPropsProvider
      randomizeProps={randomizeProps}
      props={props}
      defaultProps={DEFAULT_PROPS}
      resetProps={resetProps}
      hasChanges={hasChanges}
    >
      <TabsLayout>
        <PreviewTab>
          <Box
            className="demo-container"
            minH={560}
            display="flex"
            alignItems="center"
            justifyContent="center"
            overflow="hidden"
            px={2}
            py={6}
          >
            <AgentUsageCard
              key={`${theme}-${defaultWorking}-${defaultExpanded}`}
              theme={theme}
              defaultWorking={defaultWorking}
              defaultExpanded={defaultExpanded}
            />
          </Box>

          <Customize>
            <PreviewSelect
              title="Theme"
              options={THEME_OPTIONS}
              value={theme}
              onChange={value => updateProp('theme', value)}
              width={110}
            />
            <PreviewSwitch
              title="Working"
              isChecked={defaultWorking}
              onChange={value => updateProp('defaultWorking', value)}
            />
            <PreviewSwitch
              title="Expanded"
              isChecked={defaultExpanded}
              onChange={value => updateProp('defaultExpanded', value)}
            />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={agentUsageCard} componentName="AgentUsageCard" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default AgentUsageCardDemo;
