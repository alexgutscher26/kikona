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

import AgentActivityFeed from '../../content/Components/AgentActivityFeed/AgentActivityFeed';
import { agentActivityFeed } from '../../constants/code/Components/agentActivityFeedCode';

const DEFAULT_PROPS = {
  preset: 'general',
  animation: 'active',
  autoPlay: true,
  speed: 1,
  pauseOnHover: true,
  cyclePresets: false,
  theme: 'dark'
};

const PRESET_OPTIONS = [
  { value: 'general', label: 'General' },
  { value: 'devops', label: 'DevOps' }
];

const ANIMATION_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' }
];

const THEME_OPTIONS = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' }
];

const AgentActivityFeedDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { preset, animation, autoPlay, speed, pauseOnHover, cyclePresets, theme } = props;

  const propData = useMemo(
    () => [
      {
        name: 'preset',
        type: "'general' | 'devops'",
        default: "'general'",
        description: 'Event stream to show: autonomous operations or infrastructure and edge telemetry.'
      },
      {
        name: 'animation',
        type: "'active' | 'inactive' | boolean",
        default: "'active'",
        description: 'Turns on the row entrance and status dot motion. Use "inactive" for a still feed.'
      },
      {
        name: 'autoPlay',
        type: 'boolean',
        default: 'true',
        description: 'Cycles through the status filters on its own. Turn it off to hold one filter.'
      },
      {
        name: 'speed',
        type: 'number',
        default: '1',
        description: 'Multiplier for the auto-advance delay. 2 switches filters twice as fast.'
      },
      {
        name: 'pauseOnHover',
        type: 'boolean',
        default: 'true',
        description: 'Freezes auto-advance while the pointer is over the frame, then resumes.'
      },
      {
        name: 'cyclePresets',
        type: 'boolean',
        default: 'false',
        description: 'Moves on to the next preset after the last filter instead of wrapping back to all events.'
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
            minH={560}
            display="flex"
            alignItems="center"
            justifyContent="center"
            overflow="hidden"
            px={2}
            py={6}
          >
            <AgentActivityFeed
              key={`${preset}-${theme}-${autoPlay}`}
              preset={preset}
              animation={animation}
              autoPlay={autoPlay}
              speed={speed}
              pauseOnHover={pauseOnHover}
              cyclePresets={cyclePresets}
              theme={theme}
            />
          </Box>

          <Customize>
            <PreviewSelect
              title="Preset"
              options={PRESET_OPTIONS}
              value={preset}
              onChange={value => updateProp('preset', value)}
              width={120}
            />
            <PreviewSelect
              title="Animation"
              options={ANIMATION_OPTIONS}
              value={animation}
              onChange={value => updateProp('animation', value)}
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
              max={3}
              step={0.1}
              value={speed}
              valueUnit="x"
              onChange={value => updateProp('speed', value)}
            />
            <PreviewSwitch title="Auto Play" isChecked={autoPlay} onChange={value => updateProp('autoPlay', value)} />
            <PreviewSwitch
              title="Pause On Hover"
              isChecked={pauseOnHover}
              onChange={value => updateProp('pauseOnHover', value)}
            />
            <PreviewSwitch
              title="Cycle Presets"
              isChecked={cyclePresets}
              onChange={value => updateProp('cyclePresets', value)}
            />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={agentActivityFeed} componentName="AgentActivityFeed" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default AgentActivityFeedDemo;
