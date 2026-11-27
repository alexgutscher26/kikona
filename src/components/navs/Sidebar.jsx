import { useRef, useState, useCallback, useMemo, memo, useEffect, Fragment, lazy, Suspense } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Box, Flex, VStack, Text, Stack, Icon, IconButton, Drawer, Image, Separator } from '@chakra-ui/react';
import { ArrowRight, LayoutGrid, SearchIcon, XIcon } from 'lucide-react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  DashboardSquare01Icon,
  Image01Icon,
  Motion01Icon,
  PuzzleIcon,
  MousePointerClickIcon,
  TextFontIcon
} from '@hugeicons/core-free-icons';

import { colors } from '../../constants/colors';

import { useTransition } from '../../hooks/useTransition';
import usePreviewMediaAllowed from '../../hooks/usePreviewMediaAllowed';
import { CATEGORIES, TOTAL_COMPONENTS } from '../../constants/Categories';
import { NEW, UPDATED } from '../../constants/Badges';
import { componentMap } from '../../constants/Components';

import Logo from '../../assets/logos/kinora-logo.svg';

const SidebarHoverPreview = lazy(() => import('./SidebarHoverPreview'));

// ─── Constants ───────────────────────────────────────────────────────────────
const SCROLL_OFFSET = 100;

const ICON_BUTTON_STYLES = {
  rounded: '10px',
  border: '1px solid transparent',
  bg: 'var(--surface-ghost-track)',
  _hover: { bg: 'var(--surface-ghost-hover)' }
};

const ARROW_ICON_PROPS = { boxSize: 4, transform: 'rotate(-45deg)' };

const BOTTOM_ENTER_PX = 8;
const BOTTOM_EXIT_PX = 48;
const PREVIEW_WIDTH = 304;
const PREVIEW_HEIGHT = 226;
const PREVIEW_DELAY = 260;

// ─── Utility Functions ───────────────────────────────────────────────────────
const scrollToTop = () => window.scrollTo(0, 0);
const slug = str => str.replace(/\s+/g, '-').toLowerCase();

const PICKER = [
  { key: 'all', label: 'All', icon: DashboardSquare01Icon },
  { key: 'text-animations', label: 'Text Animations', icon: TextFontIcon },
  { key: 'components', label: 'Components', icon: PuzzleIcon },
  { key: 'micro', label: 'Micro', icon: MousePointerClickIcon },
  { key: 'animations', label: 'Animations', icon: Motion01Icon },
  { key: 'backgrounds', label: 'Backgrounds', icon: Image01Icon }
];

const useScrollEdges = ref => {
  const [edges, setEdges] = useState({ isAtTop: true, isAtBottom: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const handleScroll = () => {
      const remaining = el.scrollHeight - el.scrollTop - el.clientHeight;
      setEdges(previous => ({
        isAtTop: el.scrollTop <= 2,
        isAtBottom: previous.isAtBottom ? remaining <= BOTTOM_EXIT_PX : remaining <= BOTTOM_ENTER_PX
      }));
    };

    el.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => el.removeEventListener('scroll', handleScroll);
  }, [ref]);

  return edges;
};

// ─── Sub-components ──────────────────────────────────────────────────────────
const UsefulLinks = ({ onClose }) => (
  <>
    <Separator my={4} />
    <Text color="#a6a6a6" mb={3}>
      Useful Links
    </Text>
    <Flex direction="column" gap={2}>
      {[
        { to: '/whats-new', label: "What's new" },
        { to: '/collections', label: 'Collections' },
        { to: '/compare', label: 'Compare components' },
        { to: '/showcase', label: 'Showcase' },
        { to: 'https://github.com/kinora-ui/kinora', label: 'GitHub', external: true },
        { to: 'https://x.com/kinora', label: 'Who made this?', external: true }
      ].map(({ to, label, external }) => (
        <Link key={to} to={to} target={external ? '_blank' : undefined} onClick={onClose} display="block" mb={2}>
          <Flex alignItems="center" gap="4px">
            <span>{label}</span>
            <Icon as={ArrowRight} {...ARROW_ICON_PROPS} />
          </Flex>
        </Link>
      ))}
    </Flex>
  </>
);

