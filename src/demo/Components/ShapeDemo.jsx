import { useEffect, useMemo, useRef, useState } from 'react';
import { Box } from '@chakra-ui/react';

import { CodeTab, PreviewTab, TabsLayout } from '../../components/common/TabsLayout';
import useComponentProps from '../../hooks/useComponentProps';
import { ComponentPropsProvider } from '../../components/context/ComponentPropsContext';

import CodeExample from '../../components/code/CodeExample';
import PropTable from '../../components/common/Preview/PropTable';
import Customize from '../../components/common/Preview/Customize';
import PreviewColorPicker from '../../components/common/Preview/PreviewColorPicker';
import PreviewSelect from '../../components/common/Preview/PreviewSelect';
import PreviewSlider from '../../components/common/Preview/PreviewSlider';
import PreviewSwitch from '../../components/common/Preview/PreviewSwitch';

import Shape from '../../content/Components/Shape/Shape';
import { shape } from '../../constants/code/Components/shapeCode';

const DEFAULT_PROPS = {
  name: 'blob',
  size: 220,
  variant: 'solid',
  color: '#a855f7',
  accent: '#38bdf8',
  rotate: 0,
  animate: 'breathe',
  speed: 6,
  strokeWidth: 2
};

const CONTOURS = [
  'blob',
  'squircle',
  'flower',
  'star',
  'capsule',
  'arch',
  'pebble',
  'wave',
  'shield',
  'leaf',
  'gear',
  'hexagon'
];

const VARIANT_OPTIONS = [
  { value: 'solid', label: 'Solid' },
  { value: 'outline', label: 'Outline' },
  { value: 'gradient', label: 'Gradient' }
];

const ShapeDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { name, size, variant, color, accent, rotate, animate, speed, strokeWidth } = props;

  const stageRef = useRef(null);
  const timerRef = useRef(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const copySvg = async () => {
    const svg = stageRef.current?.querySelector('svg');
    if (!svg) return;
    const markup = svg.outerHTML.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    try {
      await navigator.clipboard.writeText(markup);
      setCopied(true);
      window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const propData = useMemo(
    () => [
      {
        name: 'name',
        type: 'ShapeName',
        default: "'blob'",
        description:
          'Which contour to draw: blob, squircle, flower, star, capsule, arch, pebble, wave, shield, leaf, gear or hexagon. An unknown name falls back to blob.'
      },
      {
        name: 'size',
        type: 'number',
        default: '180',
        description: 'Width and height in pixels. The contour is drawn in a 200 × 200 viewBox, so it scales cleanly.'
      },
      {
        name: 'variant',
        type: "'solid' | 'outline' | 'gradient'",
        default: "'solid'",
        description: 'Solid fill, a stroked contour, or a linear gradient from color to accent.'
      },
      {
        name: 'color',
        type: 'string',
        default: "'currentColor'",
        description: 'Fill (or stroke) colour. currentColor inherits the surrounding text colour.'
      },
      {
        name: 'accent',
        type: 'string',
        default: "'#38bdf8'",
        description: 'Second stop of the gradient variant.'
      },
      {
        name: 'rotate',
        type: 'number',
        default: '0',
        description: 'Static rotation in degrees, applied around the centre of the shape.'
      },
      {
        name: 'animate',
        type: "'still' | 'breathe'",
        default: "'breathe'",
        description:
          'Breathe slowly scales and tilts the contour; still holds it in place. Both respect reduced motion.'
      },
      {
        name: 'speed',
        type: 'number',
        default: '6',
        description: 'Seconds per breathing cycle.'
      },
      {
        name: 'strokeWidth',
        type: 'number',
        default: '2',
        description: 'Stroke weight of the outline variant, in viewBox units.'
      },
      {
        name: 'label',
        type: 'string',
        default: "''",
        description: 'Accessible name. Leave empty for a decorative shape; supply one when the shape carries meaning.'
      },
      { name: 'className', type: 'string', default: "''", description: 'Extra classes for the wrapper.' },
      { name: 'style', type: 'CSSProperties', default: '-', description: 'Inline styles merged into the wrapper.' }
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
            minH={640}
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            gap={6}
            overflow="hidden"
            px={4}
            py={8}
            position="relative"
            style={{
              background:
                'radial-gradient(60% 55% at 50% 38%, color-mix(in srgb, var(--color-primary) 14%, transparent), transparent 72%)'
            }}
          >
            <Box
              as="button"
              type="button"
              onClick={copySvg}
              position="absolute"
              top={4}
              right={4}
              px={3}
              py={1.5}
              fontSize="xs"
              fontWeight={600}
              letterSpacing="0.02em"
              color="var(--text-secondary)"
              border="1px solid var(--border-primary)"
              borderRadius="full"
              bg="var(--bg-card)"
              cursor="pointer"
              _hover={{ color: 'var(--text-primary)', borderColor: 'var(--color-primary)' }}
            >
              {copied ? 'Copied' : 'Copy SVG'}
            </Box>

            <Box ref={stageRef} display="flex" alignItems="center" justifyContent="center" minH={size + 16}>
              <Shape
                name={name}
                size={size}
                variant={variant}
                color={color}
                accent={accent}
                rotate={rotate}
                animate={animate}
                speed={speed}
                strokeWidth={strokeWidth}
              />
            </Box>

            <Box
              display="flex"
              flexWrap="wrap"
              alignItems="center"
              justifyContent="center"
              gap={2}
              maxW={640}
              role="group"
              aria-label="Shape contours"
            >
              {CONTOURS.map(contour => {
                const selected = contour === name;
                return (
                  <Box
                    as="button"
                    key={contour}
                    type="button"
                    onClick={() => updateProp('name', contour)}
                    aria-pressed={selected}
                    aria-label={contour}
                    title={contour}
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    w="48px"
                    h="48px"
                    p={1}
                    borderRadius="12px"
                    border="1px solid"
                    borderColor={selected ? 'var(--color-primary)' : 'var(--border-primary)'}
                    bg={selected ? 'color-mix(in srgb, var(--color-primary) 12%, transparent)' : 'transparent'}
                    cursor="pointer"
                    transition="border-color 160ms ease, background 160ms ease, transform 160ms ease"
                    _hover={{ transform: 'translateY(-2px)' }}
                  >
                    <Shape
                      name={contour}
                      size={30}
                      variant="outline"
                      color={selected ? 'var(--color-primary)' : 'var(--text-secondary)'}
                      animate="still"
                      strokeWidth={3}
                    />
                  </Box>
                );
              })}
            </Box>

            <Box as="p" fontSize="xs" color="var(--text-muted)" fontFamily="var(--font-mono, monospace)" m={0}>
              {name} · {variant}
              {rotate ? ` · ${rotate}deg` : ''}
            </Box>
          </Box>

          <Customize>
            <PreviewSelect
              title="Variant"
              options={VARIANT_OPTIONS}
              value={variant}
              onChange={value => updateProp('variant', value)}
              width={120}
            />
            <PreviewSelect
              title="Contour"
              options={CONTOURS}
              value={name}
              onChange={value => updateProp('name', value)}
              width={130}
            />
            <PreviewColorPicker title="Color" color={color} setColor={value => updateProp('color', value)} />
            <PreviewColorPicker title="Accent" color={accent} setColor={value => updateProp('accent', value)} />
            <PreviewSlider
              title="Size"
              min={80}
              max={320}
              step={10}
              value={size}
              valueUnit="px"
              onChange={value => updateProp('size', value)}
            />
            <PreviewSlider
              title="Rotate"
              min={-180}
              max={180}
              step={5}
              value={rotate}
              valueUnit="deg"
              onChange={value => updateProp('rotate', value)}
            />
            <PreviewSlider
              title="Speed"
              min={2}
              max={12}
              step={0.5}
              value={speed}
              valueUnit="s"
              onChange={value => updateProp('speed', value)}
            />
            <PreviewSlider
              title="Stroke"
              min={1}
              max={8}
              step={0.5}
              value={strokeWidth}
              valueUnit="px"
              onChange={value => updateProp('strokeWidth', value)}
            />
            <PreviewSwitch
              title="Breathe"
              isChecked={animate === 'breathe'}
              onChange={value => updateProp('animate', value ? 'breathe' : 'still')}
            />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={shape} componentName="Shape" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default ShapeDemo;
