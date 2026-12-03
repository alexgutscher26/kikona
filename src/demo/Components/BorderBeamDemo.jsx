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
import PreviewColorPickerCustom from '../../components/common/Preview/PreviewColorPickerCustom';

import BorderBeam from '../../content/Components/BorderBeam/BorderBeam';
import { borderBeam } from '../../constants/code/Components/borderBeamCode';

const DEFAULT_PROPS = {
  active: true,
  size: 'line',
  variant: 'rotate',
  duration: 6,
  borderRadius: 16,
  glow: true
};

const SIZE_OPTIONS = [
  { value: 'line', label: 'Line' },
  { value: 'small', label: 'Small' },
  { value: 'large', label: 'Large' }
];

const VARIANT_OPTIONS = [
  { value: 'rotate', label: 'Rotate' },
  { value: 'pulse', label: 'Pulse' }
];

const DEFAULT_COLORS = ['#b46bff', '#66d9ff', '#ff8ec9'];

const BorderBeamDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { active, size, variant, duration, borderRadius, glow } = props;
  const [colors, setColors] = useState(DEFAULT_COLORS);

  const surface = useColorModeValue('#ffffff', '#17121f');
  const pill = useColorModeValue('#f4f4f5', '#1f1929');
  const ink = useColorModeValue('#18181b', '#f4f4f5');
  const muted = useColorModeValue('#52525b', '#a1a1aa');
  const edge = useColorModeValue('rgba(24, 24, 27, 0.08)', 'rgba(255, 255, 255, 0.08)');

  const updateColor = (index, value) => {
    const next = [...colors];
    next[index] = value;
    setColors(next);
  };

  const propData = useMemo(
    () => [
      { name: 'children', type: 'ReactNode', default: '-', description: 'The card, panel or button the beam wraps.' },
      { name: 'className', type: 'string', default: '""', description: 'Extra classes for the wrapper.' },
      {
        name: 'active',
        type: 'boolean',
        default: 'true',
        description: 'Pauses the animation in place when turned off.'
      },
      {
        name: 'size',
        type: "'line' | 'small' | 'large'",
        default: "'line'",
        description: 'Width of the lit border in px (1, 1.5 or 3).'
      },
      {
        name: 'variant',
        type: "'rotate' | 'pulse'",
        default: "'rotate'",
        description: 'Rotate circles the arc; pulse fades the whole border in and out.'
      },
      {
        name: 'colors',
        type: 'string[]',
        default: '[...]',
        description: 'Colours the arc runs through, spread along its length.'
      },
      { name: 'duration', type: 'number', default: '6', description: 'Seconds for one full turn of the arc.' },
      {
        name: 'borderRadius',
        type: 'number',
        default: '16',
        description: 'Corner radius in px; match the content so the ring hugs its corners.'
      },
      {
        name: 'glow',
        type: 'boolean',
        default: 'true',
        description: 'Adds the soft light that bleeds just outside the border.'
      }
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
            h={{ base: 440, md: 520 }}
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            gap={{ base: 7, md: 9 }}
            overflow="hidden"
          >
            <BorderBeam
              size={size}
              variant={variant}
              duration={duration}
              borderRadius={borderRadius}
              glow={glow}
              active={active}
              colors={colors}
            >
              <Box
                px={{ base: 6, md: 8 }}
                py={{ base: 6, md: 7 }}
                maxW="420px"
                bg={surface}
                border="1px solid"
                borderColor={edge}
                borderRadius="inherit"
              >
                <Text fontSize="10px" letterSpacing="0.18em" textTransform="uppercase" color={muted}>
                  Kinora
                </Text>
                <Text fontSize={{ base: '1.05rem', md: '1.25rem' }} fontWeight={600} color={ink} mt={2}>
                  Light on the edge
                </Text>
                <Text fontSize="sm" color={muted} mt={2} lineHeight="1.6">
                  A comet of colour that rides whatever border it wraps — card, panel or button, at any size.
                </Text>
              </Box>
            </BorderBeam>

            <Flex gap={4} wrap="wrap" justifyContent="center">
              <BorderBeam
                size={size}
                variant={variant}
                duration={duration}
                borderRadius={999}
                glow={glow}
                active={active}
                colors={colors}
              >
                <Box
                  as="button"
                  px={6}
                  py={2.5}
                  bg={pill}
                  border="1px solid"
                  borderColor={edge}
                  borderRadius="inherit"
                  color={ink}
                  fontSize="sm"
                  fontWeight={500}
                  cursor="pointer"
                >
                  Get started
                </Box>
              </BorderBeam>

              <BorderBeam
                size={size}
                variant={variant}
                duration={duration}
                borderRadius={12}
                glow={glow}
                active={active}
                colors={colors}
              >
                <Box
                  px={5}
                  py={2.5}
                  bg={surface}
                  border="1px solid"
                  borderColor={edge}
                  borderRadius="inherit"
                  color={muted}
                  fontSize="sm"
                  display="flex"
                  alignItems="center"
                  gap={2}
                >
                  Any aspect ratio
                </Box>
              </BorderBeam>
            </Flex>
          </Box>

          <Customize>
            <PreviewSelect
              title="Size"
              options={SIZE_OPTIONS}
              value={size}
              onChange={value => updateProp('size', value)}
            />
            <PreviewSelect
              title="Motion"
              options={VARIANT_OPTIONS}
              value={variant}
              onChange={value => updateProp('variant', value)}
            />
            <PreviewSlider
              title="Duration"
              min={1}
              max={12}
              step={0.5}
              value={duration}
              valueUnit="s"
              onChange={value => updateProp('duration', value)}
            />
            <PreviewSlider
              title="Radius"
              min={0}
              max={32}
              step={1}
              value={borderRadius}
              valueUnit="px"
              onChange={value => updateProp('borderRadius', value)}
            />
            <PreviewSwitch title="Glow" isChecked={glow} onChange={value => updateProp('glow', value)} />
            <PreviewSwitch title="Active" isChecked={active} onChange={value => updateProp('active', value)} />
            <Flex gap={2} wrap="wrap" mt={4}>
              {colors.map((color, index) => (
                <PreviewColorPickerCustom
                  key={index}
                  title={`Color ${index + 1}`}
                  color={color}
                  onChange={value => updateColor(index, value)}
                />
              ))}
            </Flex>
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={borderBeam} componentName="BorderBeam" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default BorderBeamDemo;