const MainDrawer = ({ isOpen, onClose, categories, location, pendingActivePath, onNavigation, isTransitioning }) => (
  <Drawer.Root open={isOpen} onOpenChange={onClose} placement="left" size="full">
    <Drawer.Backdrop mt="50px" h="calc(100vh - 50px)" />
    <Drawer.Positioner
      w="100vw"
      maxW="100vw"
      mt="50px"
      h="calc(100vh - 50px)"
      sx={{
        transition: 'transform 0.3s ease',
        "&[data-state='closed']": { transform: 'translateX(-100%)' },
        "&[data-state='open']": { transform: 'translateX(0)' }
      }}
    >
      <Drawer.Content bg={colors.bgBody} h="100%">
        <Drawer.Header h="72px" py={2} borderBottom="1px solid #ffffff1c" className="sidebar-logo">
          <Flex align="center" justify="space-between" w="100%">
            <Link to="/">
              <Image src={Logo} alt="Logo" h="28px" />
            </Link>
            <IconButton {...ICON_BUTTON_STYLES} aria-label="Close" onClick={onClose}>
              <Icon as={XIcon} color="#fff" />
            </IconButton>
          </Flex>
        </Drawer.Header>
        <Drawer.Body pb="6em">
          <VStack align="stretch" spacing={5} mt={8}>
            {categories.map((cat, i) => (
              <Box key={cat.name}>
                <Category
                  category={cat}
                  location={location}
                  pendingActivePath={pendingActivePath}
                  handleClick={onClose}
                  handleTransitionNavigation={onNavigation}
                  itemRefs={{}}
                  isTransitioning={isTransitioning}
                  isFirstCategory={i === 0}
                />
              </Box>
            ))}
          </VStack>
          <UsefulLinks onClose={onClose} />
        </Drawer.Body>
      </Drawer.Content>
    </Drawer.Positioner>
  </Drawer.Root>
);

const SponsorsDrawer = ({ isOpen, onClose }) => (
  <Drawer.Root open={isOpen} onOpenChange={onClose} placement="left" size="full">
    <Drawer.Backdrop />
    <Drawer.Positioner
      w="100vw"
      maxW="100vw"
      sx={{
        transition: 'transform 0.3s ease',
        "&[data-state='closed']": { transform: 'translateX(-100%)' },
        "&[data-state='open']": { transform: 'translateX(0)' }
      }}
    >
      <Drawer.Content bg={colors.bgBody}>
        <Drawer.Body p={0}>
          <Box position="relative" p="1em" pt="3.5em">
            <IconButton
              {...ICON_BUTTON_STYLES}
              aria-label="Close"
              onClick={onClose}
              position="absolute"
              top="1em"
              right="1em"
              zIndex={2}
            >
              <Icon as={XIcon} color="#fff" />
            </IconButton>
          </Box>
        </Drawer.Body>
      </Drawer.Content>
    </Drawer.Positioner>
  </Drawer.Root>
);

