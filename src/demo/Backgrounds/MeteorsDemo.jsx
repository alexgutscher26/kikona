import { Box } from '@chakra-ui/react';

import { CodeTab, PreviewTab, TabsLayout } from '../../components/common/TabsLayout';
import Customize from '../../components/common/Preview/Customize';
import CodeExample from '../../components/code/CodeExample';
import PropTable from '../../components/common/Preview/PropTable';
import PreviewSlider from '../../components/common/Preview/PreviewSlider';
import PreviewSwitch from '../../components/common/Preview/PreviewSwitch';
import PreviewColorPickerCustom from '../../components/common/Preview/PreviewColorPickerCustom';
import BackgroundContent from '../../components/common/Preview/BackgroundContent';
import RefreshButton from '../../components/common/Preview/RefreshButton';

import useForceRerender from '../../hooks/useForceRerender';
import useComponentProps from '../../hooks/useComponentProps';
import { ComponentPropsProvider } from '../../components/context/ComponentPropsContext';

import Meteors from '../../content/Backgrounds/Meteors/Meteors';
import { meteors } from '../../constants/code/Backgrounds/meteorsCode';

const DEFAULT_PROPS = {
  number: 12,
  color: '#ffffff',
  angle: 215,
  length: 120,
  size: 1,
  duration: 6,
  opacity: 1,
  paused: false
};

const propData = [
  { name: 'number', type: 'number', default: '12', description: 'How many meteor streaks fall across the frame.' },
  { name: 'color', type: 'string', default: "'#ffffff'", description: 'Colour of the streak and its glowing head.' },
  {
    name: 'angle',
    type: 'number',
    default: '215',
    description: 'Direction the meteors travel, in degrees. 180 falls straight down, 215 down and to the left.'
  },
  { name: 'length', type: 'number', default: '120', description: 'Length of the tail, in px.' },
  { name: 'size', type: 'number', default: '1', description: 'Thickness of the streak, in px.' },
  {
    name: 'duration',
    type: 'number',
    default: '6',
    description: 'Roughly how long a meteor takes to cross the frame, in seconds.'
  },
  { name: 'opacity', type: 'number', default: '1', description: 'Overall opacity of the streaks.' },
  { name: 'paused', type: 'boolean', default: 'false', description: 'Freezes the animation.' },
  { name: 'className', type: 'string', default: "''", description: 'Extra class names for the container.' },
  { name: 'style', type: 'CSSProperties', default: '-', description: 'Inline styles for the container.' }
];

const MeteorsDemo = () => {
  const [key, forceRerender] = useForceRerender();
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { number, color, angle, length, size, duration, opacity, paused } = props;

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
          <Box position="relative" className="demo-container" h={500} p={0} overflow="hidden">
            <Meteors
              key={key}
              number={number}
              color={color}
              angle={angle}
              length={length}
              size={size}
              duration={duration}
              opacity={opacity}
              paused={paused}
            />
            <BackgroundContent pillText="New Background" headline="Streaks of light across the dark" />
            <RefreshButton onClick={forceRerender} />
          </Box>

          <Customize>
            <PreviewColorPickerCustom title="Color" color={color} onChange={value => updateProp('color', value)} />
            <PreviewSlider
              title="Number"
              min={2}
              max={40}
              step={1}
              value={number}
              onChange={value => updateProp('number', value)}
            />
            <PreviewSlider
              title="Angle"
              min={120}
              max={260}
              step={1}
              value={angle}
              valueUnit="°"
              onChange={value => updateProp('angle', value)}
            />
            <PreviewSlider
              title="Length"
              min={40}
              max={360}
              step={10}
              value={length}
              valueUnit="px"
              onChange={value => updateProp('length', value)}
            />
            <PreviewSlider
              title="Size"
              min={0.5}
              max={4}
              step={0.1}
              value={size}
              valueUnit="px"
              onChange={value => updateProp('size', value)}
            />
            <PreviewSlider
              title="Duration"
              min={2}
              max={16}
              step={0.5}
              value={duration}
              valueUnit="s"
              onChange={value => updateProp('duration', value)}
            />
            <PreviewSlider
              title="Opacity"
              min={0.2}
              max={1}
              step={0.05}
              value={opacity}
              onChange={value => updateProp('opacity', value)}
            />
            <PreviewSwitch title="Paused" isChecked={paused} onChange={value => updateProp('paused', value)} />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={meteors} componentName="Meteors" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default MeteorsDemo;
