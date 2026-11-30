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

import PrioritySortLane from '../../content/Components/PrioritySortLane/PrioritySortLane';
import { prioritySortLane } from '../../constants/code/Components/prioritySortLaneCode';

const DEFAULT_PROPS = {
  theme: 'dark',
  autoPlay: true,
  speed: 1,
  cycle: true,
  pauseOnHover: true
};

const THEME_OPTIONS = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' }
];

const PrioritySortLaneDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { theme, autoPlay, speed, cycle, pauseOnHover } = props;

  const propData = useMemo(
    () => [
      {
        name: 'initialTasks',
        type: 'LaneTask[]',
        default: 'DEFAULT_TASKS',
        description:
          'Priority-tagged agent subgoals distributed across urgency levels, each with a title, priority (critical, high, medium, low) and pending/done status.'
      },
      {
        name: 'laneLabel',
        type: 'string',
        default: "'Engine Roadmap'",
        description: 'Name shown in the lane pill beside the green live dot.'
      },
      {
        name: 'autoPlay',
        type: 'boolean',
        default: 'true',
        description: 'Resolves the top pending task on each interval, decaying its urgency into the resolved set.'
      },
      {
        name: 'speed',
        type: 'number',
        default: '1',
        description: 'Speed multiplier for automatic priority shift intervals.'
      },
      {
        name: 'cycle',
        type: 'boolean',
        default: 'true',
        description: 'Resets the lane to its initial tasks once every pending task is sorted.'
      },
      {
        name: 'pauseOnHover',
        type: 'boolean',
        default: 'true',
        description: 'Holds the automatic rebalance while the lane is hovered.'
      },
      {
        name: 'onSequenceComplete',
        type: '() => void',
        default: '-',
        description: 'Callback fired when all pending tasks in the lane are sorted.'
      },
      { name: 'theme', type: "'dark' | 'light'", default: "'dark'", description: 'Lane theme.' },
      {
        name: 'className',
        type: 'string',
        default: "''",
        description: 'Additional classes for the outer container.'
      },
      { name: 'style', type: 'CSSProperties', default: '-', description: 'Inline styles for the outer container.' }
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
            minH={580}
            display="flex"
            alignItems="center"
            justifyContent="center"
            overflow="hidden"
            px={2}
            py={6}
          >
            <PrioritySortLane
              key={`${theme}-${autoPlay}-${cycle}`}
              theme={theme}
              autoPlay={autoPlay}
              speed={speed}
              cycle={cycle}
              pauseOnHover={pauseOnHover}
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
          <CodeExample codeObject={prioritySortLane} componentName="PrioritySortLane" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default PrioritySortLaneDemo;
