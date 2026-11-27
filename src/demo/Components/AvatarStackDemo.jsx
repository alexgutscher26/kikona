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
import PreviewInput from '../../components/common/Preview/PreviewInput';

import AvatarStack from '../../content/Components/AvatarStack/AvatarStack';
import { avatarStack } from '../../constants/code/Components/avatarStackCode';

const PEOPLE = [
  { name: 'Maya Chen' },
  { name: 'Noah Williams' },
  { name: 'Ava Patel' },
  { name: 'Leo Martins' },
  { name: 'Sofia Rossi' },
  { name: 'Kenji Sato' }
];

const DEFAULT_PROPS = {
  size: 52,
  max: 4,
  overlap: 14,
  expand: 6,
  showCount: true,
  label: 'Design team'
};

const AvatarStackDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { size, max, overlap, expand, showCount, label } = props;

  const dark = useColorModeValue(false, true);
  const panel = useColorModeValue('#f7f7f5', '#121214');
  const muted = useColorModeValue('#71717a', '#a1a1aa');

  const propData = useMemo(
    () => [
      {
        name: 'people',
        type: 'AvatarPerson[]',
        default: '-',
        description: 'The full list. Each entry takes a name plus an optional image source and gradient color.'
      },
      {
        name: 'size',
        type: 'number',
        default: '52',
        description: 'Avatar diameter in pixels; initials and count scale with it.'
      },
      {
        name: 'max',
        type: 'number',
        default: '4',
        description: 'How many avatars show before the rest collapse into the +N chip.'
      },
      {
        name: 'overlap',
        type: 'number',
        default: '14',
        description: 'Pixels each avatar tucks under the one before it at rest.'
      },
      {
        name: 'expand',
        type: 'number',
        default: '6',
        description: 'Extra pixels the stack opens up by while hovered.'
      },
      {
        name: 'showCount',
        type: 'boolean',
        default: 'true',
        description: 'Show the +N chip when the list is longer than max.'
      },
      {
        name: 'label',
        type: 'string',
        default: '"Team members"',
        description: 'Accessible name for the group. The total head count is appended.'
      },
      {
        name: 'dark',
        type: 'boolean',
        default: 'false',
        description: 'Swaps the white avatar rings and the count chip for dark surfaces.'
      },
      { name: 'className', type: 'string', default: '""', description: 'Extra classes for the group.' },
      { name: 'avatarClassName', type: 'string', default: '""', description: 'Extra classes for every avatar.' },
      { name: 'countClassName', type: 'string', default: '""', description: 'Extra classes for the +N chip.' }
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
            h={420}
            overflow="hidden"
            display="flex"
            alignItems="center"
            justifyContent="center"
            bg={panel}
          >
            <Box display="flex" flexDirection="column" alignItems="center" px={6}>
              <Box
                as="p"
                m={0}
                mb="52px"
                color={muted}
                fontSize="11px"
                fontWeight={600}
                letterSpacing="0.14em"
                textTransform="uppercase"
              >
                {label}
              </Box>
              <AvatarStack
                people={PEOPLE}
                size={size}
                max={max}
                overlap={overlap}
                expand={expand}
                showCount={showCount}
                label={label}
                dark={dark}
              />
              <Box as="p" m={0} mt="18px" color={muted} fontSize="12px">
                Hover the stack to fan it out
              </Box>
            </Box>
          </Box>

          <Customize>
            <PreviewInput title="Label" value={label} maxLength={24} onChange={value => updateProp('label', value)} />
            <PreviewSlider
              title="Size"
              min={36}
              max={72}
              step={2}
              value={size}
              valueUnit="px"
              onChange={value => updateProp('size', value)}
            />
            <PreviewSlider
              title="Visible"
              min={2}
              max={6}
              step={1}
              value={max}
              onChange={value => updateProp('max', value)}
            />
            <PreviewSlider
              title="Overlap"
              min={0}
              max={26}
              step={1}
              value={overlap}
              valueUnit="px"
              onChange={value => updateProp('overlap', value)}
            />
            <PreviewSlider
              title="Spread"
              min={0}
              max={14}
              step={1}
              value={expand}
              valueUnit="px"
              onChange={value => updateProp('expand', value)}
            />
            <PreviewSwitch
              title="Overflow Count"
              isChecked={showCount}
              onChange={value => updateProp('showCount', value)}
            />
          </Customize>

          <PropTable data={propData} />
          <Dependencies dependencyList={['motion']} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={avatarStack} componentName="AvatarStack" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default AvatarStackDemo;
