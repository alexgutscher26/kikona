import { useMemo, useRef, useState } from 'react';
import { Box } from '@chakra-ui/react';

import { CodeTab, PreviewTab, TabsLayout } from '../../components/common/TabsLayout';
import CodeExample from '../../components/code/CodeExample';
import Customize from '../../components/common/Preview/Customize';
import PropTable from '../../components/common/Preview/PropTable';
import PreviewSlider from '../../components/common/Preview/PreviewSlider';
import PreviewSwitch from '../../components/common/Preview/PreviewSwitch';

import useComponentProps from '../../hooks/useComponentProps';
import { ComponentPropsProvider } from '../../components/context/ComponentPropsContext';
import { useColorModeValue } from '../../components/setup/color-mode';

import MentionInput, { serializeMentions } from '../../content/Components/MentionInput/MentionInput';
import { mentionInput } from '../../constants/code/Components/mentionInputCode';

const PEOPLE = [
  { id: 'u1', name: 'Maya Chen', role: 'Design lead' },
  { id: 'u2', name: 'Theo Park', role: 'Engineer' },
  { id: 'u3', name: 'Sofia Ramirez', role: 'Product' },
  { id: 'u4', name: 'Kenji Sato', role: 'Data' },
  { id: 'u5', name: 'Ava Patel', role: 'Marketing' }
];

const CHANNELS = [
  { id: 'c1', name: 'launch', description: 'Release planning', members: 14 },
  { id: 'c2', name: 'design', description: 'Critique and specs', members: 9 },
  { id: 'c3', name: 'eng', description: 'Ship notes', members: 22 }
];

const INITIAL_TEXT = 'Hey @Maya Chen, can you take a look at the new drafts before we share them in #launch?';

const INITIAL_VALUE = {
  text: INITIAL_TEXT,
  mentions: [
    {
      kind: 'person',
      id: 'u1',
      label: 'Maya Chen',
      start: INITIAL_TEXT.indexOf('@Maya Chen'),
      end: INITIAL_TEXT.indexOf('@Maya Chen') + '@Maya Chen'.length
    },
    {
      kind: 'channel',
      id: 'c1',
      label: 'launch',
      start: INITIAL_TEXT.indexOf('#launch'),
      end: INITIAL_TEXT.indexOf('#launch') + '#launch'.length
    }
  ]
};

const DEFAULT_PROPS = {
  submitOnEnter: true,
  maxSuggestions: 6,
  minRows: 3
};

const propData = [
  {
    name: 'value',
    type: 'MentionValue',
    default: '-',
    description: 'Controlled value: { text, mentions }. Each mention carries kind, id, label and start/end offsets.'
  },
  {
    name: 'defaultValue',
    type: 'MentionValue',
    default: '-',
    description: 'Initial value when uncontrolled. Defaults to empty text and no mentions.'
  },
  {
    name: 'onChange',
    type: '(value) => void',
    default: '-',
    description: 'Called on every edit with the new text and mentions moved or dropped to match it.'
  },
  {
    name: 'people',
    type: 'MentionPerson[]',
    default: '[]',
    description: 'People offered after @. Each has id, name and optional role and avatar.'
  },
  {
    name: 'channels',
    type: 'MentionChannel[]',
    default: '[]',
    description: 'Channels offered after #. Each has id, name and optional description and member count.'
  },
  {
    name: 'onMentionAdd',
    type: '(mention) => void',
    default: '-',
    description: 'Called when a suggestion is chosen and becomes a mention.'
  },
  {
    name: 'onSubmit',
    type: '(value) => void',
    default: '-',
    description: 'Called on Enter when submitOnEnter is set and the text is not blank.'
  },
  {
    name: 'submitOnEnter',
    type: 'boolean',
    default: 'false',
    description: 'Enter posts and Shift+Enter adds a line. Enter during IME composition never submits.'
  },
  {
    name: 'placeholder',
    type: 'string',
    default: '""',
    description: 'Placeholder text for the empty field.'
  },
  {
    name: 'minRows',
    type: 'number',
    default: '1',
    description: 'Starting height in rows.'
  },
  {
    name: 'maxRows',
    type: 'number',
    default: '8',
    description: 'The field grows to this many rows, then scrolls.'
  },
  {
    name: 'placement',
    type: "'auto' | 'top' | 'bottom'",
    default: '"auto"',
    description: 'Where suggestions open. Auto flips above the caret when the field sits low in the viewport.'
  },
  {
    name: 'maxSuggestions',
    type: 'number',
    default: '6',
    description: 'Most suggestions shown at once, best matches first.'
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: 'Disables the textarea and dims the field.'
  },
  {
    name: 'name',
    type: 'string',
    default: '-',
    description: 'Forwarded to the textarea; the form value is the plain text.'
  },
  {
    name: 'id',
    type: 'string',
    default: '-',
    description: 'Forwarded to the textarea, for an external label.'
  },
  {
    name: 'aria-label',
    type: 'string',
    default: '-',
    description: 'Accessible name when there is no visible label.'
  },
  {
    name: 'aria-describedby',
    type: 'string',
    default: '-',
    description: 'Id of help or error text for the textarea.'
  },
  {
    name: 'theme',
    type: "'dark' | 'light'",
    default: '"dark"',
    description: 'Palette for the field, tokens and suggestion panel.'
  },
  {
    name: 'className',
    type: 'string',
    default: '""',
    description: 'Extra classes for the root.'
  }
];

const MentionInputDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { submitOnEnter, maxSuggestions, minRows } = props;
  const [value, setValue] = useState(INITIAL_VALUE);
  const [lastPosted, setLastPosted] = useState('');
  const mentionRef = useRef(null);

  const dark = useColorModeValue(false, true);
  const canvas = useColorModeValue('#f2f0eb', '#0b0b0f');
  const card = useColorModeValue('#ffffff', 'rgba(24, 24, 29, 0.94)');
  const border = useColorModeValue('rgba(24, 24, 27, 0.09)', 'rgba(255, 255, 255, 0.1)');
  const ink = useColorModeValue('#18181b', '#f4f4f5');
  const muted = useColorModeValue('#71717a', '#a1a1aa');
  const subtle = useColorModeValue('rgba(24, 24, 27, 0.04)', 'rgba(255, 255, 255, 0.05)');
  const shadow = useColorModeValue('0 34px 72px -44px rgba(24, 24, 27, 0.35)', '0 42px 84px -46px rgba(0, 0, 0, 0.9)');
  const glow = useColorModeValue(
    'radial-gradient(720px 320px at 50% 6%, rgba(124, 58, 237, 0.12), transparent 70%)',
    'radial-gradient(720px 320px at 50% 6%, rgba(139, 92, 246, 0.16), transparent 70%)'
  );

  const stored = useMemo(() => serializeMentions(value), [value]);
  const empty = !value.text.trim();

  const submit = next => {
    if (!next.text.trim()) return;
    setLastPosted(serializeMentions(next));
    setValue({ text: '', mentions: [] });
  };

  const insertTrigger = kind => {
    mentionRef.current?.openSuggestions(kind);
  };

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
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            minH="620px"
            px={{ base: 4, md: 8 }}
            py={12}
            overflow="visible"
            bg={canvas}
            backgroundImage={glow}
          >
            <Box
              w="100%"
              maxW="600px"
              p={{ base: 5, md: 7 }}
              borderRadius="22px"
              border="1px solid"
              borderColor={border}
              bg={card}
              boxShadow={shadow}
              style={{ backdropFilter: 'blur(12px)' }}
            >
              <Box display="flex" alignItems="center" justifyContent="space-between" gap="12px" mb="16px">
                <Box display="flex" alignItems="center" gap="10px">
                  <Box
                    display="grid"
                    placeItems="center"
                    w="34px"
                    h="34px"
                    borderRadius="50%"
                    bgGradient="linear(to-br, #8b5cf6, #6366f1)"
                    color="#ffffff"
                    fontSize="10.5px"
                    fontWeight={700}
                  >
                    AR
                  </Box>
                  <Box>
                    <Box as="p" m={0} color={ink} fontSize="13px" fontWeight={650} lineHeight={1.2}>
                      New comment
                    </Box>
                    <Box as="p" m={0} mt="1px" color={muted} fontSize="11.5px">
                      Atlas · Release notes
                    </Box>
                  </Box>
                </Box>
                <Box
                  display="inline-flex"
                  alignItems="center"
                  gap="5px"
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

              <MentionInput
                ref={mentionRef}
                value={value}
                onChange={setValue}
                people={PEOPLE}
                channels={CHANNELS}
                onSubmit={submit}
                submitOnEnter={submitOnEnter}
                placeholder="Write a comment, @ to mention or # for a channel"
                minRows={minRows}
                maxRows={8}
                maxSuggestions={maxSuggestions}
                aria-label="Comment"
                theme={dark ? 'dark' : 'light'}
              />

              <Box
                display="flex"
                alignItems="center"
                justifyContent="space-between"
                gap="12px"
                mt="14px"
                flexWrap="wrap"
              >
                <Box display="flex" alignItems="center" gap="6px">
                  <Box
                    as="button"
                    type="button"
                    aria-label="Mention a person"
                    onMouseDown={event => event.preventDefault()}
                    onClick={() => insertTrigger('person')}
                    display="grid"
                    placeItems="center"
                    w="30px"
                    h="30px"
                    borderRadius="9px"
                    border="1px solid"
                    borderColor={border}
                    bg={subtle}
                    color={muted}
                    fontSize="14px"
                    fontWeight={600}
                    cursor="pointer"
                    transition="background 0.15s ease, color 0.15s ease"
                    _hover={{ color: ink }}
                  >
                    @
                  </Box>
                  <Box
                    as="button"
                    type="button"
                    aria-label="Mention a channel"
                    onMouseDown={event => event.preventDefault()}
                    onClick={() => insertTrigger('channel')}
                    display="grid"
                    placeItems="center"
                    w="30px"
                    h="30px"
                    borderRadius="9px"
                    border="1px solid"
                    borderColor={border}
                    bg={subtle}
                    color={muted}
                    fontSize="14px"
                    fontWeight={600}
                    cursor="pointer"
                    transition="background 0.15s ease, color 0.15s ease"
                    _hover={{ color: ink }}
                  >
                    #
                  </Box>
                  <Box as="span" ml="4px" color={muted} fontSize="11.5px">
                    {submitOnEnter ? 'Enter to post · Shift+Enter for a line' : 'Click Post to send'}
                  </Box>
                </Box>

                <Box
                  as="button"
                  type="button"
                  onClick={() => submit(value)}
                  disabled={empty}
                  px="16px"
                  h="34px"
                  borderRadius="9px"
                  border="none"
                  bg={dark ? '#f4f4f5' : '#18181b'}
                  color={dark ? '#18181b' : '#f4f4f5'}
                  fontSize="12.5px"
                  fontWeight={650}
                  cursor={empty ? 'not-allowed' : 'pointer'}
                  opacity={empty ? 0.45 : 1}
                  transition="opacity 0.15s ease, transform 0.15s ease"
                >
                  Post
                </Box>
              </Box>
            </Box>

            <Box
              w="100%"
              maxW="600px"
              mt="14px"
              px="14px"
              py="10px"
              borderRadius="12px"
              border="1px solid"
              borderColor={border}
              bg={subtle}
              color={muted}
              fontSize="11px"
              lineHeight={1.5}
            >
              <Box as="span" fontWeight={650} color={ink}>
                Stored value:
              </Box>{' '}
              <Box as="span" fontFamily="monospace" wordBreak="break-all">
                {stored || '—'}
              </Box>
              {lastPosted ? (
                <Box mt="6px">
                  <Box as="span" fontWeight={650} color={ink}>
                    Last post:
                  </Box>{' '}
                  <Box as="span" fontFamily="monospace" wordBreak="break-all">
                    {lastPosted}
                  </Box>
                </Box>
              ) : null}
            </Box>
          </Box>

          <Customize>
            <PreviewSwitch
              title="Submit on Enter"
              isChecked={submitOnEnter}
              onChange={value => updateProp('submitOnEnter', value)}
            />
            <PreviewSlider
              title="Suggestions"
              min={3}
              max={8}
              step={1}
              value={maxSuggestions}
              onChange={value => updateProp('maxSuggestions', value)}
            />
            <PreviewSlider
              title="Min Rows"
              min={1}
              max={5}
              step={1}
              value={minRows}
              onChange={value => updateProp('minRows', value)}
            />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={mentionInput} componentName="MentionInput" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default MentionInputDemo;