const Category = memo(
  ({
    category,
    handleClick,
    handleTransitionNavigation,
    location,
    pendingActivePath,
    itemRefs,
    isTransitioning,
    isFirstCategory,
    showFavorites,
    onPreviewEnter,
    onPreviewMove,
    onPreviewLeave,
    basePath = ''
  }) => {
    const prefix = category.name === 'Get Started' ? '' : basePath;
    const items = useMemo(
      () =>
        category.subcategories.map(sub => {
          const path = `${prefix}/${slug(category.name)}/${slug(sub)}`;
          const activePath = pendingActivePath || location.pathname;
          return {
            sub,
            path,
            isActive: activePath === path,
            isNew: NEW.includes(sub),
            isUpdated: UPDATED.includes(sub)
          };
        }),
      [category.name, category.subcategories, location.pathname, pendingActivePath, prefix]
    );

    return (
      <Box>
        <Text className="category-name" mb={2} mt={isFirstCategory ? 0 : 4}>
          {category.name}
        </Text>
        <Stack className="sidebar-link-stack" spacing={0.5} pl={4} borderLeft="1px solid #2F293A" position="relative">
          {items.map(({ sub, path, isActive, isNew, isUpdated }) => (
            <Link
              key={path}
              ref={el => {
                if (itemRefs.current) itemRefs.current[path] = el;
              }}
              to={path}
              className={`sidebar-item ${isActive ? 'active-sidebar-item' : ''} ${isTransitioning ? 'transitioning' : ''}`}
              onClick={e => {
                e.preventDefault();
                handleTransitionNavigation ? handleTransitionNavigation(path, sub) : handleClick();
              }}
              onMouseEnter={event => onPreviewEnter?.(category.name, sub, event)}
              onMouseMove={event => onPreviewMove?.(event)}
              onMouseLeave={onPreviewLeave}
              onFocus={event => onPreviewEnter?.(category.name, sub, event)}
              onBlur={onPreviewLeave}
            >
              {sub}
              {isNew && <span className="new-tag">New</span>}
              {isUpdated && <span className="updated-tag">Updated</span>}
            </Link>
          ))}
          {showFavorites && (
            <Link
              ref={el => {
                if (itemRefs.current) itemRefs.current['/favorites'] = el;
              }}
              to="/favorites"
              className={`sidebar-item ${location.pathname === '/favorites' ? 'active-sidebar-item' : ''}`}
              onClick={handleClick}
            >
              Favorites
            </Link>
          )}
        </Stack>
      </Box>
    );
  }
);

Category.displayName = 'Category';

