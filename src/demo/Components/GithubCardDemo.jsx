import { useMemo } from 'react';
import { Box } from '@chakra-ui/react';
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
import PreviewInput from '../../components/common/Preview/PreviewInput';

import GithubCard from '../../content/Components/GithubCard/GithubCard';
import { githubCard } from '../../constants/code/Components/githubCardCode';

const YEAR = 2026;
const END = Date.UTC(2026, 10, 26);
const DAY_MS = 86400000;

const SAMPLE_CONTRIBUTIONS = Array.from({ length: 119 }, (_, index) => {
  const date = new Date(END - (118 - index) * DAY_MS).toISOString().slice(0, 10);
  const weekday = new Date(END - (118 - index) * DAY_MS).getUTCDay();
  const wave = (index * 5 + Math.floor(index / 4) * 3) % 13;
  const rest = weekday === 0 || weekday === 6 ? 6 : 0;
  const count = wave + rest < 4 ? 0 : wave + rest < 7 ? 2 : wave + rest < 10 ? 5 : wave + rest < 12 ? 9 : 14;
  const level = count === 0 ? 0 : count < 3 ? 1 : count < 6 ? 2 : count < 10 ? 3 : 4;
  return { date, count, level };
});

const SAMPLE_TOTAL = SAMPLE_CONTRIBUTIONS.reduce((sum, day) => sum + day.count, 0);

const DEFAULT_PROPS = {
  username: 'octocat',
  name: 'The Octocat',
  text: 'Follow me on',
  linkText: 'GitHub',
  themeScheme: 'green',
  enableLinkTilt: true,
  linkTiltMaxRotate: 5,
  enableCardTilt: true,
  cardTiltMaxRotate: 5
};

const SCHEME_OPTIONS = [
  { value: 'monochrome', label: 'Monochrome' },
  { value: 'green', label: 'Green' },
  { value: 'blue', label: 'Blue' },
  { value: 'purple', label: 'Purple' }
];

const GithubCardDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const {
    username,
    name,
    text,
    linkText,
    themeScheme,
    enableLinkTilt,
    linkTiltMaxRotate,
    enableCardTilt,
    cardTiltMaxRotate
  } = props;

  const dark = useColorModeValue(false, true);
  const ink = useColorModeValue('#18181b', '#f4f4f5');
  const panel = useColorModeValue('#f7f7f5', '#121214');

  const propData = useMemo(
    () => [
      {
        name: 'username',
        type: 'string',
        default: '-',
        description: 'GitHub handle. Seeds the profile, avatar and contributions fetch.'
      },
      { name: 'name', type: 'string', default: '"GitHub User"', description: 'Display name in the card header.' },
      {
        name: 'avatarUrl',
        type: 'string',
        default: '""',
        description: 'Custom avatar. Empty follows the GitHub profile image.'
      },
      {
        name: 'year',
        type: 'number | string',
        default: 'current year',
        description: 'Year shown in the footer and requested from the contributions API.'
      },
      { name: 'text', type: 'string', default: '"Follow me on"', description: 'Label before the link.' },
      { name: 'linkText', type: 'string', default: '"GitHub"', description: 'Anchor text that opens on click.' },
      {
        name: 'href',
        type: 'string',
        default: '""',
        description: 'Custom link target. Empty uses the GitHub profile.'
      },
      {
        name: 'themeScheme',
        type: "'monochrome' | 'green' | 'blue' | 'purple'",
        default: '"monochrome"',
        description: 'Accent used for the contribution levels.'
      },
      {
        name: 'contributionsData',
        type: 'GithubContribution[]',
        default: '[]',
        description: 'Static contributions. When provided, no network request is made.'
      },
      {
        name: 'totalContributions',
        type: 'number',
        default: 'undefined',
        description: 'Override the footer count. Empty sums the visible days.'
      },
      {
        name: 'enableLinkTilt',
        type: 'boolean',
        default: 'true',
        description: 'Tilts the card slightly while the link itself is hovered.'
      },
      {
        name: 'linkTiltMaxRotate',
        type: 'number',
        default: '5',
        description: 'Maximum link-hover tilt in degrees.'
      },
      {
        name: 'enableCardTilt',
        type: 'boolean',
        default: 'true',
        description: '3D tilt that follows the pointer across the open card.'
      },
      {
        name: 'cardTiltMaxRotate',
        type: 'number',
        default: '5',
        description: 'Maximum card-hover tilt in degrees.'
      },
      {
        name: 'dark',
        type: 'boolean',
        default: 'false',
        description: 'Dark surface for the card. Set it from your theme provider.'
      },
      { name: 'className', type: 'string', default: '""', description: 'Extra classes for the root.' },
      { name: 'style', type: 'CSSProperties', default: '-', description: 'Inline styles for the root.' }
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
            h={520}
            overflow="hidden"
            display="flex"
            alignItems="flex-end"
            justifyContent="center"
            bg={panel}
            color={ink}
            pb="104px"
            px={6}
          >
            <GithubCard
              username={username}
              name={name}
              avatarUrl="https://github.com/octocat.png"
              year={YEAR}
              text={text}
              linkText={linkText}
              themeScheme={themeScheme}
              contributionsData={SAMPLE_CONTRIBUTIONS}
              totalContributions={SAMPLE_TOTAL}
              enableLinkTilt={enableLinkTilt}
              linkTiltMaxRotate={linkTiltMaxRotate}
              enableCardTilt={enableCardTilt}
              cardTiltMaxRotate={cardTiltMaxRotate}
              dark={dark}
            />
          </Box>

          <Customize>
            <PreviewSelect
              title="Theme Scheme"
              options={SCHEME_OPTIONS}
              value={themeScheme}
              onChange={value => updateProp('themeScheme', value)}
              width={130}
            />
            <PreviewInput title="Label" value={text} maxLength={24} onChange={value => updateProp('text', value)} />
            <PreviewInput
              title="Link Text"
              value={linkText}
              maxLength={16}
              onChange={value => updateProp('linkText', value)}
            />
            <PreviewSwitch
              title="Link Tilt"
              isChecked={enableLinkTilt}
              onChange={value => updateProp('enableLinkTilt', value)}
            />
            <PreviewSlider
              title="Link Rotate"
              min={0}
              max={15}
              step={1}
              value={linkTiltMaxRotate}
              valueUnit="°"
              isDisabled={!enableLinkTilt}
              onChange={value => updateProp('linkTiltMaxRotate', value)}
            />
            <PreviewSwitch
              title="Card Tilt"
              isChecked={enableCardTilt}
              onChange={value => updateProp('enableCardTilt', value)}
            />
            <PreviewSlider
              title="Card Rotate"
              min={0}
              max={15}
              step={1}
              value={cardTiltMaxRotate}
              valueUnit="°"
              isDisabled={!enableCardTilt}
              onChange={value => updateProp('cardTiltMaxRotate', value)}
            />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={githubCard} componentName="GithubCard" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default GithubCardDemo;
