import { useEffect, useMemo, useRef, useState } from 'react';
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

import DistortionWave from '../../content/Animations/DistortionWave/DistortionWave';
import { distortionWave } from '../../constants/code/Animations/distortionWaveCode';

const DEFAULT_PROPS = {
  type: 'vertical',
  palette: 'colorful',
  duration: 1.1,
  anticipation: 0.12,
  auto: true
};

const TYPE_OPTIONS = [
  { value: 'vertical', label: 'Vertical' },
  { value: 'center', label: 'Center' },
  { value: 'horizontal', label: 'Horizontal' }
];

const PALETTE_OPTIONS = [
  { value: 'colorful', label: 'Colorful' },
  { value: 'ocean', label: 'Ocean' },
  { value: 'sunset', label: 'Sunset' },
  { value: 'green', label: 'Green' },
  { value: 'mono', label: 'Mono' }
];

const CHECK = (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4">
    <path d="M5 12.5 10 17.5 19 7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const DistortionWaveDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { type, palette, duration, anticipation, auto } = props;
  const [revealed, setRevealed] = useState(false);
  const [cycle, setCycle] = useState(0);
  const sourceRef = useRef(null);

  const surface = useColorModeValue('#ffffff', '#17121f');
  const ink = useColorModeValue('#18181b', '#f4f4f5');
  const muted = useColorModeValue('#52525b', '#a1a1aa');
  const edge = useColorModeValue('rgba(24, 24, 27, 0.08)', 'rgba(255, 255, 255, 0.08)');
  const chip = useColorModeValue('#f4f4f5', '#221b2e');
  const accent = useColorModeValue('#6d4aff', '#b9a4ff');
  const accentSoft = useColorModeValue('rgba(109, 74, 255, 0.12)', 'rgba(185, 164, 255, 0.16)');

  useEffect(() => {
    if (!auto) return undefined;
    const timer = setInterval(() => setRevealed(value => !value), 2200);
    return () => clearInterval(timer);
  }, [auto, cycle, type, palette]);

  const screens = useMemo(
    () => ({
      draft: (
        <Box
          h="320px"
          w="100%"
          p={{ base: 5, md: 6 }}
          display="flex"
          flexDirection="column"
          justifyContent="space-between"
          bg={surface}
        >
          <Box>
            <Text fontSize="10px" letterSpacing="0.16em" textTransform="uppercase" color={muted}>
              Draft reply
            </Text>
            <Text fontSize="1.1rem" fontWeight={600} color={ink} mt={2}>
              Coffee next week?
            </Text>
            <Text fontSize="sm" color={muted} mt={3} lineHeight="1.65">
              Lena — Thursday after 10 or Friday morning both work for me. Whichever suits you better, I can bring the
              notes on the launch.
            </Text>
          </Box>

          <Flex gap={2}>
            <Box
              as="button"
              ref={sourceRef}
              px={4}
              py={2.5}
              borderRadius="10px"
              bg={accent}
              color="#ffffff"
              fontSize="sm"
              fontWeight={600}
              cursor="pointer"
              border="none"
              onClick={() => {
                setRevealed(true);
                setCycle(value => value + 1);
              }}
            >
              Confirm
            </Box>
            <Box
              as="button"
              px={4}
              py={2.5}
              borderRadius="10px"
              bg={chip}
              color={muted}
              fontSize="sm"
              fontWeight={500}
              cursor="pointer"
              border="1px solid"
              borderColor={edge}
            >
              Discard
            </Box>
          </Flex>
        </Box>
      ),
      sent: (
        <Box
          h="320px"
          w="100%"
          p={{ base: 5, md: 6 }}
          display="flex"
          flexDirection="column"
          alignItems="flex-start"
          justifyContent="center"
          gap={4}
          bg={surface}
        >
          <Flex align="center" justify="center" w="40px" h="40px" borderRadius="full" bg={accentSoft} color={accent}>
            {CHECK}
          </Flex>
          <Box>
            <Text fontSize="1.1rem" fontWeight={600} color={ink}>
              Reply sent
            </Text>
            <Text fontSize="sm" color={muted} mt={2} lineHeight="1.65">
              Lena has your message. The draft is archived, and you&apos;ll get a nudge if she hasn&apos;t answered by
              Thursday.
            </Text>
          </Box>
          <Text fontSize="xs" color={muted}>
            Delivered just now
          </Text>
        </Box>
      )
    }),
    [accent, accentSoft, chip, edge, ink, muted, surface]
  );

  const propData = useMemo(
    () => [
      {
        name: 'children',
        type: 'ReactNode',
        default: '-',
        description: 'The screen being replaced. It stays in normal flow, so it sizes the component.'
      },
      {
        name: 'revealedContent',
        type: 'ReactNode',
        default: '-',
        description: 'The screen the wave carries in. It is clipped to the front and stays interactive.'
      },
      {
        name: 'overlay',
        type: 'ReactNode',
        default: '-',
        description: 'Content pinned above both screens, such as the trigger that starts the wave.'
      },
      {
        name: 'revealed',
        type: 'boolean',
        default: 'false',
        description: 'Shows the incoming screen. Changing it plays the wave in either direction.'
      },
      {
        name: 'type',
        type: "'vertical' | 'horizontal' | 'center'",
        default: "'vertical'",
        description: 'Travel direction. Center sends a ring out from the source in every direction.'
      },
      {
        name: 'palette',
        type: "'colorful' | 'ocean' | 'sunset' | 'green' | 'mono'",
        default: "'colorful'",
        description: 'Colours the wave front leaves along the edge it crosses.'
      },
      {
        name: 'source',
        type: 'RefObject | { x, y, w, h }',
        default: '-',
        description:
          'Where the wave leaves from: a ref to an element, or a rect in 0–1 fractions of the box. Defaults to the edge nearest the direction.'
      },
      {
        name: 'duration',
        type: 'number',
        default: '1.1',
        description: 'Seconds for the wave to cross, in either direction.'
      },
      {
        name: 'anticipation',
        type: 'number',
        default: '0.12',
        description:
          'Fraction of the duration the outgoing screen spends leaning toward the source before the wave leaves. 0 skips the pull.'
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
      demoOnlyProps={['auto']}
    >
      <TabsLayout>
        <PreviewTab>
          <Flex
            className="demo-container"
            h={{ base: 460, md: 520 }}
            align="center"
            justify="center"
            overflow="hidden"
            px={4}
          >
            <Box w="100%" maxW="400px">
              <DistortionWave
                type={type}
                palette={palette}
                duration={duration}
                anticipation={anticipation}
                source={sourceRef}
                revealed={revealed}
                revealedContent={screens.sent}
                overlay={
                  revealed ? (
                    <Box position="absolute" top={3} right={3}>
                      <Box
                        as="button"
                        px={3}
                        py={1.5}
                        borderRadius="999px"
                        bg="rgba(255, 255, 255, 0.12)"
                        color="#ffffff"
                        fontSize="xs"
                        fontWeight={600}
                        border="none"
                        cursor="pointer"
                        backdropFilter="blur(8px)"
                        onClick={() => {
                          setRevealed(false);
                          setCycle(value => value + 1);
                        }}
                      >
                        Replay
                      </Box>
                    </Box>
                  ) : null
                }
                style={{
                  width: '100%',
                  borderRadius: 20,
                  border: `1px solid ${edge}`,
                  boxShadow: '0 24px 60px rgba(10, 6, 18, 0.35)'
                }}
              >
                {screens.draft}
              </DistortionWave>

              <Text mt={5} textAlign="center" fontSize="xs" color={muted}>
                {revealed ? 'Replay sends it back through the same wave.' : 'Confirm sends the reply through the wave.'}
              </Text>
            </Box>
          </Flex>

          <Customize>
            <PreviewSelect
              title="Type"
              options={TYPE_OPTIONS}
              value={type}
              onChange={value => updateProp('type', value)}
            />
            <PreviewSelect
              title="Palette"
              options={PALETTE_OPTIONS}
              value={palette}
              onChange={value => updateProp('palette', value)}
            />
            <PreviewSlider
              title="Duration"
              min={0.4}
              max={2.4}
              step={0.1}
              value={duration}
              valueUnit="s"
              onChange={value => updateProp('duration', value)}
            />
            <PreviewSlider
              title="Anticipation"
              min={0}
              max={0.35}
              step={0.01}
              value={anticipation}
              onChange={value => updateProp('anticipation', value)}
            />
            <PreviewSwitch title="Auto play" isChecked={auto} onChange={value => updateProp('auto', value)} />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={distortionWave} componentName="DistortionWave" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default DistortionWaveDemo;