// ─── Main Component ──────────────────────────────────────────────────────────
const Sidebar = () => {
  // State
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [isSponsorsOpen, setSponsorsOpen] = useState(false);
  const [pendingActivePath, setPendingActivePath] = useState(null);
  const [sidebarFilter, setSidebarFilter] = useState('');
  const [sidebarPreview, setSidebarPreview] = useState(null);
  const [pickerTip, setPickerTip] = useState(null);
  const [previewPosition, setPreviewPosition] = useState({ x: 260, y: 100 });

  // Refs
  const sidebarContainerRef = useRef(null);
  const itemRefs = useRef({});
  const previewShowTimerRef = useRef(null);
  const previewHideTimerRef = useRef(null);
  const metadataByPathRef = useRef(null);

  // Hooks
  const location = useLocation();
  const navigate = useNavigate();
  const previewMediaAllowed = usePreviewMediaAllowed();
  const { startTransition, isTransitioning } = useTransition();
  const { isAtTop: isSidebarAtTop, isAtBottom: isSidebarAtBottom } = useScrollEdges(sidebarContainerRef);
  const sidebarFilterQuery = sidebarFilter.trim().toLowerCase();
  const focusSlug = location.pathname.match(/^\/c\/([^/]+)/)?.[1] ?? null;
  const basePath = focusSlug ? '/c' : '';
  const onIndexPage = location.pathname === '/get-started/index';
  const pickerIndex = Math.max(
    0,
    PICKER.findIndex(option => option.key === (focusSlug ?? 'all'))
  );
  const pickCategory = useCallback(
    key => {
      setPickerTip(null);
      if (key === 'all') {
        if (!focusSlug) return;
        const rest = location.pathname.replace(/^\/c/, '');
        navigate(rest.split('/').filter(Boolean).length >= 2 ? rest : '/get-started/index');
        return;
      }
      if (key !== focusSlug) navigate(`/c/${key}`);
    },
    [focusSlug, location.pathname, navigate]
  );
  const filterCount = focusSlug
    ? (CATEGORIES.find(category => slug(category.name) === focusSlug)?.subcategories.length ?? TOTAL_COMPONENTS)
    : TOTAL_COMPONENTS;
  const sidebarCategories = useMemo(
    () =>
      CATEGORIES.map((category, index) => ({
        ...category,
        index,
        subcategories:
          sidebarFilterQuery && !category.name.toLowerCase().includes(sidebarFilterQuery)
            ? category.subcategories.filter(item => item.toLowerCase().includes(sidebarFilterQuery))
            : category.subcategories
      })).filter(category => !focusSlug || category.index === 0 || slug(category.name) === focusSlug),
    [sidebarFilterQuery, focusSlug]
  );
  const showSidebarFavorites = !sidebarFilterQuery || 'favorites saved'.includes(sidebarFilterQuery);
  const sidebarHasResults =
    showSidebarFavorites || sidebarCategories.some(category => category.subcategories.length > 0);
  const sidebarResultCount =
    sidebarCategories.reduce((total, category) => total + category.subcategories.length, 0) +
    (showSidebarFavorites ? 1 : 0);
  const firstVisibleCategory = sidebarCategories.find(
    category => category.subcategories.length > 0 || (category.index === 0 && showSidebarFavorites)
  )?.name;

  // Helpers
  const findActiveElement = useCallback(() => {
    const activePath = pendingActivePath || location.pathname;
    const directMatch = itemRefs.current[activePath];
    if (directMatch) return directMatch;
    for (const category of CATEGORIES) {
      const prefix = category.name === 'Get Started' ? '' : basePath;
      const activeItem = category.subcategories.find(
        sub => activePath === `${prefix}/${slug(category.name)}/${slug(sub)}`
      );
      if (activeItem) return itemRefs.current[`${prefix}/${slug(category.name)}/${slug(activeItem)}`];
    }
    return null;
  }, [location.pathname, pendingActivePath, basePath]);

  const scrollActiveItemIntoView = useCallback(() => {
    const activeEl = findActiveElement();
    if (!activeEl || !sidebarContainerRef.current) return;

    const containerRect = sidebarContainerRef.current.getBoundingClientRect();
    const elementRect = activeEl.getBoundingClientRect();

    const isOutOfView =
      elementRect.top < containerRect.top + SCROLL_OFFSET || elementRect.bottom > containerRect.bottom - SCROLL_OFFSET;

    if (isOutOfView) {
      sidebarContainerRef.current.scrollTo({
        top: sidebarContainerRef.current.scrollTop + (elementRect.top - containerRect.top) - SCROLL_OFFSET,
        behavior: 'smooth'
      });
    }
  }, [findActiveElement]);

  // Handlers
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const createNavigationHandler = useCallback(
    shouldCloseDrawer => async (path, subcategory) => {
      if (isTransitioning || location.pathname === path) return;

      if (shouldCloseDrawer) closeDrawer();
      setPendingActivePath(path);

      await startTransition(slug(subcategory), componentMap, () => {
        navigate(path);
        scrollToTop();
        setPendingActivePath(null);
      });
    },
    [isTransitioning, location.pathname, startTransition, navigate, closeDrawer]
  );

  const handleTransitionNavigation = useMemo(() => createNavigationHandler(false), [createNavigationHandler]);

  const handleMobileNavigation = useMemo(() => createNavigationHandler(true), [createNavigationHandler]);

  const updatePreviewPosition = useCallback(event => {
    const itemRect = event.currentTarget.getBoundingClientRect();
    const sidebarRect = event.currentTarget.closest('nav')?.getBoundingClientRect();
    const pointerX = event.clientX || itemRect.left + itemRect.width / 2;
    const pointerY = event.clientY || itemRect.top + itemRect.height / 2;
    const sidebarLeft = sidebarRect?.left ?? 16;
    const sidebarWidth = sidebarRect?.width ?? 256;
    const sidebarRight = sidebarRect?.right ?? sidebarLeft + sidebarWidth;
    const pointerProgress = Math.max(0, Math.min(1, (pointerX - sidebarLeft) / sidebarWidth));
    const horizontalDrift = (pointerProgress - 0.5) * 12;
    const nextX = Math.min(window.innerWidth - PREVIEW_WIDTH - 16, sidebarRight + 16 + horizontalDrift);
    const minY = sidebarRect?.top ?? 76;
    const maxY = Math.max(minY, window.innerHeight - PREVIEW_HEIGHT - 16);
    const nextY = Math.max(minY, Math.min(maxY, pointerY - PREVIEW_HEIGHT / 2));

    setPreviewPosition({ x: nextX, y: nextY });
  }, []);

  const handlePreviewEnter = useCallback(
    async (categoryName, componentName, event) => {
      if (!previewMediaAllowed || categoryName === 'Get Started') return;

      updatePreviewPosition(event);
      const key = `/${slug(categoryName)}/${slug(componentName)}`;
      if (!metadataByPathRef.current) {
        const { componentMetadata } = await import('../../constants/Information');
        metadataByPathRef.current = new Map(
          Object.values(componentMetadata).map(metadata => [new URL(metadata.docsUrl).pathname, metadata])
        );
      }
      const metadata = metadataByPathRef.current.get(key);
      if (!metadata?.videoUrl) return;

      clearTimeout(previewShowTimerRef.current);
      clearTimeout(previewHideTimerRef.current);

      const videoBase = metadata.videoUrl.replace(/\.(webm|mp4)$/i, '');
      const delay = sidebarPreview ? 70 : PREVIEW_DELAY;
      previewShowTimerRef.current = setTimeout(() => {
        setSidebarPreview({
          key,
          title: componentName,
          items: [{ label: categoryName, videoBase }]
        });
      }, delay);
    },
    [previewMediaAllowed, sidebarPreview, updatePreviewPosition]
  );

  const handlePreviewMove = useCallback(
    event => {
      if (previewMediaAllowed) updatePreviewPosition(event);
    },
    [previewMediaAllowed, updatePreviewPosition]
  );

  const handlePreviewLeave = useCallback(() => {
    clearTimeout(previewShowTimerRef.current);
    clearTimeout(previewHideTimerRef.current);
    previewHideTimerRef.current = setTimeout(() => setSidebarPreview(null), 90);
  }, []);

  // Effects
  useEffect(() => {
    const timer = setTimeout(scrollActiveItemIntoView, 100);
    return () => clearTimeout(timer);
  }, [location.pathname, scrollActiveItemIntoView]);

  useEffect(() => {
    if (pendingActivePath && location.pathname === pendingActivePath) {
      setPendingActivePath(null);
    }
  }, [location.pathname, pendingActivePath]);

  useEffect(() => {
    setSidebarPreview(null);
    clearTimeout(previewShowTimerRef.current);
    clearTimeout(previewHideTimerRef.current);
  }, [location.pathname, sidebarFilter]);

  useEffect(() => {
    if (!previewMediaAllowed) setSidebarPreview(null);
  }, [previewMediaAllowed]);

  useEffect(
    () => () => {
      clearTimeout(previewShowTimerRef.current);
      clearTimeout(previewHideTimerRef.current);
    },
    []
  );

  return (
    <>
      <MainDrawer
        isOpen={isDrawerOpen}
        onClose={closeDrawer}
        categories={CATEGORIES}
        location={location}
        pendingActivePath={pendingActivePath}
        onNavigation={handleMobileNavigation}
        isTransitioning={isTransitioning}
      />

      <SponsorsDrawer isOpen={isSponsorsOpen} onClose={() => setSponsorsOpen(false)} />

      <Box
        as="nav"
        position="fixed"
        top="calc(var(--docs-header-height) + 16px)"
        left="16px"
        h="calc(100vh - var(--docs-header-height) - 32px)"
        w={{ base: 0, md: '256px' }}
        maxW="256px"
        p={0}
        overflow="hidden"
        className="sidebar"
      >
        <Link
          to="/get-started/index"
          className="sidebar-browse"
          aria-current={onIndexPage ? 'page' : undefined}
          tabIndex={onIndexPage ? -1 : undefined}
          onClick={scrollToTop}
        >
          <LayoutGrid size={13} strokeWidth={2} aria-hidden="true" className="sidebar-browse__icon" />
          <span key={onIndexPage ? 'current' : 'browse'} className="sidebar-browse__label">
            {onIndexPage ? 'Viewing all components' : 'Browse all components'}
          </span>
        </Link>

        <div
          className="sidebar-picker"
          role="tablist"
          aria-label="Category"
          style={{ '--sp-i': pickerIndex, '--sp-n': PICKER.length }}
          onMouseLeave={() => setPickerTip(null)}
        >
          <span className="sidebar-picker__pill" aria-hidden="true" />
          {PICKER.map((option, i) => (
            <button
              key={option.key}
              type="button"
              role="tab"
              aria-selected={i === pickerIndex}
              aria-label={option.label}
              className="sidebar-picker__item"
              data-active={i === pickerIndex ? '' : undefined}
              onClick={() => pickCategory(option.key)}
              onMouseEnter={event => {
                const item = event.currentTarget.getBoundingClientRect();
                const nav = event.currentTarget.closest('nav')?.getBoundingClientRect();
                setPickerTip({
                  label: option.label,
                  x: (nav?.right ?? item.right) + 10,
                  y: item.top + item.height / 2
                });
              }}
              onFocus={event => {
                const item = event.currentTarget.getBoundingClientRect();
                const nav = event.currentTarget.closest('nav')?.getBoundingClientRect();
                setPickerTip({
                  label: option.label,
                  x: (nav?.right ?? item.right) + 10,
                  y: item.top + item.height / 2
                });
              }}
              onBlur={() => setPickerTip(null)}
            >
              <HugeiconsIcon icon={option.icon} size={18} strokeWidth={1.8} />
            </button>
          ))}
        </div>

        <label className="sidebar-filter">
          <SearchIcon size={13} aria-hidden="true" />
          <input
            value={sidebarFilter}
            onChange={event => setSidebarFilter(event.target.value)}
            placeholder={`Filter ${filterCount} components...`}
            aria-label="Filter sidebar navigation"
          />
        </label>
        <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {sidebarFilterQuery
            ? `${sidebarResultCount} ${sidebarResultCount === 1 ? 'page' : 'pages'} match ${sidebarFilter}`
            : ''}
        </p>

        <Box
          className={`sidebar-scroll-shell ${isSidebarAtTop ? 'is-at-top' : ''} ${isSidebarAtBottom ? 'is-at-bottom' : ''}`}
        >
          <Box ref={sidebarContainerRef} className="sidebar-scroll">
            <VStack align="stretch" spacing={4}>
              {sidebarCategories.map(cat => (
                <Fragment key={cat.name}>
                  {(cat.subcategories.length > 0 || (cat.index === 0 && showSidebarFavorites)) && (
                    <Category
                      key={cat.name}
                      category={cat}
                      location={location}
                      pendingActivePath={pendingActivePath}
                      handleClick={scrollToTop}
                      handleTransitionNavigation={handleTransitionNavigation}
                      itemRefs={itemRefs}
                      isTransitioning={isTransitioning}
                      isFirstCategory={cat.name === firstVisibleCategory}
                      showFavorites={cat.index === 0 && showSidebarFavorites}
                      onPreviewEnter={handlePreviewEnter}
                      onPreviewMove={handlePreviewMove}
                      onPreviewLeave={handlePreviewLeave}
                      basePath={basePath}
                    />
                  )}
                </Fragment>
              ))}
              {!sidebarHasResults && <Text className="sidebar-filter-empty">No matching pages</Text>}
            </VStack>
          </Box>
        </Box>
      </Box>

      {pickerTip && (
        <div
          key="picker-tip"
          className="sidebar-picker-tip"
          role="tooltip"
          style={{ left: pickerTip.x, top: pickerTip.y, transform: 'translateY(-50%)' }}
        >
          {pickerTip.label}
        </div>
      )}

      {previewMediaAllowed && sidebarPreview && (
        <Suspense fallback={null}>
          <SidebarHoverPreview preview={sidebarPreview} x={previewPosition.x} y={previewPosition.y} />
        </Suspense>
      )}
    </>
  );
};

export default Sidebar;
