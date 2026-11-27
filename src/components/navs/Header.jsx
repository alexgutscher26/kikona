import { useRef, useMemo, useState, useCallback } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Drawer,
  Flex,
  Icon,
  IconButton,
  Image,
  Kbd,
  Separator,
  Text,
  createListCollection
} from '@chakra-ui/react';
import { User2, HeartIcon, ArrowRight, MenuIcon, SearchIcon, X } from 'lucide-react';

import { GITHUB_URL } from '../../constants/Site';
import { colors } from '../../constants/colors';
import { useStars } from '../../hooks/useStars';
import { useSearch } from '../context/SearchContext/useSearch';
import { useOptions } from '../context/OptionsContext/useOptions';
import FadeContent from '../../content/Animations/FadeContent/FadeContent';

import Logo from '../../assets/logos/kinora-logo.svg';
import Star from '../../assets/common/star.svg';
import jsIcon from '../../assets/icons/js.svg';
import tsIcon from '../../assets/icons/ts.svg';
import cssIcon from '../../assets/icons/css.svg';
import twIcon from '../../assets/icons/tw.svg';

// ─── Constants ───────────────────────────────────────────────────────────────
const PREFS_CLOSE_DELAY = 150;

const ICON_MAP = { JS: jsIcon, TS: tsIcon, CSS: cssIcon, TW: twIcon };

const BUTTON_STYLES = {
  bg: colors.bgBody,
  border: `1px solid ${colors.borderPrimary}`,
  transition: 'background 0.3s',
  _hover: { background: colors.bgElevated }
};

const OPTION_ROW_STYLES = {
  align: 'center',
  justify: 'space-between',
  px: 2,
  py: 2,
  borderRadius: '10px',
  _hover: { bg: colors.bgElevated },
  transition: 'background 0.15s'
};

// ─── Sub-components ──────────────────────────────────────────────────────────
const SEARCH_SHORTCUT =
  typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/.test(navigator.platform) ? '⌘K' : 'Ctrl K';

const SearchButton = ({ onClick }) => (
  <Flex
    as="button"
    onClick={onClick}
    aria-label="Open command palette"
    title={`Open command palette (${SEARCH_SHORTCUT})`}
    fontSize="12px"
    h={10}
    pr={2.5}
    pl={3}
    rounded="full"
    fontWeight={600}
    align="center"
    gap={1}
    cursor="pointer"
    userSelect="none"
    {...BUTTON_STYLES}
  >
    <Icon as={SearchIcon} boxSize={4} color={colors.borderSecondary} />
    <Text mr={8} color={colors.accentMuted}>
      Search...
    </Text>
    <Kbd
      color={colors.accent}
      fontSize="10px"
      borderColor={colors.borderPrimary}
      borderRadius="50px"
      minW="20px"
      h="20px"
      px="6px"
      display="flex"
      alignItems="center"
      justifyContent="center"
      backgroundColor={colors.bgElevated}
      fontWeight={800}
    >
      {SEARCH_SHORTCUT}
    </Kbd>
  </Flex>
);

const OptionToggle = ({ items, value, onChange }) => (
  <Flex gap={1}>
    {items.map(item => (
      <Box
        key={item}
        as="button"
        onClick={() => onChange(item)}
        p={1.5}
        borderRadius="8px"
        bg={value === item ? colors.bgHover : 'transparent'}
        border={value === item ? `1px solid ${colors.borderSecondary}` : '1px solid transparent'}
        transition="all 0.15s"
        _hover={{ bg: colors.bgHover }}
        display="flex"
        alignItems="center"
        justifyContent="center"
      >
        <Image src={ICON_MAP[item]} alt={item} boxSize={4} />
      </Box>
    ))}
  </Flex>
);

