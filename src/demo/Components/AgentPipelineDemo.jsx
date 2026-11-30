import { useMemo } from 'react';
import { Box } from '@chakra-ui/react';

import { CodeTab, PreviewTab, TabsLayout } from '../../components/common/TabsLayout';
import useComponentProps from '../../hooks/useComponentProps';
import { ComponentPropsProvider } from '../../components/context/ComponentPropsContext';

import CodeExample from '../../components/code/CodeExample';
import PropTable from '../../components/common/Preview/PropTable';
import Customize from '../../components/common/Preview/Customize';
import PreviewSlider from '../../components/common/Preview/PreviewSlider';
import PreviewSwitch from '../../components/common/Preview/PreviewSwitch';
import PreviewSelect from '../../components/common/Preview/PreviewSelect';

import AgentPipeline from '../../content/Components/AgentPipeline/AgentPipeline';
import { agentPipeline } from '../../constants/code/Components/agentPipelineCode';

const DEFAULT_PROPS = {
  preset: 'incident',
  flow: 'success',
  cyclePresets: false,
  cycleFlows: true,
  autoPlay: true,
  speed: 1,
  travelDuration: 0.7,
  pauseOnHover: true,
  theme: 'dark'
};

const PRESET_OPTIONS = [
  { value: 'incident', label: 'Incident' },
  { value: 'codereview', label: 'Code review' }
];

const FLOW_OPTIONS = [
  { value: 'success', label: 'Success' },
  { value: 'error', label: 'Error' }
];

const THEME_OPTIONS = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' }
];

const AgentPipelineDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { preset, flow, cyclePresets, cycleFlows, autoPlay, speed, travelDuration, pauseOnHover, theme } = props;

  const propData = useMemo(
    () => [
      {
        name: 'preset',
        type: "'incident' | 'codereview'",
        default: "'incident'",
        description: 'Which workflow to run: an incident response or a code review.'
      },
      {
        name: 'flow',
        type: "'success' | 'error'",
        default: "'success'",
        description: 'How the run ends. Error routes the last agent into an approval failure.'
      },
      {
        name: 'cyclePresets',
        type: 'boolean',
        default: 'false',
        description: 'Advances to the next preset after every run.'
      },
      {
        name: 'cycleFlows',
        type: 'boolean',
        default: 'true',
        description: 'Alternates between success and error after every run.'
      },
      {
        name: 'taskTitle',
        type: 'string',
        default: 'Preset task title',
        description: 'Title of the task assigned to the agent team.'
      },
      {
        name: 'runId',
        type: 'string',
        default: 'Preset run id',
        description: 'Identifier shown in the task row, e.g. sp_7f3a.'
      },
      {
        name: 'agents',
        type: 'AgentPipelineAgent[]',
        default: 'Preset agents',
        description: 'Custom sequence of agents with a name, role, activity, events and duration.'
      },
      {
        name: 'autoPlay',
        type: 'boolean',
        default: 'true',
        description: 'Starts running as soon as it mounts. Turn it off for a still picture.'
      },
      {
        name: 'speed',
        type: 'number',
        default: '1',
        description: 'Multiplier for the whole timeline. 2 runs twice as fast.'
      },
      {
        name: 'travelDuration',
        type: 'number',
        default: '0.7',
        description: 'Seconds a handoff spends travelling between two agents.'
      },
      {
        name: 'pauseOnHover',
        type: 'boolean',
        default: 'true',
        description: 'Holds the run while the card is hovered, then resumes where it left off.'
      },
      {
        name: 'theme',
        type: "'dark' | 'light'",
        default: "'dark'",
        description: 'Card theme; follows the surrounding design tokens.'
      },
      { name: 'className', type: 'string', default: "''", description: 'Extra classes for the outer section.' },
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
            minH={620}
            display="flex"
            alignItems="center"
            justifyContent="center"
            overflow="hidden"
            px={2}
            py={6}
          >
            <AgentPipeline
              key={`${autoPlay}-${theme}`}
              preset={preset}
              flow={flow}
              cyclePresets={cyclePresets}
              cycleFlows={cycleFlows}
              autoPlay={autoPlay}
              speed={speed}
              travelDuration={travelDuration}
              pauseOnHover={pauseOnHover}
              theme={theme}
            />
          </Box>

          <Customize>
            <PreviewSelect
              title="Preset"
              options={PRESET_OPTIONS}
              value={preset}
              onChange={value => updateProp('preset', value)}
              width={140}
            />
            <PreviewSelect
              title="Flow"
              options={FLOW_OPTIONS}
              value={flow}
              onChange={value => updateProp('flow', value)}
              width={120}
            />
            <PreviewSelect
              title="Theme"
              options={THEME_OPTIONS}
              value={theme}
              onChange={value => updateProp('theme', value)}
              width={110}
            />
            <PreviewSlider
              title="Speed"
              min={0.5}
              max={2}
              step={0.1}
              value={speed}
              valueUnit="x"
              onChange={value => updateProp('speed', value)}
            />
            <PreviewSlider
              title="Travel"
              min={0.2}
              max={1.4}
              step={0.1}
              value={travelDuration}
              valueUnit="s"
              onChange={value => updateProp('travelDuration', value)}
            />
            <PreviewSwitch
              title="Cycle Presets"
              isChecked={cyclePresets}
              onChange={value => updateProp('cyclePresets', value)}
            />
            <PreviewSwitch
              title="Cycle Flows"
              isChecked={cycleFlows}
              onChange={value => updateProp('cycleFlows', value)}
            />
            <PreviewSwitch title="Auto Play" isChecked={autoPlay} onChange={value => updateProp('autoPlay', value)} />
            <PreviewSwitch
              title="Pause On Hover"
              isChecked={pauseOnHover}
              onChange={value => updateProp('pauseOnHover', value)}
            />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={agentPipeline} componentName="AgentPipeline" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default AgentPipelineDemo;
