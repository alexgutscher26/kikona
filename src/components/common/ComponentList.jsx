import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Box, Flex, Icon, IconButton, Portal, Select, Text, createListCollection } from '@chakra-ui/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowDown01Icon, Cancel01Icon, Search01Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Shuffle } from 'lucide-react';
import { parseAsString, useQueryState } from 'nuqs';
import { FiTrash2 } from 'react-icons/fi';
import { RiHeartFill, RiHeartLine } from 'react-icons/ri';
import { toast } from 'sonner';
import { announce } from '../../utils/announce';
import { componentMetadata } from '../../constants/Information';
import { rankComponentSearch } from '../../utils/componentSearch';
import { mediaUrl } from '../../utils/media';
import { componentPath, fromPascal, slugify } from '../../utils/componentPath';
import { getBundleKb } from '../../utils/bundleSize';
import { getCopyCounts } from '../../utils/copyCounts';
import { collectTags, tagsFor } from '../../utils/tags';
import {
  getSavedComponents,
  isComponentSaved,
  removeSavedComponent,
  toggleSavedComponent
} from '../../utils/favorites';
// import { ArrowRightIcon } from 'lucide-react';
// import Aurora from '../../content/Backgrounds/Aurora/Aurora';
import { colors } from '../../constants/colors';
import { CATEGORIES } from '../../constants/Categories';
import { componentMap } from '../../constants/Components';
import { NEW_KEYS } from '../../constants/Badges';
import usePreviewMediaAllowed from '../../hooks/usePreviewMediaAllowed';
import { useColorMode } from '../setup/color-mode';
import { FluidSelectContent } from './FluidMenuContent';
import ResponsivePoster from './ResponsivePoster';
import Breadcrumbs from './Breadcrumbs';
import '../../css/docs-overview.css';

const CARD_RADIUS = 16;
const SORT_NAME = 'A to Z';
const SORT_NEWEST = 'Newest';
const SORT_MOST_COPIED = 'Most copied';
const SORT_SMALLEST = 'Smallest bundle';
const SORT_SLUGS = {
  [SORT_NAME]: 'az',
  [SORT_NEWEST]: 'newest',
  [SORT_MOST_COPIED]: 'copied',
  [SORT_SMALLEST]: 'smallest'
};
const SORT_FROM_SLUG = Object.fromEntries(
  Object.entries(SORT_SLUGS).map(([label, value]) => [value, label])
);
const EMPTY_SET = new Set();

const FAV_BTN_STYLE = {
  size: 'xs',
  variant: 'unstyled',
  borderRadius: '8px',
  position: 'absolute',
  top: '8px',
  right: '8px',
  zIndex: 2,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  w: '28px',
  h: '28px',
  minW: 'unset',
  bg: 'rgba(0,0,0,0.4)',
  backdropFilter: 'var(--surface-ghost-blur)',
  border: '1px solid transparent',
  boxShadow: 'var(--surface-ghost-highlight)',
  transition: 'opacity 0.2s ease, background-color 0.2s ease, transform 0.2s ease',
  _focus: { opacity: 1, pointerEvents: 'auto' },
  _hover: { bg: 'rgba(0,0,0,0.6)', transform: 'scale(1.1)' }
};

const PILL_BTN_STYLE = {
  px: 4,
  h: '36px',
  borderRadius: '10px',
  cursor: 'pointer',
  border: '1px solid transparent',
  transition: 'background var(--transition-base), transform var(--dur-press) var(--ease-out)',
  color: 'var(--text-primary)',
  fontSize: '13px',
  fontWeight: 500,
  bg: 'var(--surface-ghost-track)',
  backdropFilter: 'var(--surface-ghost-blur)',
  _hover: { background: 'var(--surface-ghost-hover)' },
  _active: { transform: 'scale(0.97)' }
};