const PreferencesMenu = ({
  isOpen,
  langItems,
  styleItems,
  languagePreset,
  stylePreset,
  onLanguageChange,
  onStyleChange
}) => (
  <Box
    position="absolute"
    top="100%"
    right={0}
    pt={2}
    opacity={isOpen ? 1 : 0}
    visibility={isOpen ? 'visible' : 'hidden'}
    transform={isOpen ? 'translateY(0)' : 'translateY(-8px)'}
    transition="all 0.2s cubic-bezier(0.4, 0, 0.2, 1)"
    zIndex={1000}
  >
    <Box
      bg={colors.bgCard}
      border={`1px solid ${colors.borderPrimary}`}
      borderRadius="16px"
      p={3}
      minW="200px"
      boxShadow="0 8px 32px rgba(0, 0, 0, 0.4)"
    >
      <Text fontSize="12px" fontWeight={600} color={colors.accentMuted} mb={1} px={1}>
        Preferences
      </Text>

      <Flex direction="column" gap={1}>
        <Flex {...OPTION_ROW_STYLES}>
          <Text fontSize="13px" color="#fff" fontWeight={500}>
            Language
          </Text>
          <OptionToggle items={langItems} value={languagePreset} onChange={onLanguageChange} />
        </Flex>

        <Flex {...OPTION_ROW_STYLES}>
          <Text fontSize="13px" color="#fff" fontWeight={500}>
            Styling
          </Text>
          <OptionToggle items={styleItems} value={stylePreset} onChange={onStyleChange} />
        </Flex>

        <Box h="1px" bg={colors.borderPrimary} my={1} />

        <Flex
          gap={2}
          p={2}
          borderRadius="12px"
          alignItems="center"
          as={RouterLink}
          to="/favorites"
          _hover={{ bg: colors.bgElevated, textDecoration: 'none' }}
        >
          <Flex align="center" justify="center" w={6} h={6} borderRadius="6px" bg={colors.primary}>
            <Icon as={HeartIcon} color="#fff" boxSize={3} />
          </Flex>
          <Text fontSize="13px" color="#fff" fontWeight={500}>
            Favorites
          </Text>
        </Flex>
      </Flex>
    </Box>
  </Box>
);

const MobileDrawer = ({ isOpen, onClose }) => (
  <Drawer.Root placement="top" open={isOpen} onOpenChange={onClose}>
    <Drawer.Backdrop zIndex={1000} mt="50px" />
    <Drawer.Positioner zIndex={1001} mt="50px" h="calc(100vh - 50px)">
      <Drawer.Content bg={colors.bgBody} h="100%" w="100vw">
        <Drawer.Body p={0}>
          <Flex direction="column">
            <Flex align="center" justify="space-between" h="57px" px={6} mb={6} borderBottom="1px solid #ffffff1c">
              <Image src={Logo} alt="Logo" h="25px" />
              <IconButton
                aria-label="Close Menu"
                size="md"
                onClick={onClose}
                bg="transparent"
                color={colors.accent}
                _hover={{ bg: colors.bgElevated }}
              >
                <Icon as={X} boxSize={4} />
              </IconButton>
            </Flex>

            <Flex direction="column" px={6} gap={2}>
              <Text fontWeight="bold" color="#fff">
                Useful Links
              </Text>

              <RouterLink to="/get-started/index" onClick={onClose} style={{ color: colors.accentMuted }}>
                Back to Docs
              </RouterLink>

              <RouterLink to="/favorites" onClick={onClose} style={{ color: colors.accentMuted }}>
                Favorites
              </RouterLink>

              <RouterLink to="/whats-new" onClick={onClose} style={{ color: colors.accentMuted }}>
                What&apos;s new
              </RouterLink>

              <RouterLink to="/collections" onClick={onClose} style={{ color: colors.accentMuted }}>
                Collections
              </RouterLink>

              <RouterLink to="/compare" onClick={onClose} style={{ color: colors.accentMuted }}>
                Compare components
              </RouterLink>

              <Separator my={4} borderColor={colors.borderPrimary} />

              <Text fontWeight="bold" color="#fff">
                Other
              </Text>
              <RouterLink to={GITHUB_URL} target="_blank" onClick={onClose} style={{ color: colors.accentMuted }}>
                GitHub <Icon boxSize={4} as={ArrowRight} transform="rotate(-45deg)" />
              </RouterLink>
              <RouterLink
                to="https://x.com/kinora"
                target="_blank"
                onClick={onClose}
                style={{ color: colors.accentMuted }}
              >
                Who made this? <Icon boxSize={4} as={ArrowRight} transform="rotate(-45deg)" />
              </RouterLink>
            </Flex>
          </Flex>
        </Drawer.Body>
      </Drawer.Content>
    </Drawer.Positioner>
  </Drawer.Root>
);

