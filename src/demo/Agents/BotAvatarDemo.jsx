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
import PreviewColorPickerCustom from '../../components/common/Preview/PreviewColorPickerCustom';

import BotAvatar from '../../content/Agents/BotAvatar/BotAvatar';
import { botAvatar } from '../../constants/code/Agents/botAvatarCode';

// Mirrors the component's TYPES list; the demo grid needs the names in render order.
const BOT_TYPES = [
  'clover',
  'flower',
  'star',
  'ghost',
  'mech',
  'circle',
  'hexagon',
  'square',
  'triangle',
  'blob',
  'drop',
  'droid',
  'alien',
  'cat',
  'cloud',
  'pill',
  'pebble',
  'puddle'
];

const TYPE_OPTIONS = BOT_TYPES.map(value => ({ value, label: value[0].toUpperCase() + value.slice(1) }));

const STATE_OPTIONS = [
  { value: 'idle', label: 'Idle' },
  { value: 'working', label: 'Working' },
  { value: 'sleeping', label: 'Sleeping' }
];

const SIZE_OPTIONS = [
  { value: '32', label: '32px' },
  { value: '64', label: '64px' },
  { value: '96', label: '96px' },
  { value: '128', label: '128px' }
];

const SHADING_OPTIONS = [
  { value: 'fabric', label: 'Fabric' },
  { value: 'plastic', label: 'Plastic' },
  { value: 'flat', label: 'Flat' }
];

const AGENTS = {
  idle: { name: 'Inbox manager', note: 'Inbox at zero, 5 drafts parked' },
  working: { name: 'Talent scout', note: '3 intros drafted in your voice' },
  sleeping: { name: 'Night shift', note: 'Back at 9:00' }
};

const DEFAULT_PROPS = {
  type: 'clover',
  state: 'idle',
  size: 128,
  color: '#c6b5ff',
  shading: 'fabric',
  speed: 1,
  paused: false
};

const BotAvatarDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { type, state, size, color, shading, speed, paused } = props;

  const accent = useColorModeValue('#6d4aff', '#b9a4ff');
  const edge = useColorModeValue('rgba(24, 24, 27, 0.1)', 'rgba(255, 255, 255, 0.1)');
  const strip = useColorModeValue('rgba(24, 24, 27, 0.04)', 'rgba(255, 255, 255, 0.05)');
  const stage = useColorModeValue('#ffffff', '#17121f');
  const stageEdge = useColorModeValue('rgba(24, 24, 27, 0.08)', 'rgba(255, 255, 255, 0.08)');
  const ink = useColorModeValue('#18181b', '#f4f4f5');
  const muted = useColorModeValue('#52525b', '#a1a1aa');

  const agent = AGENTS[state] ?? AGENTS.idle;

  const propData = useMemo(
    () => [
      {
        name: 'type',
        type: "'clover' | 'flower' | …",
        default: "'clover'",
        description: 'Silhouette of the bot: one of eighteen shapes from clover to puddle.'
      },
      {
        name: 'state',
        type: "'idle' | 'working' | 'sleeping'",
        default: "'idle'",
        description: 'Idle looks around and blinks, working hops, sleeping dozes off with floating z’s.'
      },
      { name: 'size', type: 'number', default: '96', description: 'Rendered size in pixels, square.' },
      { name: 'color', type: 'string', default: "'#c6b5ff'", description: 'Plush colour; shading is derived from it.' },
      {
        name: 'shading',
        type: "'fabric' | 'plastic' | 'flat'",
        default: "'fabric'",
        description: 'Fabric adds a fuzzy felt edge, plastic a crisp gloss, flat a solid fill.'
      },
      { name: 'speed', type: 'number', default: '1', description: 'Animation speed multiplier.' },
      { name: 'paused', type: 'boolean', default: 'false', description: 'Freezes the bot on a single frame.' },
      { name: 'className', type: 'string', default: "''", description: 'Extra classes for the wrapper.' }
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
            h={{ base: 460, md: 540 }}
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            gap={{ base: 6, md: 8 }}
            overflow="hidden"
          >
            <Flex
              direction="column"
              alignItems="center"
              gap={4}
              px={{ base: 8, md: 12 }}
              py={{ base: 5, md: 6 }}
              bg={stage}
              border="1px solid"
              borderColor={stageEdge}
              borderRadius="2xl"
            >
              <BotAvatar
                type={type}
                state={state}
                size={size}
                color={color}
                shading={shading}
                speed={speed}
                paused={paused}
              />
              <Box textAlign="center">
                <Text fontSize="md" fontWeight={600} color={ink}>
                  {agent.name}
                </Text>
                <Text fontSize="sm" color={muted} mt={0.5}>
                  {agent.note}
                </Text>
              </Box>
            </Flex>

            <Flex gap={2} wrap="wrap" justifyContent="center" maxW="560px">
              {BOT_TYPES.map(item => (
                <Box
                  key={item}
                  as="button"
                  type="button"
                  onClick={() => updateProp('type', item)}
                  aria-label={item}
                  aria-pressed={item === type}
                  p={1}
                  lineHeight={0}
                  borderRadius="xl"
                  border="1px solid"
                  borderColor={item === type ? accent : edge}
                  bg={item === type ? strip : 'transparent'}
                  cursor="pointer"
                >
                  <BotAvatar type={item} state="idle" size={32} color={color} shading={shading} paused />
                </Box>
              ))}
            </Flex>
          </Box>

          <Customize>
            <PreviewSelect
              title="Type"
              options={TYPE_OPTIONS}
              value={type}
              onChange={value => updateProp('type', value)}
            />
            <PreviewSelect
              title="State"
              options={STATE_OPTIONS}
              value={state}
              onChange={value => updateProp('state', value)}
            />
            <PreviewSelect
              title="Size"
              options={SIZE_OPTIONS}
              value={String(size)}
              onChange={value => updateProp('size', Number(value))}
            />
            <PreviewSelect
              title="Shading"
              options={SHADING_OPTIONS}
              value={shading}
              onChange={value => updateProp('shading', value)}
            />
            <PreviewColorPickerCustom title="Color" color={color} onChange={value => updateProp('color', value)} />
            <PreviewSlider
              title="Speed"
              min={0.25}
              max={3}
              step={0.25}
              value={speed}
              valueUnit="×"
              onChange={value => updateProp('speed', value)}
            />
            <PreviewSwitch title="Paused" isChecked={paused} onChange={value => updateProp('paused', value)} />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={botAvatar} componentName="BotAvatar" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default BotAvatarDemo;
