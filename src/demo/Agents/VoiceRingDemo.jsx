import { useMemo } from 'react';
import { Box, Flex } from '@chakra-ui/react';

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

import VoiceRing from '../../content/Agents/VoiceRing/VoiceRing';
import { voiceRing } from '../../constants/code/Agents/voiceRingCode';

const DEFAULT_PROPS = {
  type: 'ring',
  state: 'listening',
  emotion: 'neutral',
  lean: 0.9,
  direction: 0,
  rings: 6,
  gap: 0.02,
  halo: 0.5,
  paused: false
};

const TYPE_OPTIONS = [
  { value: 'ring', label: 'Ring' },
  { value: 'mono', label: 'Mono' }
];

const STATE_OPTIONS = [
  { value: 'idle', label: 'Idle' },
  { value: 'listening', label: 'Listening' },
  { value: 'speaking', label: 'Speaking' },
  { value: 'processing', label: 'Processing' }
];

const EMOTION_OPTIONS = [
  { value: 'neutral', label: 'Neutral' },
  { value: 'positive', label: 'Positive' },
  { value: 'negative', label: 'Negative' }
];

const VoiceRingDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { type, state, emotion, lean, direction, rings, gap, halo, paused } = props;

  const surface = useColorModeValue('#ffffff', '#17121f');
  const ink = useColorModeValue('#18181b', '#f4f4f5');
  const muted = useColorModeValue('#52525b', '#a1a1aa');
  const edge = useColorModeValue('rgba(24, 24, 27, 0.08)', 'rgba(255, 255, 255, 0.08)');
  const chip = useColorModeValue('rgba(24, 24, 27, 0.04)', 'rgba(255, 255, 255, 0.06)');

  const propData = useMemo(
    () => [
      {
        name: 'type',
        type: "'ring' | 'mono'",
        default: "'ring'",
        description: 'Ring is the glassy spectrum; mono is two loops of grey tube that open into a globe.'
      },
      {
        name: 'state',
        type: "'idle' | 'listening' | 'speaking' | 'processing'",
        default: "'listening'",
        description: 'Idle and processing hold a low level; listening and speaking follow the voice.'
      },
      { name: 'size', type: 'number', default: '240', description: 'Width and height of the canvas in pixels.' },
      {
        name: 'level',
        type: 'number | (() => number) | null',
        default: '-',
        description: 'Voice amplitude from 0 to 1, or a getter read every frame. Leave empty for a built-in demo voice.'
      },
      {
        name: 'emotion',
        type: "'neutral' | 'positive' | 'negative'",
        default: "'neutral'",
        description: 'Colour family the light takes. Positive runs green, negative runs red and orange.'
      },
      {
        name: 'lean',
        type: 'number',
        default: '0.9',
        description: 'How far the ring leans toward the speaker, from 0 to 1. The lean follows the level.'
      },
      {
        name: 'direction',
        type: 'number',
        default: '0',
        description: 'Angle in degrees the lean points to, measured from the centre of the stage.'
      },
      {
        name: 'rings',
        type: 'number',
        default: '6',
        description: 'Concentric bands in the ring, or tube loops in mono.'
      },
      { name: 'gap', type: 'number', default: '0.02', description: 'Spacing between bands as a fraction of size.' },
      {
        name: 'halo',
        type: 'number',
        default: '0.5',
        description: 'Strength of the soft glow around the light, from 0 to 1.'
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
            h={{ base: 460, md: 540 }}
            align="center"
            justify="center"
            direction="column"
            gap={6}
            overflow="hidden"
          >
            <Flex
              align="center"
              justify="center"
              w={{ base: '300px', md: '360px' }}
              h={{ base: '300px', md: '360px' }}
              borderRadius="3xl"
              bg={surface}
              border="1px solid"
              borderColor={edge}
            >
              <VoiceRing
                type={type}
                state={state}
                emotion={emotion}
                lean={lean}
                direction={direction}
                rings={rings}
                gap={gap}
                halo={halo}
                paused={paused}
                size={288}
              />
            </Flex>

            <Flex gap={2} wrap="wrap" justify="center">
              {STATE_OPTIONS.map(option => (
                <Box
                  key={option.value}
                  as="button"
                  px={3.5}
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
              title="Emotion"
              options={EMOTION_OPTIONS}
              value={emotion}
              onChange={value => updateProp('emotion', value)}
            />
            <PreviewSlider
              title="Rings"
              min={2}
              max={10}
              step={1}
              value={rings}
              onChange={value => updateProp('rings', value)}
            />
            <PreviewSlider
              title="Gap"
              min={0}
              max={0.06}
              step={0.005}
              value={gap}
              onChange={value => updateProp('gap', value)}
            />
            <PreviewSlider
              title="Halo"
              min={0}
              max={1}
              step={0.05}
              value={halo}
              onChange={value => updateProp('halo', value)}
            />
            <PreviewSlider
              title="Lean"
              min={0}
              max={1}
              step={0.05}
              value={lean}
              onChange={value => updateProp('lean', value)}
            />
            <PreviewSlider
              title="Direction"
              min={0}
              max={360}
              step={5}
              value={direction}
              valueUnit="°"
              onChange={value => updateProp('direction', value)}
            />
            <PreviewSwitch title="Paused" isChecked={paused} onChange={value => updateProp('paused', value)} />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={voiceRing} componentName="VoiceRing" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default VoiceRingDemo;