// ─── Main Component ──────────────────────────────────────────────────────────
const Header = () => {
  const langCollection = useMemo(() => createListCollection({ items: ['JS', 'TS'] }), []);
  const styleCollection = useMemo(() => createListCollection({ items: ['CSS', 'TW'] }), []);

  const { languagePreset, setLanguagePreset, stylePreset, setStylePreset } = useOptions();
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const { toggleSearch } = useSearch();
  const stars = useStars();

  const starCountRef = useRef(null);
  const prefsTimeoutRef = useRef(null);
  const [prefsOpen, setPrefsOpen] = useState(false);

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const handlePrefsEnter = useCallback(() => {
    if (prefsTimeoutRef.current) clearTimeout(prefsTimeoutRef.current);
    setPrefsOpen(true);
  }, []);

  const handlePrefsLeave = useCallback(() => {
    prefsTimeoutRef.current = setTimeout(() => setPrefsOpen(false), PREFS_CLOSE_DELAY);
  }, []);

  const openGitHub = useCallback(() => window.open(GITHUB_URL, '_blank'), []);

  return (
    <Box zIndex={100} className="main-nav">
      <Flex className="nav-items" h={20} alignItems="center" justifyContent="space-between" px={4}>
        <RouterLink to="/" className="logo">
          <Image src={Logo} alt="Logo" className="cursor-target" />
        </RouterLink>

        <IconButton
          aria-label="Open Menu"
          size="md"
          display={{ md: 'none' }}
          onClick={() => setDrawerOpen(true)}
          bg="transparent"
          color={colors.accent}
          _hover={{ bg: colors.bgElevated }}
        >
          <MenuIcon size="1.3em" />
        </IconButton>

        <Flex display={{ base: 'none', md: 'flex' }} alignItems="center" gap={2}>
          <FadeContent blur>
            <SearchButton onClick={toggleSearch} />
          </FadeContent>

          <FadeContent blur>
            <Box position="relative" onMouseEnter={handlePrefsEnter} onMouseLeave={handlePrefsLeave}>
              <Flex
                as="button"
                align="center"
                justify="center"
                w={10}
                h={10}
                borderRadius="full"
                cursor="pointer"
                transition="all 0.2s"
                {...BUTTON_STYLES}
              >
                <Icon as={User2} boxSize={4} color={colors.accent} />
              </Flex>

              <PreferencesMenu
                isOpen={prefsOpen}
                langItems={langCollection.items}
                styleItems={styleCollection.items}
                languagePreset={languagePreset}
                stylePreset={stylePreset}
                onLanguageChange={setLanguagePreset}
                onStyleChange={setStylePreset}
              />
            </Box>
          </FadeContent>

          <FadeContent blur>
            <button className="cta-button-docs" onClick={openGitHub}>
              Star On GitHub
              <span ref={starCountRef}>
                <img src={Star} alt="Star Icon" />
                {stars}
              </span>
            </button>
          </FadeContent>
        </Flex>
      </Flex>

      <MobileDrawer isOpen={isDrawerOpen} onClose={closeDrawer} />
    </Box>
  );
};

export default Header;
