import { useMemo } from 'react';
import { Box, Text } from '@chakra-ui/react';

import { CodeTab, PreviewTab, TabsLayout } from '../../components/common/TabsLayout';
import Customize from '../../components/common/Preview/Customize';
import CodeExample from '../../components/code/CodeExample';
import PropTable from '../../components/common/Preview/PropTable';
import PreviewSlider from '../../components/common/Preview/PreviewSlider';
import PreviewSwitch from '../../components/common/Preview/PreviewSwitch';
import PreviewColorPickerCustom from '../../components/common/Preview/PreviewColorPickerCustom';
import RefreshButton from '../../components/common/Preview/RefreshButton';

import useComponentProps from '../../hooks/useComponentProps';
import useForceRerender from '../../hooks/useForceRerender';
import { ComponentPropsProvider } from '../../components/context/ComponentPropsContext';

import PointerHighlight from '../../content/Animations/PointerHighlight/PointerHighlight';
import { pointerHighlight } from '../../constants/code/Animations/pointerHighlightCode';

const DEFAULT_PROPS = {
  color: '#6366f1',
  strokeWidth: 2,
  radius: 10,
  padding: 8,
  duration: 900,
  pointerColor: '#6366f1',
  pointerSize: 20,
  once: true
};

const propData = [
  {
    name: 'children',
    type: 'ReactNode',
    default: '—',
    description: 'The phrase the outline is drawn around.'
  },
  {
    name: 'color',
    type: 'string',
    default: "'#6366f1'",
    description: 'Stroke colour of the rectangle.'
  },
  {
    name: 'strokeWidth',
    type: 'number',
    default: '2',
    description: 'Thickness of the outline in pixels.'
  },
  {
    name: 'radius',
    type: 'number',
    default: '10',
    description: 'Corner radius of the rectangle in pixels.'
  },
  {
    name: 'padding',
    type: 'number',
    default: '8',
    description: 'Gap between the text and the outline in pixels.'
  },
  {
    name: 'duration',
    type: 'number',
    default: '900',
    description: 'Milliseconds the outline takes to draw itself.'
  },
  {
    name: 'pointerColor',
    type: 'string',
    default: "'#6366f1'",
    description: 'Fill of the pointer icon.'
  },
  {
    name: 'pointerSize',
    type: 'number',
    default: '20',
    description: 'Size of the pointer icon in pixels.'
  },
  {
    name: 'once',
    type: 'boolean',
    default: 'true',
    description: 'Draw only the first time the phrase enters the viewport.'
  },
  { name: 'className', type: 'string', default: "''", description: 'Extra classes for the wrapping span.' },
  {
    name: 'rectangleClassName',
    type: 'string',
    default: "''",
    description: 'Extra classes for the drawn rectangle.'
  },
  { name: 'pointerClassName', type: 'string', default: "''", description: 'Extra classes for the pointer icon.' },
  { name: 'style', type: 'CSSProperties', default: '-', description: 'Inline styles merged onto the wrapping span.' }
];

const PointerHighlightDemo = () => {
  const [key, forceRerender] = useForceRerender();
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { color, strokeWidth, radius, padding, duration, pointerColor, pointerSize, once } = props;

  const highlight = useMemo(
    () => ({
      color,
      strokeWidth,
      radius,
      padding,
      duration,
      pointerColor,
      pointerSize,
      once
    }),
    [color, strokeWidth, radius, padding, duration, pointerColor, pointerSize, once]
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
            position="relative"
            className="demo-container"
            h={{ base: 400, md: 460 }}
            p={0}
            display="grid"
            placeItems="center"
            overflow="hidden"
          >
            <Box maxW="760px" px={{ base: 6, md: 10 }} textAlign="center">
              <Text
                as="span"
                display="inline-block"
                px="12px"
                py="5px"
                border="1px solid var(--border-secondary)"
                borderRadius="full"
                color="var(--text-muted)"
                fontSize="11px"
                letterSpacing="0.06em"
                textTransform="uppercase"
              >
                New · Review mode
              </Text>
              <Text
                as="h2"
                mt={7}
                fontSize={{ base: '26px', md: '40px' }}
                fontWeight={600}
                lineHeight="1.3"
                letterSpacing="-0.02em"
                color="var(--text-primary)"
              >
                Feedback that lands on the{' '}
                <PointerHighlight key={key} {...highlight}>
                  exact pixel
                </PointerHighlight>
              </Text>
              <Text
                mt={6}
                fontSize={{ base: '14px', md: '15px' }}
                lineHeight="1.6"
                color="var(--text-muted)"
                maxW="520px"
                mx="auto"
              >
                Pin comments to any element, resolve them in context, and ship without the screenshot ping-pong.
              </Text>
            </Box>
            <RefreshButton onClick={forceRerender} />
          </Box>

          <Customize>
            <PreviewColorPickerCustom title="Outline" color={color} onChange={value => updateProp('color', value)} />
            <PreviewColorPickerCustom
              title="Pointer"
              color={pointerColor}
              onChange={value => updateProp('pointerColor', value)}
            />
            <PreviewSlider
              title="Stroke"
              min={1}
              max={5}
              step={0.5}
              value={strokeWidth}
              onChange={value => updateProp('strokeWidth', value)}
            />
            <PreviewSlider
              title="Radius"
              min={0}
              max={28}
              step={1}
              value={radius}
              valueUnit="px"
              onChange={value => updateProp('radius', value)}
            />
            <PreviewSlider
              title="Padding"
              min={2}
              max={24}
              step={1}
              value={padding}
              valueUnit="px"
              onChange={value => updateProp('padding', value)}
            />
            <PreviewSlider
              title="Draw"
              min={200}
              max={2400}
              step={50}
              value={duration}
              valueUnit="ms"
              onChange={value => updateProp('duration', value)}
            />
            <PreviewSlider
              title="Pointer Size"
              min={10}
              max={40}
              step={1}
              value={pointerSize}
              valueUnit="px"
              onChange={value => updateProp('pointerSize', value)}
            />
            <PreviewSwitch title="Play Once" isChecked={once} onChange={value => updateProp('once', value)} />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={pointerHighlight} componentName="PointerHighlight" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default PointerHighlightDemo;