const ToolbarSelect = ({ collection, value, onChange, name, label, width, disabled, ...rootProps }) => (
  <Select.Root
    {...rootProps}
    collection={collection}
    value={[value]}
    onValueChange={({ value: next }) => onChange(next[0])}
    positioning={{ sameWidth: true, gutter: 8 }}
    width={{ base: '100%', md: width }}
    disabled={disabled}
  >
    <Select.HiddenSelect name={name} />
    <Select.Control>
      <Select.Trigger className="docs-tool docs-select-trigger" aria-label={label}>
        <Select.ValueText>{value}</Select.ValueText>
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          size={14}
          strokeWidth={1.8}
          className="docs-tool-chevron"
          aria-hidden="true"
        />
      </Select.Trigger>
    </Select.Control>
    <Portal>
      <Select.Positioner>
        <FluidSelectContent>
          {collection.items.map(option => (
            <Select.Item key={option} item={option} className="docs-menu-item">
              {option}
              <Select.ItemIndicator className="docs-menu-check">
                <HugeiconsIcon icon={Tick02Icon} size={16} strokeWidth={1.6} aria-hidden="true" />
              </Select.ItemIndicator>
            </Select.Item>
          ))}
        </FluidSelectContent>
      </Select.Positioner>
    </Portal>
  </Select.Root>
);

const squash = value => value.toLowerCase().replace(/[^a-z0-9]/g, '');

const revealsHidden = (item, term) => {
  const query = squash(term);
  return query.length >= 4 && squash(item.title).startsWith(query);
};

