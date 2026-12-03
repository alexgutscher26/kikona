import { useMemo } from 'react';
import { Box, Flex, Text } from '@chakra-ui/react';

import { CodeTab, PreviewTab, TabsLayout } from '../../components/common/TabsLayout';
import useComponentProps from '../../hooks/useComponentProps';
import { ComponentPropsProvider } from '../../components/context/ComponentPropsContext';
import { useColorModeValue } from '../../components/setup/color-mode';
import CodeExample from '../../components/code/CodeExample';
import PropTable from '../../components/common/Preview/PropTable';
import Customize from '../../components/common/Preview/Customize';
import PreviewSlider from '../../components/common/Preview/PreviewSlider';
import PreviewSwitch from '../../components/common/Preview/PreviewSwitch';
import PreviewSelect from '../../components/common/Preview/PreviewSelect';

import ThinkingOrbs from '../../content/Agents/ThinkingOrbs/ThinkingOrbs';
import { thinkingOrbs } from '../../constants/code/Agents/thinkingOrbsCode';

const DEFAULT_PROPS = {
  state: 'working',
  speed: 1,
  dots: 207,
  dotSize: 1,
  paused: false
};

const STATE_OPTIONS = [
  { value: 'working', label: 'Working' },
  { value: 'searching', label: 'Searching' },
  { value: 'solving', label: 'Solving' },
  { value: 'listening', label: 'Listening' },
  { value: 'connecting', label: 'Connecting' },
  { value: 'composing', label: 'Composing' },
  { value: 'breathing', label: 'Breathing' },
  { value: 'weaving', label: 'Weaving' },
  { value: 'shaping', label: 'Shaping' }
];

const STATUS = {
  working: 'Working…',
  searching: 'Searching…',
  solving: 'Solving…',
  listening: 'Agent listening…',
  connecting: 'Connecting…',
  composing: 'Thinking…',
  breathing: 'Thinking…',
  weaving: 'Agent planning…',
  shaping: 'Agent shaping…'
};

const ThinkingOrbsDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { state, speed, dots, dotSize, paused } = props;

  const ink = useColorModeValue('#18181b', '#f4f4f5');
  const muted = useColorModeValue('#52525b', '#a1a1aa');
  const surface = useColorModeValue('#ffffff', '#17121f');
  const edge = useColorModeValue('rgba(24, 24, 27, 0.08)', 'rgba(255, 255, 255, 0.08)');
  const chip = useColorModeValue('rgba(24, 24, 27, 0.04)', 'rgba(255, 255, 255, 0.06)');

  const propData = useMemo(
    () => [
      {
        name: 'state',
        type: "'working' | 'searching' | 'solving' | 'listening' | 'connecting' | 'composing' | 'breathing' | 'weaving' | 'shaping'",
        default: "'working'",
        description:
          'Which thought the dots act out: wheels that orbit, a scanning globe, a turning patch sphere, a breathing wave, a linked web, a rippling band, an opening ring, twisting strands or a drifting skin.'
      },
      { name: 'size', type: 'number', default: '64', description: 'Width and height of the orb in pixels.' },
      { name: 'speed', type: 'number', default: '1', description: 'Multiplier for the animation speed.' },
      { name: 'dots', type: 'number', default: '207', description: 'How many dots the orb is built from.' },
      { name: 'dotSize', type: 'number', default: '1', description: 'Size multiplier for every dot.' },
      {
        name: 'color',
        type: 'string',
        default: "''",
        description: 'Dot colour. Empty inherits the current text colour, so it follows the theme.'
      },
      { name: 'paused', type: 'boolean', default: 'false', description: 'Freezes the animation on the current frame.' },
      { name: 'className', type: 'string', default: '""', description: 'Extra classes for the wrapper.' },
      { name: 'style', type: 'CSSProperties', default: '-', description: 'Inline styles for the wrapper.' }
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
          <Flex
            className="demo-container"
            h={{ base: 500, md: 560 }}
            align="center"
            justify="center"
            direction="column"
            gap={7}
            overflow="hidden"
          >
            <Flex
              w={{ base: '280px', md: '320px' }}
              h={{ base: '260px', md: '300px' }}
              align="center"
              justify="center"
              direction="column"
              gap={5}
              borderRadius="3xl"
              bg={surface}
              border="1px solid"
              borderColor={edge}
            >
              <ThinkingOrbs
                state={state}
                size={128}
                speed={speed}
                dots={dots}
                dotSize={dotSize}
                paused={paused}
                color={ink}
              />
              <Text fontSize="sm" fontWeight={500} color={muted}>
                {STATUS[state]}
              </Text>
            </Flex>

            <Flex gap={2} wrap="wrap" justify="center" maxW="520px">
              {STATE_OPTIONS.map(option => (
                <Box
                  key={option.value}
                  as="button"
                  px={3}
                  py={1.5}
                  borderRadius="999px"
                  border="1px solid"
                  borderColor={state === option.value ? 'transparent' : edge}
                  bg={state === option.value ? ink : chip}
                  color={state === option.value ? surface : muted}
                  fontSize="xs"
                  fontWeight={600}
                  cursor="pointer"
                  onClick={() => updateProp('state', option.value)}
                >
                  {option.label}
                </Box>
              ))}
            </Flex>
          </Flex>

          <Customize>
            <PreviewSelect
              title="State"
              options={STATE_OPTIONS}
              value={state}
              onChange={value => updateProp('state', value)}
            />
            <PreviewSlider
              title="Speed"
              min={0.3}
              max={2.5}
              step={0.1}
              value={speed}
              onChange={value => updateProp('speed', value)}
            />
            <PreviewSlider
              title="Dots"
              min={60}
              max={320}
              step={1}
              value={dots}
              onChange={value => updateProp('dots', value)}
            />
            <PreviewSlider
              title="Dot size"
              min={0.5}
              max={1.8}
              step={0.05}
              value={dotSize}
              onChange={value => updateProp('dotSize', value)}
            />
            <PreviewSwitch title="Paused" isChecked={paused} onChange={value => updateProp('paused', value)} />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={thinkingOrbs} componentName="ThinkingOrbs" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default ThinkingOrbsDemo;
