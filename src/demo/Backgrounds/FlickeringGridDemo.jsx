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

import FlickeringGrid from '../../content/Backgrounds/FlickeringGrid/FlickeringGrid';
import { flickeringGrid } from '../../constants/code/Backgrounds/flickeringGridCode';

const DEFAULT_PROPS = {
  squareSize: 4,
  gap: 6,
  color: '#ffffff',
  flickerChance: 0.3,
  interval: 260,
  speed: 1,
  maxOpacity: 0.5,
  opacity: 1,
  paused: false
};

const propData = [
  { name: 'squareSize', type: 'number', default: '4', description: 'Size of each square, in px.' },
  { name: 'gap', type: 'number', default: '6', description: 'Space between squares, in px.' },
  {
    name: 'color',
    type: 'string',
    default: "'currentColor'",
    description: 'Colour of the squares. Follows the inherited text colour by default.'
  },
  {
    name: 'flickerChance',
    type: 'number',
    default: '0.3',
    description: 'Share of the grid that picks a new brightness each interval, from 0 to 1.'
  },
  {
    name: 'interval',
    type: 'number',
    default: '260',
    description: 'Milliseconds between flicker steps.'
  },
  { name: 'speed', type: 'number', default: '1', description: 'How quickly squares fade toward their new brightness.' },
  { name: 'maxOpacity', type: 'number', default: '0.5', description: 'Brightest a square can flicker to.' },
  { name: 'opacity', type: 'number', default: '1', description: 'Overall opacity of the grid.' },
  { name: 'paused', type: 'boolean', default: 'false', description: 'Freezes the flicker.' },
  { name: 'dpr', type: 'number', default: 'auto', description: 'Maximum device pixel ratio, capped at 2.' },
  { name: 'className', type: 'string', default: "''", description: 'Extra class names for the container.' },
  { name: 'style', type: 'CSSProperties', default: '-', description: 'Inline styles for the container.' }
];

const FlickeringGridDemo = () => {
  const [key, forceRerender] = useForceRerender();
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { squareSize, gap, color, flickerChance, interval, speed, maxOpacity, opacity, paused } = props;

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
            <FlickeringGrid
              key={key}
              squareSize={squareSize}
              gap={gap}
              color={color}
              flickerChance={flickerChance}
              interval={interval}
              speed={speed}
              maxOpacity={maxOpacity}
              opacity={opacity}
              paused={paused}
            />
            <BackgroundContent pillText="New Background" headline="Ten thousand quiet lights" />
            <RefreshButton onClick={forceRerender} />
          </Box>

          <Customize>
            <PreviewColorPickerCustom title="Color" color={color} onChange={value => updateProp('color', value)} />
            <PreviewSlider
              title="Square Size"
              min={1}
              max={12}
              step={1}
              value={squareSize}
              valueUnit="px"
              onChange={value => updateProp('squareSize', value)}
            />
            <PreviewSlider
              title="Gap"
              min={0}
              max={20}
              step={1}
              value={gap}
              valueUnit="px"
              onChange={value => updateProp('gap', value)}
            />
            <PreviewSlider
              title="Flicker Chance"
              min={0}
              max={1}
              step={0.05}
              value={flickerChance}
              onChange={value => updateProp('flickerChance', value)}
            />
            <PreviewSlider
              title="Interval"
              min={60}
              max={1200}
              step={20}
              value={interval}
              valueUnit="ms"
              onChange={value => updateProp('interval', value)}
            />
            <PreviewSlider
              title="Speed"
              min={0.2}
              max={4}
              step={0.1}
              value={speed}
              onChange={value => updateProp('speed', value)}
            />
            <PreviewSlider
              title="Max Opacity"
              min={0.05}
              max={1}
              step={0.05}
              value={maxOpacity}
              onChange={value => updateProp('maxOpacity', value)}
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
          <CodeExample codeObject={flickeringGrid} componentName="FlickeringGrid" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default FlickeringGridDemo;