const ComponentList = ({
  list,
  hasDeleteButton = false,
  hasFavoriteButton = false,
  sorting = 'none',
  title,
  newSinceLastVisit = EMPTY_SET,
  basePath = '',
  showCategoryFilter = true,
  showSortControl = false,
  showDirectory = false,
  breadcrumbs = []
}) => {
  const scrollRef = useRef(null);
  const navigate = useNavigate();
  const GAP_PX = 16;
  const initialSort = sorting === 'newest' ? SORT_NEWEST : sorting === 'alphabetical' ? SORT_NAME : null;
  const [sortParam, setSortParam] = useQueryState('sort', parseAsString);
  const [hoveredKey, setHoveredKey] = useState(null);
  const [virtualized, setVirtualized] = useState(null);
  const [sortMode, setSortMode] = useState(() => SORT_FROM_SLUG[sortParam] ?? initialSort);
  const [copyCounts, setCopyCounts] = useState(() => getCopyCounts());
  const previewMediaAllowed = usePreviewMediaAllowed();

  useEffect(() => {
    const update = () => setCopyCounts(getCopyCounts());
    window.addEventListener('copies:updated', update);
    return () => window.removeEventListener('copies:updated', update);
  }, []);

  useEffect(() => {
    if (showSortControl) setSortMode(SORT_FROM_SLUG[sortParam] ?? initialSort);
  }, [sortParam, showSortControl, initialSort]);
  const clearSlotRef = useRef(null);
  const clearBtnRef = useRef(null);
  const prefetchedDemos = useRef(new Set());
  const CLEAR_APPEAR_DEBOUNCE_MS = 300;

  const prefetchDemo = useCallback(componentKey => {
    const load = componentMap[componentKey];
    if (!load || prefetchedDemos.current.has(componentKey)) return;
    prefetchedDemos.current.add(componentKey);
    load().catch(() => prefetchedDemos.current.delete(componentKey));
  }, []);

  const setHoverToItemAtPoint = useCallback((x, y) => {
    try {
      const el = document.elementFromPoint(x, y);
      let node = el;
      while (node && node !== document.body) {
        if (node.dataset && node.dataset.itemKey) {
          setHoveredKey(node.dataset.itemKey);
          return;
        }
        node = node.parentElement;
      }
      setHoveredKey(null);
    } catch (e) {
      // noop
    }
  }, []);

  const items = useMemo(() => {
    if (!list) return [];
    const entries = Array.isArray(list) ? list : Object.entries(list).map(([key, meta]) => ({ key, ...meta }));

    const mapToItem = entry => {
      const key = entry.key ?? entry?.id ?? null;
      const meta = entry.key ? entry : (componentMetadata?.[entry] ?? {});
      const fullKey = key || entry;
      const [cat, comp] = (fullKey || '').split('/');
      const title = fromPascal(meta?.name ?? comp);
      return {
        key: fullKey,
        categoryKey: cat,
        componentKey: comp,
        categoryLabel: fromPascal(meta?.category ?? cat),
        title,
        description: meta?.description ?? '',
        videoUrl: meta?.videoUrl ?? '',
        tags: tagsFor(meta),
        bundleKb: getBundleKb(meta?.name ?? comp),
        docsUrl: meta?.docsUrl,
        isNew: NEW_KEYS.has(fullKey),
        added: meta?.added ?? '',
        hidden: Boolean(meta?.hidden),
        isNewSinceLastVisit: newSinceLastVisit.has(fullKey)
      };
    };

    let arr = entries
      .filter(e => {
        const key = (e.key ?? e)?.toString?.() ?? '';
        return key.includes('/') && (e.key ? true : !!componentMetadata[key]);
      })
      .map(mapToItem);

    if (sortMode === SORT_NEWEST) {
      arr = arr.sort((a, b) => b.added.localeCompare(a.added) || a.title.localeCompare(b.title));
    } else if (sortMode === SORT_MOST_COPIED) {
      arr = arr.sort(
        (a, b) =>
          (copyCounts[b.key] || 0) - (copyCounts[a.key] || 0) ||
          b.added.localeCompare(a.added) ||
          a.title.localeCompare(b.title)
      );
    } else if (sortMode === SORT_SMALLEST) {
      arr = arr.sort(
        (a, b) => (a.bundleKb ?? Infinity) - (b.bundleKb ?? Infinity) || a.title.localeCompare(b.title)
      );
    } else if (sortMode === SORT_NAME) {
      arr = arr.sort((a, b) => {
        if (a.isNewSinceLastVisit !== b.isNewSinceLastVisit) return a.isNewSinceLastVisit ? -1 : 1;
        if (a.isNew !== b.isNew) return a.isNew ? -1 : 1;
        return a.title.localeCompare(b.title);
      });
    }
    return arr;
  }, [copyCounts, list, newSinceLastVisit, sortMode]);

  const categoriesList = useMemo(
    () => [
      'All Components',
      ...CATEGORIES.filter(c => c.name !== 'Get Started')
        .map(c => c.name)
        .sort((a, b) => a.localeCompare(b))
    ],
    []
  );
  const categories = useMemo(() => createListCollection({ items: categoriesList }), [categoriesList]);
  const sortOptions = useMemo(
    () => createListCollection({ items: [SORT_NAME, SORT_NEWEST, SORT_MOST_COPIED, SORT_SMALLEST] }),
    []
  );

  const [categoryParam, setCategoryParam] = useQueryState('category', parseAsString);
  const [tagParam, setTagParam] = useQueryState('tag', parseAsString);
  const [selectedCategory, setSelectedCategory] = useState(
    () => categoriesList.find(option => slugify(option) === categoryParam) ?? categories.items[0]
  );
  const [tagFilter, setTagFilter] = useState(() => tagParam || null);
  const [search, setSearch] = useState('');
  const [newOnly, setNewOnly] = useState(false);

  useEffect(() => {
    setSelectedCategory(prev => (categories.items.includes(prev) ? prev : categories.items[0]));
  }, [categories.items]);

  useEffect(() => {
    if (!showCategoryFilter) return;
    setSelectedCategory(categoriesList.find(option => slugify(option) === categoryParam) ?? categories.items[0]);
  }, [categories.items, categoriesList, categoryParam, showCategoryFilter]);

  useEffect(() => {
    setTagFilter(tagParam || null);
  }, [tagParam]);

  useEffect(() => {
    let mounted = true;
    import('react-virtualized')
      .then(module => mounted && setVirtualized(module))
      .catch(() => mounted && setVirtualized(false));
    return () => {
      mounted = false;
    };
  }, []);

  const [savedSet, setSavedSet] = useState(() => new Set(getSavedComponents()));
  useEffect(() => {
    const update = () => setSavedSet(new Set(getSavedComponents()));
    const onStorage = e => {
      if (!e || e.key === 'savedComponents') update();
    };
    window.addEventListener('favorites:updated', update);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('favorites:updated', update);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim();
    const all = !showCategoryFilter || selectedCategory === 'All Components';
    return items
      .filter(item => !item.hidden || revealsHidden(item, term))
      .filter(item => (all || item.categoryLabel === selectedCategory) && (!newOnly || item.isNewSinceLastVisit))
      .filter(item => !tagFilter || item.tags.includes(tagFilter))
      .map(item => ({ item, match: term ? rankComponentSearch(item, term) : { score: 1 } }))
      .filter(({ match }) => Boolean(match))
      .sort((a, b) => (term ? b.match.score - a.match.score : 0))
      .map(({ item }) => item);
  }, [items, newOnly, selectedCategory, search, showCategoryFilter, tagFilter]);
  const controlsDisabled = items.length === 0;
  const hasCategoryFilter = showCategoryFilter && selectedCategory !== categories.items[0];
  const newSinceLastVisitCount = useMemo(
    () => items.filter(item => !item.hidden && item.isNewSinceLastVisit).length,
    [items]
  );
  const hasActiveFilters = hasCategoryFilter || newOnly || Boolean(tagFilter) || search.trim().length > 0;
  const showNewStatus = newSinceLastVisitCount > 0 && (!hasActiveFilters || newOnly);

  const [debouncedSearch, setDebouncedSearch] = useState(search);
  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(search), CLEAR_APPEAR_DEBOUNCE_MS);
    return () => clearTimeout(id);
  }, [search]);

  const showClear =
    !controlsDisabled && (hasCategoryFilter || newOnly || Boolean(tagFilter) || (debouncedSearch?.trim()?.length ?? 0) > 0);

  useGSAP(() => {
    const slot = clearSlotRef.current;
    const btn = clearBtnRef.current;
    if (!slot || !btn) return;
    gsap.killTweensOf([slot, btn]);

    if (showClear) {
      const tl = gsap.timeline();
      tl.to(slot, { width: 44, duration: 0.3, ease: 'power2.out' }).fromTo(
        btn,
        { scale: 0.6, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.25, ease: 'power2.out', force3D: true },
        '<0.05'
      );
    } else {
      const tl = gsap.timeline();
      tl.to(btn, { scale: 0, opacity: 0, duration: 0.15, ease: 'power2.in' }).to(
        slot,
        { width: 0, duration: 0.25, ease: 'power2.inOut' },
        '+=0'
      );
    }
  }, [showClear]);

  const getColumnsForWidth = useCallback(w => (w >= 700 ? 3 : w >= 480 ? 2 : 1), []);

  const availableTags = useMemo(() => {
    const tags = collectTags(items);
    const active = tagFilter
      ? tags.find(entry => entry.tag === tagFilter) ?? { tag: tagFilter, count: 0 }
      : null;
    const rest = active ? tags.filter(entry => entry.tag !== active.tag) : tags;
    return [...(active ? [active] : []), ...rest].slice(0, 15);
  }, [items, tagFilter]);

  const changeCategory = value => {
    setSelectedCategory(value);
    if (showCategoryFilter) setCategoryParam(value === categories.items[0] ? null : slugify(value));
  };

  const changeSort = value => {
    setSortMode(value);
    if (showSortControl) setSortParam(SORT_SLUGS[value] ?? null);
  };

  const toggleTag = tag => {
    const next = tagFilter === tag ? null : tag;
    setTagFilter(next);
    setTagParam(next);
  };

  const surprise = () => {
    const pool = items.filter(item => !item.hidden);
    if (!pool.length) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    navigate(componentPath(pick.key, basePath));
  };

  const clearFilters = () => {
    setSearch('');
    setSelectedCategory(categories.items[0]);
    setCategoryParam(null);
    setTagFilter(null);
    setTagParam(null);
    setNewOnly(false);
  };

  const RV = virtualized;

  return (
    <Box className="category-page docs-catalog" ref={scrollRef}>
      <header className="docs-catalog-header page-transition-fade">
        <Breadcrumbs items={breadcrumbs} />
        {title ? (
          <div className="docs-catalog-heading">
            <h1 className="docs-catalog-title">{title}</h1>
            <div className="docs-catalog-heading-actions">
              <button
                type="button"
                className="docs-tool docs-surprise"
                onClick={surprise}
                disabled={controlsDisabled}
                title="Jump to a random component"
              >
                <Shuffle size={14} aria-hidden="true" />
                Surprise me
              </button>
              <div className="docs-catalog-status" aria-live="polite">
                {showNewStatus ? (
                  <button
                    type="button"
                    onClick={() => setNewOnly(value => !value)}
                    aria-pressed={newOnly}
                    title={newOnly ? 'Show all components' : 'Show new components'}
                  >
                    {newOnly ? filtered.length : newSinceLastVisitCount} new since your last visit
                  </button>
                ) : hasActiveFilters ? (
                  <span>
                    {filtered.length} {filtered.length === 1 ? 'component' : 'components'} found
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {search.trim() || hasCategoryFilter || newOnly
            ? `${filtered.length} ${filtered.length === 1 ? 'component' : 'components'} found`
            : ''}
        </p>

        <Flex
          className="docs-catalog-toolbar"
          direction={{ base: 'column', md: 'row' }}
          alignItems="center"
          gap={{ base: 2, md: 0 }}
          w={{ base: '100%', md: 'auto' }}
          flexShrink={0}
          opacity={controlsDisabled ? 0.5 : 1}
        >
          <label className="docs-search" data-disabled={controlsDisabled ? '' : undefined}>
            <HugeiconsIcon icon={Search01Icon} size={16} strokeWidth={1.6} aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search..."
              aria-label="Search components"
              disabled={controlsDisabled}
              tabIndex={controlsDisabled ? -1 : 0}
            />
          </label>

          {showCategoryFilter ? (
            <ToolbarSelect
              collection={categories}
              value={selectedCategory}
              onChange={changeCategory}
              name="component-list-category-filter"
              label="Filter by category"
              width="180px"
              disabled={controlsDisabled}
            />
          ) : null}

          {showSortControl ? (
            <ToolbarSelect
              collection={sortOptions}
              value={sortMode}
              onChange={changeSort}
              name="component-list-sort"
              label="Sort components"
              width="130px"
              disabled={controlsDisabled}
              ml={{ base: 0, md: 2 }}
            />
          ) : null}

          <Box
            ref={clearSlotRef}
            display={{ base: 'none', md: 'flex' }}
            alignItems="center"
            justifyContent="flex-end"
            flexShrink={0}
            style={{ width: 0, overflow: 'hidden' }}
          >
            <button
              ref={clearBtnRef}
              type="button"
              aria-label="Clear filters"
              className="docs-tool docs-tool--icon docs-clear"
              onClick={clearFilters}
              tabIndex={showClear ? 0 : -1}
              style={{ pointerEvents: showClear ? 'auto' : 'none' }}
            >
              <HugeiconsIcon icon={Cancel01Icon} size={16} strokeWidth={1.6} aria-hidden="true" />
            </button>
          </Box>
        </Flex>

        {availableTags.length > 0 ? (
          <div className="docs-tag-chips" role="group" aria-label="Filter by tag">
            {availableTags.map(({ tag, count }) => (
              <button
                key={tag}
                type="button"
                className="docs-tag-chip"
                aria-pressed={tagFilter === tag}
                onClick={() => toggleTag(tag)}
              >
                {tag}
                <span className="docs-tag-chip-count" aria-hidden="true">
                  {count}
                </span>
              </button>
            ))}
          </div>
        ) : null}
      </header>

      <Box mt={4}>
        {filtered.length === 0 ? (
          <Box role="status" p={6} mt={'6em'} textAlign="center" position="relative">
            <Box position="relative">
              <Text color="var(--text-primary)" fontWeight={500} fontSize="24px" mb={1}>
                {items.length > 0 ? 'No results...' : 'Nothing here yet...'}
              </Text>
              <Text color={colors.textMuted} fontSize="16px" mb={8}>
                {items.length > 0 ? 'Try adjusting your filters' : 'Tap the heart on any component to save it'}
              </Text>

              <Flex gap={2} justify="center" wrap="wrap">
                {items.length > 0 ? (
                  <Box as="button" onClick={clearFilters} {...PILL_BTN_STYLE}>
                    Clear Filters
                  </Box>
                ) : (
                  <Box
                    as={RouterLink}
                    to="/get-started/index"
                    lineHeight={0}
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    px={6}
                    {...PILL_BTN_STYLE}
                  >
                    Browse Components
                  </Box>
                )}
              </Flex>
            </Box>
          </Box>
        ) : virtualized === null ? (
          <Box role="status" p={6} mt={'6em'} textAlign="center" color={colors.textMuted}>
            Loading catalog…
          </Box>
        ) : virtualized === false ? (
          <Box role="alert" p={6} mt={'6em'} textAlign="center">
            Could not load the catalog. Reload the page to try again.
          </Box>
        ) : (
          <RV.WindowScroller scrollElement={typeof window !== 'undefined' ? window : undefined}>
            {({ height, isScrolling, onChildScroll, scrollTop }) => (
              <Box>
                <RV.AutoSizer disableHeight>
                  {({ width }) => {
                    const columnCount = getColumnsForWidth(width);
                    const columnWidth = Math.floor(width / columnCount);
                    const cardHeight = 260;
                    const rowHeight = cardHeight + GAP_PX;
                    const rowCount = Math.ceil(filtered.length / columnCount);

                    const cellRenderer = ({ columnIndex, rowIndex, key, style }) => {
                      const index = rowIndex * columnCount + columnIndex;
                      if (index >= filtered.length) {
                        return <div key={key} style={style} />;
                      }
                      const item = filtered[index];
                      const to = componentPath(item.key, basePath);
                      const isSaved = savedSet.has(item.key) || isComponentSaved(item.key);
                      const isLastCol = columnIndex === columnCount - 1;

                      const cellStyle = {
                        ...style,
                        width: columnWidth,
                        paddingRight: isLastCol ? 0 : GAP_PX,
                        paddingBottom: GAP_PX
                      };
                      return (
                        <div key={key} style={cellStyle}>
                          <Box
                            key={item.key}
                            as={RouterLink}
                            to={to}
                            data-item-key={item.key}
                            display="block"
                            className="browse-card"
                            bg="var(--surface-ghost-track)"
                            border="1px solid transparent"
                            boxShadow="var(--surface-ghost-highlight)"
                            borderRadius={`${CARD_RADIUS}px`}
                            p="6px"
                            textDecoration="none"
                            overflow="hidden"
                            onMouseEnter={() => {
                              setHoveredKey(item.key);
                              prefetchDemo(slugify(fromPascal(item.componentKey)));
                            }}
                            onFocus={() => prefetchDemo(slugify(fromPascal(item.componentKey)))}
                            onTouchStart={() => prefetchDemo(slugify(fromPascal(item.componentKey)))}
                            onMouseLeave={() => setHoveredKey(prev => (prev === item.key ? null : prev))}
                          >
                            <Box
                              className="browse-card-media"
                              position="relative"
                              overflow="hidden"
                              borderRadius="12px"
                            >
                              <LazyCardMedia
                                key={item.videoUrl || item.key}
                                videoUrl={item.videoUrl}
                                title={item.title}
                                playing={previewMediaAllowed && hoveredKey === item.key}
                              />

                              {item.isNew || item.isNewSinceLastVisit ? (
                                <Box
                                  position="absolute"
                                  top="8px"
                                  left="8px"
                                  zIndex={2}
                                  px="8px"
                                  py="3px"
                                  borderRadius="6px"
                                  fontSize="10px"
                                  fontWeight={600}
                                  lineHeight={1}
                                  letterSpacing="0.06em"
                                  textTransform="uppercase"
                                  color="var(--new-badge-text)"
                                  border="1px solid transparent"
                                  bg="var(--new-badge-bg)"
                                  boxShadow="var(--surface-ghost-highlight)"
                                  backdropFilter="var(--surface-ghost-blur)"
                                  pointerEvents="none"
                                >
                                  {item.isNewSinceLastVisit ? 'Since last visit' : 'New'}
                                </Box>
                              ) : null}

                              {hasDeleteButton ? (
                                <IconButton
                                  aria-label="Remove from favorites"
                                  {...FAV_BTN_STYLE}
                                  opacity={hoveredKey === item.key ? 1 : 0}
                                  pointerEvents={hoveredKey === item.key ? 'auto' : 'none'}
                                  color="rgba(255,255,255,0.85)"
                                  _hover={{ bg: 'rgba(0,0,0,0.55)', transform: 'scale(1.1)', color: '#ef4444' }}
                                  onClick={e => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    const { clientX, clientY } = e;
                                    const next = removeSavedComponent(item.key);
                                    setSavedSet(new Set(next));

                                    if (e.currentTarget && typeof e.currentTarget.blur === 'function') {
                                      e.currentTarget.blur();
                                    }

                                    if (typeof window !== 'undefined') {
                                      const schedule = window.requestAnimationFrame
                                        ? window.requestAnimationFrame
                                        : fn => setTimeout(fn, 0);
                                      schedule(() => setHoverToItemAtPoint(clientX, clientY));
                                    }
                                  }}
                                >
                                  <Icon as={FiTrash2} fontSize="13px" />
                                </IconButton>
                              ) : null}

                              {!hasDeleteButton && hasFavoriteButton ? (
                                <IconButton
                                  aria-label={isSaved ? 'Remove from favorites' : 'Add to favorites'}
                                  {...FAV_BTN_STYLE}
                                  opacity={isSaved || hoveredKey === item.key ? 1 : 0}
                                  pointerEvents={hoveredKey === item.key ? 'auto' : 'none'}
                                  color={isSaved ? '#A855F7' : 'rgba(255,255,255,0.85)'}
                                  onClick={e => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    const { saved, list: next } = toggleSavedComponent(item.key);
                                    setSavedSet(new Set(next));
                                    toast?.[saved ? 'success' : 'error']?.(
                                      <>
                                        {saved ? 'Added' : 'Removed'}{' '}
                                        <span style={{ color: colors.accent, fontWeight: 700 }}>
                                          &lt;{item.title} /&gt;
                                        </span>{' '}
                                        {saved ? 'to favorites' : 'from favorites'}
                                      </>
                                    );
                                    announce(
                                      saved
                                        ? `Added ${item.title} to favorites`
                                        : `Removed ${item.title} from favorites`
                                    );
                                    if (e.currentTarget && typeof e.currentTarget.blur === 'function') {
                                      e.currentTarget.blur();
                                    }
                                  }}
                                >
                                  <Icon as={isSaved ? RiHeartFill : RiHeartLine} fontSize="13px" />
                                </IconButton>
                              ) : null}
                            </Box>
                            <Box px={2.5} pt={3} pb={2}>
                              <Text
                                className="browse-card-title"
                                color="var(--text-primary)"
                                fontSize="14.5px"
                                fontWeight={600}
                                lineHeight="1.25"
                                letterSpacing="-0.25px"
                              >
                                {item.title}
                              </Text>
                              <Text
                                color="var(--text-dimmed)"
                                fontWeight={500}
                                fontSize="11px"
                                letterSpacing="0.05em"
                                textTransform="uppercase"
                                mt="5px"
                              >
                                {item.categoryLabel}
                              </Text>
                            </Box>
                          </Box>
                        </div>
                      );
                    };

                    return (
                      <RV.Grid
                        autoHeight
                        height={height}
                        width={width}
                        rowCount={rowCount}
                        columnCount={columnCount}
                        columnWidth={columnWidth}
                        rowHeight={rowHeight}
                        cellRenderer={cellRenderer}
                        overscanRowCount={2}
                        isScrolling={isScrolling}
                        onScroll={onChildScroll}
                        scrollTop={scrollTop}
                      />
                    );
                  }}
                </RV.AutoSizer>
              </Box>
            )}
          </RV.WindowScroller>
        )}
      </Box>
      {showDirectory && filtered.length > 0 && (
        <details className="docs-directory">
          <summary>Browse by name</summary>
          <nav aria-label="Component directory">
            <ul>
              {[...filtered]
                .sort((a, b) => a.title.localeCompare(b.title))
                .map(item => (
                  <li key={item.key}>
                    <RouterLink to={componentPath(item.key, basePath)}>{item.title}</RouterLink>
                  </li>
                ))}
            </ul>
          </nav>
        </details>
      )}
    </Box>
  );
};

const LazyCardMedia = ({ videoUrl, playing, title }) => {
  const videoRef = useRef(null);
  const [failed, setFailed] = useState(false);
  const [started, setStarted] = useState(false);

  const show = !!videoUrl && !failed;

  const { colorMode } = useColorMode();
  const base = useMemo(() => {
    const plain = videoUrl ? videoUrl.replace(/\.(webm|mp4)$/i, '') : '';
    const themed = plain && colorMode === 'light' ? `${plain}-light` : plain;
    return mediaUrl(themed);
  }, [videoUrl, colorMode]);
  const webm = base ? `${base}.webm` : '';
  const mp4 = base ? `${base}.mp4` : '';

  useEffect(() => {
    setStarted(false);
  }, [base]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    if (playing) {
      const p = v.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } else {
      v.pause();
    }
  }, [playing]);

  return (
    <Box className="browse-card-well" h="190px" borderRadius="12px" overflow="hidden">
      {show ? (
        <video
          key={base}
          ref={videoRef}
          loop
          muted
          playsInline
          preload="none"
          poster={`${base}.webp`}
          className="browse-card-video"
          onPlaying={() => setStarted(true)}
        >
          <source src={webm} type="video/webm" />
          <source src={mp4} type="video/mp4" onError={() => setFailed(true)} />
        </video>
      ) : null}
      {show && !started ? <ResponsivePoster base={base} /> : null}
      {!show ? (
        <Flex className="browse-card-empty" h="100%" align="center" justify="center" aria-hidden="true">
          <Text
            fontFamily="'Geist Mono', monospace"
            fontSize="12px"
            fontWeight={500}
            letterSpacing="-0.2px"
            color="rgba(255,255,255,0.3)"
            px={4}
            textAlign="center"
          >
            {`<${(title || '').replace(/\s+/g, '')} />`}
          </Text>
        </Flex>
      ) : null}
    </Box>
  );
};

export default ComponentList;
