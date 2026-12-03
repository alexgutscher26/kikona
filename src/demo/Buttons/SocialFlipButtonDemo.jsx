import { useMemo } from 'react';
import { Box } from '@chakra-ui/react';
import { CodeTab, PreviewTab, TabsLayout } from '../../components/common/TabsLayout';
import useComponentProps from '../../hooks/useComponentProps';
import { ComponentPropsProvider } from '../../components/context/ComponentPropsContext';
import { useColorModeValue } from '../../components/setup/color-mode';

import CodeExample from '../../components/code/CodeExample';
import Dependencies from '../../components/code/Dependencies';
import PropTable from '../../components/common/Preview/PropTable';
import Customize from '../../components/common/Preview/Customize';
import PreviewSlider from '../../components/common/Preview/PreviewSlider';
import PreviewSwitch from '../../components/common/Preview/PreviewSwitch';
import PreviewSelect from '../../components/common/Preview/PreviewSelect';
import PreviewColorPickerCustom from '../../components/common/Preview/PreviewColorPickerCustom';

import SocialFlipButton from '../../content/Buttons/SocialFlipButton/SocialFlipButton';
import { socialFlipButton } from '../../constants/code/Buttons/socialFlipButtonCode';

const PRESETS = {
  all: [
    { platform: 'github', href: 'https://github.com' },
    { platform: 'x', href: 'https://x.com' },
    { platform: 'linkedin', href: 'https://www.linkedin.com' },
    { platform: 'instagram', href: 'https://instagram.com' },
    { platform: 'facebook', href: 'https://facebook.com' },
    { platform: 'email', href: 'mailto:hello@kinora.dev' },
    { platform: 'youtube', href: 'https://youtube.com' }
  ],
  core: [
    { platform: 'github', href: 'https://github.com' },
    { platform: 'x', href: 'https://x.com' },
    { platform: 'linkedin', href: 'https://www.linkedin.com' },
    { platform: 'email', href: 'mailto:hello@kinora.dev' }
  ],
  dev: [
    { platform: 'github', href: 'https://github.com' },
    { platform: 'x', href: 'https://x.com' },
    { platform: 'youtube', href: 'https://youtube.com' },
    { platform: 'email', href: 'mailto:hello@kinora.dev' }
  ]
};

const DEFAULT_PROPS = {
  preset: 'all',
  size: 44,
  radius: 12,
  gap: 8,
  stagger: 80,
  flipDuration: 650,
  labels: true,
  surfaceColor: '#ffffff',
  frontColor: '#f4f4f5',
  frontTextColor: '#18181b',
  backColor: '#111118',
  backTextColor: '#ffffff',
  accentColor: '#8b5cf6'
};

const PRESET_OPTIONS = [
  { value: 'all', label: 'All seven' },
  { value: 'core', label: 'Core four' },
  { value: 'dev', label: 'Developer' }
];

const SocialFlipButtonDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const {
    preset,
    size,
    radius,
    gap,
    stagger,
    flipDuration,
    labels,
    surfaceColor,
    frontColor,
    frontTextColor,
    backColor,
    backTextColor,
    accentColor
  } = props;

  const renderedSurface = useColorModeValue(
    surfaceColor === DEFAULT_PROPS.surfaceColor ? '#101014' : surfaceColor,
    surfaceColor
  );
  const renderedFront = useColorModeValue(frontColor === DEFAULT_PROPS.frontColor ? '#1c1c22' : frontColor, frontColor);
  const renderedFrontText = useColorModeValue(
    frontTextColor === DEFAULT_PROPS.frontTextColor ? '#e4e4e7' : frontTextColor,
    frontTextColor
  );
  const renderedBack = useColorModeValue(backColor === DEFAULT_PROPS.backColor ? '#f4f4f5' : backColor, backColor);
  const renderedBackText = useColorModeValue(
    backTextColor === DEFAULT_PROPS.backTextColor ? '#18181b' : backTextColor,
    backTextColor
  );

  const propData = useMemo(
    () => [
      {
        name: 'items',
        type: 'SocialItem[]',
        default: '-',
        description:
          'Tiles to render, each with a platform, optional label or letter, and an href or onClick. Defaults to GitHub, X, LinkedIn, Instagram, Facebook, Email and YouTube.'
      },
      { name: 'size', type: 'number', default: '44', description: 'Tile width and height in pixels.' },
      { name: 'radius', type: 'number', default: '12', description: 'Tile corner radius in pixels.' },
      { name: 'gap', type: 'number', default: '8', description: 'Space between tiles in pixels.' },
      {
        name: 'stagger',
        type: 'number',
        default: '80',
        description: 'Milliseconds added per tile before its flip starts, so the row flips in sequence.'
      },
      {
        name: 'flipDuration',
        type: 'number',
        default: '650',
        description: 'Milliseconds one tile takes to turn over.'
      },
      {
        name: 'labels',
        type: 'boolean',
        default: 'true',
        description: 'Platform tooltip above the tile on hover or focus.'
      },
      { name: 'surfaceColor', type: 'string', default: '"#ffffff"', description: 'Card colour behind the tiles.' },
      { name: 'frontColor', type: 'string', default: '"#f4f4f5"', description: 'Face shown before the flip.' },
      { name: 'frontTextColor', type: 'string', default: '"#18181b"', description: 'Letter on the front face.' },
      {
        name: 'backColor',
        type: 'string',
        default: '"#111118"',
        description: 'Face shown after the flip and the tooltip.'
      },
      {
        name: 'backTextColor',
        type: 'string',
        default: '"#ffffff"',
        description: 'Icon on the back face and tooltip text.'
      },
      {
        name: 'accentColor',
        type: 'string',
        default: '"#8b5cf6"',
        description: 'Card border, the travelling edge lines and the focus ring.'
      },
      { name: 'className', type: 'string', default: '""', description: 'Extra classes for the card.' }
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
            position="relative"
            className="demo-container"
            h={400}
            overflow="hidden"
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            gap="22px"
          >
            <SocialFlipButton
              items={PRESETS[preset] || PRESETS.all}
              size={size}
              radius={radius}
              gap={gap}
              stagger={stagger}
              flipDuration={flipDuration}
              labels={labels}
              surfaceColor={renderedSurface}
              frontColor={renderedFront}
              frontTextColor={renderedFrontText}
              backColor={renderedBack}
              backTextColor={renderedBackText}
              accentColor={accentColor}
            />
            <Box fontSize="12px" letterSpacing="0.02em" color="var(--text-muted)">
              Hover the row to flip every tile
            </Box>
          </Box>

          <Customize>
            <PreviewSelect
              title="Platforms"
              options={PRESET_OPTIONS}
              value={preset}
              onChange={val => updateProp('preset', val)}
              width={150}
            />
            <PreviewSlider
              title="Size"
              min={32}
              max={64}
              step={2}
              value={size}
              valueUnit="px"
              onChange={val => updateProp('size', val)}
            />
            <PreviewSlider
              title="Radius"
              min={0}
              max={28}
              step={1}
              value={radius}
              valueUnit="px"
              onChange={val => updateProp('radius', val)}
            />
            <PreviewSlider
              title="Gap"
              min={2}
              max={20}
              step={1}
              value={gap}
              valueUnit="px"
              onChange={val => updateProp('gap', val)}
            />
            <PreviewSlider
              title="Stagger"
              min={0}
              max={200}
              step={10}
              value={stagger}
              valueUnit="ms"
              onChange={val => updateProp('stagger', val)}
            />
            <PreviewSlider
              title="Flip Time"
              min={200}
              max={1200}
              step={50}
              value={flipDuration}
              valueUnit="ms"
              onChange={val => updateProp('flipDuration', val)}
            />
            <PreviewColorPickerCustom
              title="Card"
              color={renderedSurface}
              onChange={val => updateProp('surfaceColor', val)}
            />
            <PreviewColorPickerCustom
              title="Front"
              color={renderedFront}
              onChange={val => updateProp('frontColor', val)}
            />
            <PreviewColorPickerCustom
              title="Front Text"
              color={renderedFrontText}
              onChange={val => updateProp('frontTextColor', val)}
            />
            <PreviewColorPickerCustom
              title="Back"
              color={renderedBack}
              onChange={val => updateProp('backColor', val)}
            />
            <PreviewColorPickerCustom
              title="Back Text"
              color={renderedBackText}
              onChange={val => updateProp('backTextColor', val)}
            />
            <PreviewColorPickerCustom
              title="Accent"
              color={accentColor}
              onChange={val => updateProp('accentColor', val)}
            />
            <PreviewSwitch title="Labels" isChecked={labels} onChange={val => updateProp('labels', val)} />
          </Customize>

          <PropTable data={propData} />
          <Dependencies dependencyList={[]} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={socialFlipButton} componentName="SocialFlipButton" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default SocialFlipButtonDemo;
