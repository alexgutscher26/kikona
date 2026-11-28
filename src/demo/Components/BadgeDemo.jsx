import { useState } from 'react';
import { Box } from '@chakra-ui/react';

import { CodeTab, PreviewTab, TabsLayout } from '../../components/common/TabsLayout';
import Customize from '../../components/common/Preview/Customize';
import CodeExample from '../../components/code/CodeExample';
import PropTable from '../../components/common/Preview/PropTable';
import PreviewSelect from '../../components/common/Preview/PreviewSelect';
import PreviewSwitch from '../../components/common/Preview/PreviewSwitch';

import useComponentProps from '../../hooks/useComponentProps';
import { ComponentPropsProvider } from '../../components/context/ComponentPropsContext';

import Badge from '../../content/Components/Badge/Badge';
import { badge } from '../../constants/code/Components/badgeCode';

const DEFAULT_PROPS = {
  variant: 'soft',
  tone: 'brand',
  size: 'md',
  shape: 'pill',
  dot: false,
  pulse: true
};

const Sparkle = () => (
  <svg viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2.5l2.1 5.6 5.9.4-4.6 3.8 1.5 5.7L12 14.8l-4.9 3.2 1.5-5.7L4 8.5l5.9-.4z" />
  </svg>
);

const TONES = [
  { value: 'neutral', label: 'Neutral' },
  { value: 'brand', label: 'Brand' },
  { value: 'success', label: 'Success' },
  { value: 'warning', label: 'Warning' },
  { value: 'danger', label: 'Danger' },
  { value: 'info', label: 'Info' }
];

const TONE_OPTIONS = TONES;
const VARIANT_OPTIONS = [
  { value: 'soft', label: 'Soft' },
  { value: 'outline', label: 'Outline' },
  { value: 'solid', label: 'Solid' },
  { value: 'gradient', label: 'Gradient' }
];
const SIZE_OPTIONS = [
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' }
];
const SHAPE_OPTIONS = [
  { value: 'pill', label: 'Pill' },
  { value: 'rounded', label: 'Rounded' }
];

const propData = [
  { name: 'children', type: 'ReactNode', default: "'Badge'", description: 'The text inside the badge.' },
  {
    name: 'variant',
    type: "'soft' | 'outline' | 'solid' | 'gradient'",
    default: "'soft'",
    description: 'Fill treatment: tinted, hairline outline, solid colour, or a two-colour gradient.'
  },
  {
    name: 'tone',
    type: "'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info'",
    default: "'brand'",
    description: 'Colour family used by the variant and the status dot.'
  },
  {
    name: 'size',
    type: "'sm' | 'md' | 'lg'",
    default: "'md'",
    description: 'Text size and padding.'
  },
  {
    name: 'shape',
    type: "'pill' | 'rounded'",
    default: "'pill'",
    description: 'Fully rounded, or a softly rounded rectangle.'
  },
  {
    name: 'dot',
    type: 'boolean',
    default: 'false',
    description: 'Shows a status dot before the label.'
  },
  {
    name: 'pulse',
    type: 'boolean',
    default: 'true',
    description: 'Animates a ring out of the status dot. Ignored without `dot`.'
  },
  {
    name: 'icon',
    type: 'ReactNode',
    default: '—',
    description: 'Glyph shown before the label, sized to the text.'
  },
  { name: 'className', type: 'string', default: "''", description: 'Extra classes for the badge.' },
  { name: 'style', type: 'CSSProperties', default: '-', description: 'Inline styles for the badge.' }
];

const BadgeDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { variant, tone, size, shape, dot, pulse } = props;
  const [showIcon, setShowIcon] = useState(false);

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
            h={{ base: 400, md: 440 }}
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            gap={10}
            px={6}
            overflow="hidden"
          >
            <Badge
              variant={variant}
              tone={tone}
              size={size}
              shape={shape}
              dot={dot}
              pulse={pulse}
              icon={showIcon ? <Sparkle /> : null}
            >
              New release
            </Badge>

            <Box display="flex" flexWrap="wrap" alignItems="center" justifyContent="center" gap={3} maxW="460px">
              {TONES.map(option => (
                <Badge
                  key={option.value}
                  variant={variant}
                  tone={option.value}
                  size={size}
                  shape={shape}
                  dot={dot}
                  pulse={pulse}
                >
                  {option.label}
                </Badge>
              ))}
            </Box>
          </Box>

          <Customize>
            <PreviewSelect
              title="Variant"
              options={VARIANT_OPTIONS}
              value={variant}
              onChange={value => updateProp('variant', value)}
            />
            <PreviewSelect
              title="Tone"
              options={TONE_OPTIONS}
              value={tone}
              onChange={value => updateProp('tone', value)}
            />
            <PreviewSelect
              title="Size"
              options={SIZE_OPTIONS}
              value={size}
              onChange={value => updateProp('size', value)}
            />
            <PreviewSelect
              title="Shape"
              options={SHAPE_OPTIONS}
              value={shape}
              onChange={value => updateProp('shape', value)}
            />
            <PreviewSwitch title="Status Dot" isChecked={dot} onChange={value => updateProp('dot', value)} />
            <PreviewSwitch
              title="Pulse"
              isChecked={pulse}
              isDisabled={!dot}
              onChange={value => updateProp('pulse', value)}
            />
            <PreviewSwitch title="Icon" isChecked={showIcon} onChange={setShowIcon} />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={badge} componentName="Badge" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default BadgeDemo;
