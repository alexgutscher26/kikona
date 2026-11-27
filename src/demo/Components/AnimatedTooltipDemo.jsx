import { useMemo } from 'react';
import { Box, Text } from '@chakra-ui/react';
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

import AnimatedTooltip from '../../content/Components/AnimatedTooltip/AnimatedTooltip';
import { animatedTooltip } from '../../constants/code/Components/animatedTooltipCode';

const TEAM = [
  {
    id: 1,
    name: 'Amara Okafor',
    designation: 'Design Engineer',
    image: '/assets/demo/avatars/amara.webp'
  },
  {
    id: 2,
    name: 'Kenji Watanabe',
    designation: 'Frontend Lead',
    image: '/assets/demo/avatars/kenji.webp'
  },
  {
    id: 3,
    name: 'Priya Nair',
    designation: 'Product Designer',
    image: '/assets/demo/avatars/priya.webp'
  },
  {
    id: 4,
    name: 'Theo Lindqvist',
    designation: 'Motion Developer',
    image: '/assets/demo/avatars/theo.webp'
  }
];

const DEFAULT_PROPS = {
  size: 72,
  overlap: 18,
  followCursor: true,
  offset: 26,
  showRole: true
};

const AnimatedTooltipDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { size, overlap, followCursor, offset, showRole } = props;

  const dark = useColorModeValue(false, true);
  const panel = useColorModeValue('#f7f7f5', '#121214');
  const muted = useColorModeValue('#71717a', '#a1a1aa');
  const ink = useColorModeValue('#18181b', '#f4f4f5');
  const eyebrow = useColorModeValue('#8b5cf6', '#a5b4fc');
  const card = useColorModeValue('#ffffff', '#18181b');
  const border = useColorModeValue('#ececef', '#2a2a2e');

  const propData = useMemo(
    () => [
      {
        name: 'items',
        type: 'AnimatedTooltipItem[]',
        default: '[]',
        description: 'People to render. Each item takes id, name, designation and image.'
      },
      { name: 'size', type: 'number', default: '72', description: 'Avatar diameter in pixels.' },
      {
        name: 'overlap',
        type: 'number',
        default: '18',
        description: 'How many pixels each avatar tucks under the previous one.'
      },
      {
        name: 'followCursor',
        type: 'boolean',
        default: 'true',
        description: 'Tooltip tracks the pointer across the row. Turn it off to pin it above each avatar.'
      },
      {
        name: 'offset',
        type: 'number',
        default: '26',
        description: 'Gap in pixels between the avatars and the tooltip.'
      },
      {
        name: 'showRole',
        type: 'boolean',
        default: 'true',
        description: 'Second line with the designation. Names alone when off.'
      },
      {
        name: 'dark',
        type: 'boolean',
        default: 'false',
        description: 'Swaps the tooltip and avatar ring for dark surfaces.'
      },
      {
        name: 'label',
        type: 'string',
        default: "'Team members'",
        description: 'Accessible name for the avatar group.'
      },
      { name: 'className', type: 'string', default: "''", description: 'Extra class names for the row.' },
      {
        name: 'avatarClassName',
        type: 'string',
        default: "''",
        description: 'Extra class names for every avatar button.'
      },
      {
        name: 'tooltipClassName',
        type: 'string',
        default: "''",
        description: 'Extra class names for the tooltip card.'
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
            position="relative"
            className="demo-container"
            h={460}
            overflow="hidden"
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            gap={12}
            bg={panel}
            color={ink}
            px={6}
          >
            <Text
              m={0}
              fontSize="10px"
              fontWeight={700}
              letterSpacing="0.22em"
              textTransform="uppercase"
              color={eyebrow}
            >
              Core team
            </Text>
            <Box
              display="flex"
              alignItems="center"
              px={12}
              py={10}
              bg={card}
              border="1px solid"
              borderColor={border}
              borderRadius="20px"
              boxShadow={dark ? '0 24px 60px rgba(0, 0, 0, 0.45)' : '0 24px 60px rgba(24, 24, 27, 0.10)'}
            >
              <AnimatedTooltip
                items={TEAM}
                size={size}
                overlap={overlap}
                followCursor={followCursor}
                offset={offset}
                showRole={showRole}
                dark={dark}
              />
            </Box>
            <Text m={0} fontSize="12px" color={muted}>
              Hover an avatar, or Tab through the row
            </Text>
          </Box>

          <Customize>
            <PreviewSlider
              title="Size"
              min={32}
              max={84}
              step={2}
              value={size}
              valueUnit="px"
              onChange={value => updateProp('size', value)}
            />
            <PreviewSlider
              title="Overlap"
              min={0}
              max={34}
              step={2}
              value={overlap}
              valueUnit="px"
              onChange={value => updateProp('overlap', value)}
            />
            <PreviewSlider
              title="Offset"
              min={8}
              max={56}
              step={2}
              value={offset}
              valueUnit="px"
              onChange={value => updateProp('offset', value)}
            />
            <PreviewSwitch
              title="Follow Cursor"
              isChecked={followCursor}
              onChange={value => updateProp('followCursor', value)}
            />
            <PreviewSwitch title="Show Role" isChecked={showRole} onChange={value => updateProp('showRole', value)} />
          </Customize>

          <PropTable data={propData} />
          <Dependencies dependencyList={['motion']} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={animatedTooltip} componentName="AnimatedTooltip" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default AnimatedTooltipDemo;
