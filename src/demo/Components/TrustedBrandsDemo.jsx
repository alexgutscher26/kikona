import { Box } from '@chakra-ui/react';

import { CodeTab, PreviewTab, TabsLayout } from '../../components/common/TabsLayout';
import Customize from '../../components/common/Preview/Customize';
import CodeExample from '../../components/code/CodeExample';
import PropTable from '../../components/common/Preview/PropTable';
import PreviewSlider from '../../components/common/Preview/PreviewSlider';
import PreviewSwitch from '../../components/common/Preview/PreviewSwitch';
import PreviewSelect from '../../components/common/Preview/PreviewSelect';

import useComponentProps from '../../hooks/useComponentProps';
import { ComponentPropsProvider } from '../../components/context/ComponentPropsContext';

import TrustedBrands from '../../content/Components/TrustedBrands/TrustedBrands';
import { trustedBrands } from '../../constants/code/Components/trustedBrandsCode';

const DEFAULT_PROPS = {
  title: 'Trusted by teams at',
  variant: 'marquee',
  columns: 5,
  tone: 'muted',
  speed: 28,
  pauseOnHover: true,
  fade: true,
  reverse: false,
  gap: 56,
  logoHeight: 24
};

const GLYPHS = {
  orbit: <circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" strokeWidth="2.2" />,
  prism: <path d="M12 3.5 21 20H3z" />,
  slate: <rect x="4" y="4" width="16" height="16" rx="5" />,
  nova: (
    <path
      d="M12 2.5v19M2.5 12h19M5.5 5.5l13 13M18.5 5.5l-13 13"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
  ),
  arc: (
    <path d="M3.5 17a8.5 8.5 0 0 1 17 0" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
  ),
  hexon: <path d="M12 3 20 7.4v9.2L12 21 4 16.6V7.4z" />,
  wave: (
    <path d="M3 15c3-6 6-6 9 0s6 6 9 0" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
  ),
  ring: (
    <>
      <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="2.8" />
    </>
  )
};

const BRANDS = [
  ['Northwind', 'orbit'],
  ['Prisma', 'prism'],
  ['Slate', 'slate'],
  ['Nova', 'nova'],
  ['Arc Labs', 'arc'],
  ['Hexon', 'hexon'],
  ['Waveform', 'wave'],
  ['Ring', 'ring']
];

const LOGOS = BRANDS.map(([name, glyph]) => ({
  name,
  logo: (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
      <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
        {GLYPHS[glyph]}
      </svg>
      <span>{name}</span>
    </span>
  )
}));

const VARIANT_OPTIONS = [
  { value: 'marquee', label: 'Marquee' },
  { value: 'grid', label: 'Grid' },
  { value: 'outlined', label: 'Outlined' }
];

const TONE_OPTIONS = [
  { value: 'muted', label: 'Muted' },
  { value: 'full', label: 'Full colour' }
];

const propData = [
  {
    name: 'logos',
    type: 'TrustedBrand[]',
    default: '—',
    description: 'The brands to show. Each entry is a name, a node, or { name, logo, href } so logos can also be links.'
  },
  {
    name: 'title',
    type: 'string',
    default: "'Trusted by teams at'",
    description: 'Line above the logos. Pass null to hide it.'
  },
  {
    name: 'variant',
    type: "'marquee' | 'grid' | 'outlined'",
    default: "'marquee'",
    description: 'Scrolling row, centred grid, or a grid with hairline borders.'
  },
  { name: 'columns', type: 'number', default: '5', description: 'Columns in the grid layouts, clamped from 1 to 6.' },
  {
    name: 'tone',
    type: 'string',
    default: "'muted'",
    description: '“muted” greys the logos down; “full” shows them as they are.'
  },
  { name: 'speed', type: 'number', default: '28', description: 'Seconds the marquee takes to loop once.' },
  {
    name: 'pauseOnHover',
    type: 'boolean',
    default: 'true',
    description: 'Stops the marquee while the cursor or keyboard focus is inside it.'
  },
  { name: 'fade', type: 'boolean', default: 'true', description: 'Softens the marquee edges with a gradient mask.' },
  { name: 'reverse', type: 'boolean', default: 'false', description: 'Scrolls the marquee the other way.' },
  { name: 'gap', type: 'number', default: '56', description: 'Space between logos, in px.' },
  { name: 'logoHeight', type: 'number', default: '24', description: 'Height reserved for each logo, in px.' },
  { name: 'className', type: 'string', default: "''", description: 'Extra classes for the section.' },
  { name: 'style', type: 'CSSProperties', default: '-', description: 'Inline styles for the section.' }
];

const TrustedBrandsDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { title, variant, columns, tone, speed, pauseOnHover, fade, reverse, gap, logoHeight } = props;
  const scrolling = variant === 'marquee';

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
            h={{ base: 360, md: 420 }}
            p={0}
            px={{ base: 5, md: 10 }}
            display="grid"
            placeItems="center"
            overflow="hidden"
          >
            <Box w="100%" maxW="820px">
              <TrustedBrands
                logos={LOGOS}
                title={title || null}
                variant={variant}
                columns={columns}
                tone={tone}
                speed={speed}
                pauseOnHover={pauseOnHover}
                fade={fade}
                reverse={reverse}
                gap={gap}
                logoHeight={logoHeight}
              />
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
            <PreviewSlider
              title="Columns"
              min={1}
              max={6}
              step={1}
              value={columns}
              isDisabled={scrolling}
              onChange={value => updateProp('columns', value)}
            />
            <PreviewSlider
              title="Speed"
              min={6}
              max={70}
              step={1}
              value={speed}
              valueUnit="s"
              isDisabled={!scrolling}
              onChange={value => updateProp('speed', value)}
            />
            <PreviewSlider
              title="Gap"
              min={12}
              max={96}
              step={2}
              value={gap}
              valueUnit="px"
              onChange={value => updateProp('gap', value)}
            />
            <PreviewSlider
              title="Logo Height"
              min={14}
              max={44}
              step={1}
              value={logoHeight}
              valueUnit="px"
              onChange={value => updateProp('logoHeight', value)}
            />
            <PreviewSwitch
              title="Pause On Hover"
              isChecked={pauseOnHover}
              isDisabled={!scrolling}
              onChange={value => updateProp('pauseOnHover', value)}
            />
            <PreviewSwitch
              title="Edge Fade"
              isChecked={fade}
              isDisabled={!scrolling}
              onChange={value => updateProp('fade', value)}
            />
            <PreviewSwitch
              title="Reverse"
              isChecked={reverse}
              isDisabled={!scrolling}
              onChange={value => updateProp('reverse', value)}
            />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={trustedBrands} componentName="TrustedBrands" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default TrustedBrandsDemo;
