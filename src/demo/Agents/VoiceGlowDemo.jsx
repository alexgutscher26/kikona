import { useMemo, useState } from 'react';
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

import VoiceGlow from '../../content/Agents/VoiceGlow/VoiceGlow';
import { voiceGlow } from '../../constants/code/Agents/voiceGlowCode';

const DEFAULT_PROPS = {
  state: 'listening',
  palette: 'colorful',
  reach: 170,
  bend: 22,
  paused: false
};

const STATE_OPTIONS = [
  { value: 'idle', label: 'Idle' },
  { value: 'listening', label: 'Listening' },
  { value: 'processing', label: 'Processing' }
];

const PALETTE_OPTIONS = [
  { value: 'colorful', label: 'Colorful' },
  { value: 'ocean', label: 'Ocean' },
  { value: 'sunset', label: 'Sunset' },
  { value: 'mono', label: 'Mono' }
];

const VoiceGlowDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { state, palette, reach, bend, paused } = props;

  const [manual, setManual] = useState(false);
  const [level, setLevel] = useState(0.64);

  const ink = useColorModeValue('#18181b', '#f4f4f5');
  const muted = useColorModeValue('#52525b', '#a1a1aa');
  const surface = useColorModeValue('#ffffff', '#17121f');
  const stage = useColorModeValue('#f4f1f8', '#0d0a13');
  const edge = useColorModeValue('rgba(24, 24, 27, 0.1)', 'rgba(255, 255, 255, 0.1)');
  const chip = useColorModeValue('rgba(24, 24, 27, 0.04)', 'rgba(255, 255, 255, 0.06)');
  const glass = useColorModeValue('rgba(255, 255, 255, 0.62)', 'rgba(23, 18, 31, 0.42)');

  const propData = useMemo(
    () => [
      {
        name: 'state',
        type: "'idle' | 'listening' | 'processing'",
        default: "'listening'",
        description:
          'Idle holds a low glow, listening follows the voice and processing eases the light down while it sweeps side to side.'
      },
      {
        name: 'level',
        type: 'number | (() => number) | null',
        default: '-',
        description: 'Voice amplitude from 0 to 1, or a getter read every frame. Leave empty for a built-in demo voice.'
      },
      {
        name: 'palette',
        type: "'colorful' | 'ocean' | 'sunset' | 'mono'",
        default: "'colorful'",
        description: 'Colour family of the light, from a five-colour aurora to a quiet silver.'
      },
      {
        name: 'reach',
        type: 'number',
        default: '112',
        description: 'How far the glow rises above the bottom edge at full level, in pixels.'
      },
      {
        name: 'bend',
        type: 'number',
        default: '26',
        description: 'How much the middle of the glow lifts into an arc, in pixels.'
      },
      { name: 'paused', type: 'boolean', default: 'false', description: 'Freezes the animation on the current frame.' },
      {
        name: 'children',
        type: 'ReactNode',
        default: '-',
        description: 'The input, pill or screen the glow sits behind.'
      },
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
            h={{ base: 500, md: 580 }}
            align="center"
            justify="center"
            direction="column"
            gap={10}
            px={6}
            overflow="hidden"
            bg={stage}
          >
            <Flex direction="column" align="center" gap={1}>
              <Text fontSize={{ base: 'xl', md: '2xl' }} fontWeight={600} color={ink}>
                How can I help you?
              </Text>
              <Text fontSize="sm" color={muted}>
                Say it out loud, or type.
              </Text>
            </Flex>

            <Flex direction="column" w={{ base: '300px', md: '400px' }} gap={4}>
              <VoiceGlow
                className="w-full"
                state={state}
                palette={palette}
                reach={reach}
                bend={bend}
                paused={paused}
                level={manual ? level : null}
              >
                <Flex
                  h="64px"
                  align="center"
                  gap={3}
                  px={4}
                  borderRadius="2xl"
                  border="1px solid"
                  borderColor={edge}
                  bg={glass}
                  backdropFilter="blur(18px) saturate(1.25)"
                  boxShadow="0 20px 45px rgba(0, 0, 0, 0.22)"
                >
                  <Text flex="1" fontSize="sm" color={muted}>
                    Message Kinora…
                  </Text>
                  <Flex
                    as="button"
                    type="button"
                    align="center"
                    justify="center"
                    w="36px"
                    h="36px"
                    flex="none"
                    borderRadius="full"
                    bg={ink}
                    color={surface}
                    aria-label="Speak"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <rect x="9" y="2.5" width="6" height="11" rx="3" fill="currentColor" />
                      <path
                        d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>
                  </Flex>
                </Flex>
              </VoiceGlow>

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

              <Text fontSize="xs" color={muted} textAlign="center">
                {manual ? 'Level driven by the slider.' : 'A demo voice drives the level.'}
              </Text>
            </Flex>
          </Flex>

          <Customize>
            <PreviewSelect
              title="State"
              options={STATE_OPTIONS}
              value={state}
              onChange={value => updateProp('state', value)}
            />
            <PreviewSelect
              title="Palette"
              options={PALETTE_OPTIONS}
              value={palette}
              onChange={value => updateProp('palette', value)}
            />
            <PreviewSlider
              title="Reach"
              min={48}
              max={220}
              step={4}
              value={reach}
              onChange={value => updateProp('reach', value)}
            />
            <PreviewSlider
              title="Bend"
              min={0}
              max={64}
              step={2}
              value={bend}
              onChange={value => updateProp('bend', value)}
            />
            <PreviewSwitch title="Manual level" isChecked={manual} onChange={setManual} />
            {manual ? (
              <PreviewSlider title="Level" min={0} max={1} step={0.02} value={level} onChange={setLevel} />
            ) : null}
            <PreviewSwitch title="Paused" isChecked={paused} onChange={value => updateProp('paused', value)} />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={voiceGlow} componentName="VoiceGlow" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default VoiceGlowDemo;
