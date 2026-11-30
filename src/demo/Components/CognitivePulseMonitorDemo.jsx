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

import CognitivePulseMonitor from '../../content/Components/CognitivePulseMonitor/CognitivePulseMonitor';
import { cognitivePulseMonitor } from '../../constants/code/Components/cognitivePulseMonitorCode';

const DEFAULT_PROPS = {
  autoPlay: true,
  speed: 1,
  cycle: true,
  pauseOnHover: true,
  theme: 'dark'
};

const THEME_OPTIONS = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' }
];

const CognitivePulseMonitorDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { autoPlay, speed, cycle, pauseOnHover, theme } = props;

  const propData = useMemo(
    () => [
      {
        name: 'tasks',
        type: 'CognitiveTask[]',
        default: 'TASKS',
        description: 'Cognitive tasks to monitor, each with a title, phase label and ordered reasoning steps.'
      },
      {
        name: 'autoPlay',
        type: 'boolean',
        default: 'true',
        description: 'Runs the progress simulation. Turn it off to hold the task at its first step.'
      },
      {
        name: 'speed',
        type: 'number',
        default: '1',
        description: 'Multiplier for the sampling frequency. 2 completes an epoch twice as fast.'
      },
      {
        name: 'cycle',
        type: 'boolean',
        default: 'true',
        description: 'Moves on to the next task once an epoch completes.'
      },
      {
        name: 'pauseOnHover',
        type: 'boolean',
        default: 'true',
        description: 'Freezes the progress rail while the frame is hovered, then resumes where it left off.'
      },
      {
        name: 'theme',
        type: "'dark' | 'light'",
        default: "'dark'",
        description: 'Card theme; follows the surrounding design tokens.'
      },
      {
        name: 'onSequenceComplete',
        type: '() => void',
        default: '-',
        description: 'Called each time a full cognitive monitoring epoch reaches 100%.'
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
            <CognitivePulseMonitor
              key={`${theme}-${autoPlay}`}
              autoPlay={autoPlay}
              speed={speed}
              cycle={cycle}
              pauseOnHover={pauseOnHover}
              theme={theme}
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
            <PreviewSwitch title="Cycle" isChecked={cycle} onChange={value => updateProp('cycle', value)} />
            <PreviewSwitch
              title="Pause On Hover"
              isChecked={pauseOnHover}
              onChange={value => updateProp('pauseOnHover', value)}
            />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={cognitivePulseMonitor} componentName="CognitivePulseMonitor" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default CognitivePulseMonitorDemo;
