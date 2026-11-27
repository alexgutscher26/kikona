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
import PreviewInput from '../../components/common/Preview/PreviewInput';

import FacebookCard from '../../content/Components/FacebookCard/FacebookCard';
import { facebookCard } from '../../constants/code/Components/facebookCardCode';
import avatar from '../../assets/logos/kinora-sticker.png';

const DEFAULT_PROPS = {
  username: 'kinora.ui',
  name: 'Kinora UI',
  bio: 'Designing micro-interactions and animated React components for the modern web.',
  friends: '15K',
  mutualFriends: '23',
  text: 'Connect on',
  linkText: 'Facebook',
  enableLinkTilt: true,
  linkTiltMaxRotate: 5,
  enableCardTilt: true,
  cardTiltMaxRotate: 5
};

const FacebookCardDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const {
    username,
    name,
    bio,
    friends,
    mutualFriends,
    text,
    linkText,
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
      { name: 'username', type: 'string', default: '-', description: 'The Facebook username or page handle.' },
      { name: 'name', type: 'string', default: '"Facebook User"', description: 'The display name of the profile.' },
      {
        name: 'avatarUrl',
        type: 'string',
        default: '""',
        description: 'Profile image. Empty shows the first letter of the name.'
      },
      {
        name: 'bannerUrl',
        type: 'string',
        default: '""',
        description: 'Cover image. Empty shows a soft blue gradient.'
      },
      {
        name: 'bio',
        type: 'string',
        default: '"This is a placeholder bio for Facebook."',
        description: 'Short bio, clamped to two lines.'
      },
      { name: 'friends', type: 'number | string', default: '"1.2K"', description: 'Number or formatted friend count.' },
      {
        name: 'mutualFriends',
        type: 'number | string',
        default: '"12"',
        description: 'Number or formatted mutual friend count.'
      },
      { name: 'text', type: 'string', default: '"Connect on"', description: 'Label before the link.' },
      { name: 'linkText', type: 'string', default: '"Facebook"', description: 'Anchor text that opens on click.' },
      {
        name: 'href',
        type: 'string',
        default: '""',
        description: 'Custom profile URL. Empty uses facebook.com/username.'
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
      { name: 'popoverClassName', type: 'string', default: '""', description: 'Extra classes for the card.' },
      { name: 'linkClassName', type: 'string', default: '""', description: 'Extra classes for the anchor.' },
      { name: 'labelClassName', type: 'string', default: '""', description: 'Extra classes for the label.' }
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
            h={500}
            overflow="hidden"
            display="flex"
            alignItems="flex-end"
            justifyContent="center"
            bg={panel}
            color={ink}
            pb="88px"
            px={6}
          >
            <FacebookCard
              username={username}
              name={name}
              avatarUrl={avatar}
              bannerUrl="/assets/demo/day-landscape.webp"
              bio={bio}
              friends={friends}
              mutualFriends={mutualFriends}
              text={text}
              linkText={linkText}
              enableLinkTilt={enableLinkTilt}
              linkTiltMaxRotate={linkTiltMaxRotate}
              enableCardTilt={enableCardTilt}
              cardTiltMaxRotate={cardTiltMaxRotate}
              dark={dark}
            />
          </Box>

          <Customize>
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
          <CodeExample codeObject={facebookCard} componentName="FacebookCard" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default FacebookCardDemo;
