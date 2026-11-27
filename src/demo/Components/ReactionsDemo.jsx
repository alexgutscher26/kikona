import { useState } from 'react';
import { Box } from '@chakra-ui/react';

import { CodeTab, PreviewTab, TabsLayout } from '../../components/common/TabsLayout';
import CodeExample from '../../components/code/CodeExample';
import Customize from '../../components/common/Preview/Customize';
import PropTable from '../../components/common/Preview/PropTable';
import PreviewColorPickerCustom from '../../components/common/Preview/PreviewColorPickerCustom';
import PreviewSwitch from '../../components/common/Preview/PreviewSwitch';

import useComponentProps from '../../hooks/useComponentProps';
import { ComponentPropsProvider } from '../../components/context/ComponentPropsContext';
import { useColorModeValue } from '../../components/setup/color-mode';

import Reactions from '../../content/Components/Reactions/Reactions';
import { reactions as reactionsCode } from '../../constants/code/Components/reactionsCode';

const OPTIONS = [
  { id: 'celebrate', label: 'Celebrate', icon: '🎉' },
  { id: 'like', label: 'Like', icon: '👍' },
  { id: 'insightful', label: 'Insightful', icon: '💡' },
  { id: 'curious', label: 'Curious', icon: '🤔' },
  { id: 'love', label: 'Love', icon: '❤️' }
];

const INITIAL_REACTIONS = [
  { id: 'celebrate', count: 9, reacted: false },
  { id: 'like', count: 4, reacted: false },
  { id: 'insightful', count: 1, reacted: true },
  { id: 'curious', count: 1, reacted: false }
];

const DEFAULT_PROPS = {
  accentColor: '',
  showAdd: true
};

const propData = [
  {
    name: 'options',
    type: 'ReactionOption[]',
    default: '-',
    description: 'Every reaction the picker offers: { id, label, icon }. Icons can be an emoji or any ReactNode.'
  },
  {
    name: 'value',
    type: 'Reaction[]',
    default: '-',
    description: 'Controlled reactions: { id, count, reacted }. Pills keep this order; a count of zero leaves the bar.'
  },
  {
    name: 'defaultValue',
    type: 'Reaction[]',
    default: '[]',
    description: 'Initial reactions when the component is uncontrolled.'
  },
  {
    name: 'onValueChange',
    type: '(next, change) => void',
    default: '-',
    description: 'Called with the next list and the change that produced it, so you can persist it.'
  },
  {
    name: 'label',
    type: 'string',
    default: '"Reactions"',
    description: 'Accessible name for the reaction bar.'
  },
  {
    name: 'showAdd',
    type: 'boolean',
    default: 'true',
    description: 'Show the add button and its picker tray.'
  },
  {
    name: 'theme',
    type: "'dark' | 'light'",
    default: '"dark"',
    description: 'Surface palette for the pills and the picker.'
  },
  {
    name: 'accentColor',
    type: 'string',
    default: '""',
    description: 'Overrides the accent used for your own reactions.'
  },
  {
    name: 'className',
    type: 'string',
    default: '""',
    description: 'Extra classes for the root.'
  }
];

const ReactionsDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { accentColor, showAdd } = props;
  const [reactions, setReactions] = useState(INITIAL_REACTIONS);

  const dark = useColorModeValue(false, true);
  const canvas = useColorModeValue('#f2f0eb', '#0b0b0f');
  const card = useColorModeValue('#ffffff', 'rgba(24, 24, 29, 0.92)');
  const border = useColorModeValue('rgba(24, 24, 27, 0.08)', 'rgba(255, 255, 255, 0.09)');
  const ink = useColorModeValue('#18181b', '#f4f4f5');
  const muted = useColorModeValue('#71717a', '#a1a1aa');
  const shadow = useColorModeValue('0 34px 70px -42px rgba(24, 24, 27, 0.35)', '0 40px 80px -44px rgba(0, 0, 0, 0.9)');
  const glow = useColorModeValue(
    'radial-gradient(680px 300px at 50% 8%, rgba(124, 58, 237, 0.12), transparent 70%)',
    'radial-gradient(680px 300px at 50% 8%, rgba(139, 92, 246, 0.16), transparent 70%)'
  );

  const total = reactions.reduce((sum, item) => sum + item.count, 0);
  const mine = reactions
    .filter(item => item.reacted)
    .map(item => OPTIONS.find(option => option.id === item.id)?.label)
    .filter(Boolean);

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
            position="relative"
            display="flex"
            alignItems="center"
            justifyContent="center"
            minH="580px"
            px={{ base: 4, md: 8 }}
            py={12}
            overflow="visible"
            bg={canvas}
            backgroundImage={glow}
          >
            <Box
              w="100%"
              maxW="560px"
              p={{ base: 6, md: 8 }}
              borderRadius="22px"
              border="1px solid"
              borderColor={border}
              bg={card}
              boxShadow={shadow}
              style={{ backdropFilter: 'blur(12px)' }}
            >
              <Box display="flex" alignItems="center" gap="12px" mb="22px">
                <Box
                  display="grid"
                  placeItems="center"
                  flex="none"
                  w="42px"
                  h="42px"
                  borderRadius="50%"
                  bgGradient="linear(to-br, #f59e0b, #ef4444)"
                  color="#ffffff"
                  fontSize="12.5px"
                  fontWeight={700}
                  letterSpacing="0.02em"
                >
                  SR
                </Box>
                <Box minW={0}>
                  <Box as="p" m={0} color={ink} fontSize="14px" fontWeight={650} lineHeight={1.25}>
                    Sofia Ramirez
                  </Box>
                  <Box as="p" m={0} mt="2px" color={muted} fontSize="12.5px" lineHeight={1.3}>
                    Released Atlas 2.4 · Tue 16 Sep
                  </Box>
                </Box>
              </Box>

              <Box as="h3" m={0} color={ink} fontSize="22px" fontWeight={650} letterSpacing="-0.02em" lineHeight={1.2}>
                Offline drafts are here
              </Box>
              <Box as="p" m={0} mt="10px" color={muted} fontSize="14px" lineHeight={1.7}>
                Edits made on a flight or a patchy train now sync the moment you reconnect. When two people change the
                same field, both versions open side by side instead of one quietly overwriting the other.
              </Box>

              <Box my="22px" h="1px" bg={border} />

              <Reactions
                options={OPTIONS}
                value={reactions}
                onValueChange={setReactions}
                label="Post reactions"
                showAdd={showAdd}
                theme={dark ? 'dark' : 'light'}
                accentColor={accentColor}
              />

              <Box
                display="flex"
                alignItems="center"
                justifyContent="space-between"
                gap="12px"
                mt="16px"
                flexWrap="wrap"
              >
                <Box as="p" m={0} color={muted} fontSize="12px" lineHeight={1.4}>
                  {total} {total === 1 ? 'reaction' : 'reactions'}
                  {mine.length > 0 ? ` · You reacted with ${mine.join(' and ')}` : ' · Pick one to join in'}
                </Box>
                <Box
                  display="inline-flex"
                  alignItems="center"
                  gap="6px"
                  px="8px"
                  py="3px"
                  borderRadius="999px"
                  border="1px solid"
                  borderColor={border}
                  color={muted}
                  fontSize="10.5px"
                  fontWeight={600}
                >
                  <Box w="5px" h="5px" borderRadius="50%" bg="#22c55e" />
                  Live
                </Box>
              </Box>
            </Box>
          </Box>

          <Customize>
            <PreviewColorPickerCustom
              title="Accent"
              color={accentColor || '#a78bfa'}
              onChange={value => updateProp('accentColor', value)}
            />
            <PreviewSwitch title="Add Button" isChecked={showAdd} onChange={value => updateProp('showAdd', value)} />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={reactionsCode} componentName="Reactions" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default ReactionsDemo;
