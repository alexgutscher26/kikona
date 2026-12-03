import { useRef, useState, useCallback, useMemo, useEffect, memo, lazy, Suspense } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { LayoutGrid, Search as SearchIcon } from 'lucide-react';

import { Logo } from '../common/SVGComponents';
import BorderBeam from '../../content/Components/BorderBeam/BorderBeam';
import { useTransition } from '../../hooks/useTransition';
import usePreviewMediaAllowed from '../../hooks/usePreviewMediaAllowed';
import { CATEGORIES, TOTAL_COMPONENTS } from '../../constants/Categories';
import { NEW, UPDATED } from '../../constants/Badges';
import { componentMap } from '../../constants/Components';

const SidebarHoverPreview = lazy(() => import('./SidebarHoverPreview'));

const BEAM_COLORS = ['#b46bff', '#66d9ff', '#ff8ec9'];

// ─── Geometry ────────────────────────────────────────────────────────────────
const ROW_HEIGHT = 34;
const GROUP_X = 13;
const ITEM_X = 22;
const FLOWER_SIZE = 16;
const SCROLL_OFFSET = 40;

const BOTTOM_ENTER_PX = 8;
const BOTTOM_EXIT_PX = 48;
const PREVIEW_WIDTH = 304;
const PREVIEW_HEIGHT = 226;
const PREVIEW_DELAY = 260;

// ─── Utility Functions ───────────────────────────────────────────────────────
const slug = str => str.replace(/\s+/g, '-').toLowerCase();
const pathFor = (category, sub) => `/${slug(category)}/${slug(sub)}`;
const scrollToTop = () => window.scrollTo(0, 0);

const PETALS = [
  [12, 5.8],
  [17.4, 8.9],
  [17.4, 15.1],
  [12, 18.2],
  [6.6, 15.1],
  [6.6, 8.9]
];

// The rail marker: a six-petal bloom that rides along the nav trail.
const FlowerIcon = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    {PETALS.map(([cx, cy]) => (
      <circle
        key={`${cx}-${cy}`}
        cx={cx}
        cy={cy}
        r="3.4"
        fill="currentColor"
        fillOpacity="0.32"
        stroke="currentColor"
        strokeOpacity="0.75"
        strokeWidth="0.7"
      />
    ))}
    <circle cx="12" cy="12" r="3" fill="var(--bg-body)" stroke="currentColor" strokeWidth="0.9" />
    <circle cx="12" cy="12" r="1.15" fill="currentColor" />
  </svg>
);

/**
 * Build the rail path that threads through the nav nodes.
 *
 * @param nodes The positioned nav nodes.
 * @param upto Index of the last node to draw up to (defaults to the last one).
 * @returns The SVG path data.
 */
const buildRailPath = (nodes, upto = nodes.length - 1) => {
  if (!nodes.length) return '';
  let d = `M ${nodes[0].x} ${nodes[0].y}`;
  for (let i = 1; i <= upto && i < nodes.length; i++) {
    const prev = nodes[i - 1];
    const curr = nodes[i];
    if (prev.x === curr.x) {
      d += ` L ${curr.x} ${curr.y}`;
    } else {
      const midY = (prev.y + curr.y) / 2;
      d += ` C ${prev.x} ${midY}, ${curr.x} ${midY}, ${curr.x} ${curr.y}`;
    }
  }
  return d;
};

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
const RailTrack = memo(({ railPath, coveredPath, nodes, activeIndex }) => (
  <svg className="flower-rail__track" aria-hidden="true">
    <path className="flower-rail__path" d={railPath} />
    {coveredPath && <path className="flower-rail__path--covered" d={coveredPath} />}
    {nodes.map(node => (
      <circle
        key={`node-${node.key}`}
        className={`flower-rail__node${node.index <= activeIndex ? ' is-covered' : ''}`}
        cx={node.x}
        cy={node.y}
        r={node.type === 'group' ? 2 : 1.6}
      />
    ))}
  </svg>
));

RailTrack.displayName = 'RailTrack';

const RailRows = memo(
  ({ nodes, activePath, itemRefs, isTransitioning, onNavigate, onPreviewEnter, onPreviewMove, onPreviewLeave }) => (
    <>
      {nodes.map(node => {
        if (node.type === 'group') {
          return (
            <div key={node.key} className="flower-rail__group">
              {node.label}
            </div>
          );
        }

        const isActive = node.path === activePath;

        return (
          <Link
            key={node.key}
            ref={el => {
              itemRefs.current[node.path] = el;
            }}
            to={node.path}
            title={node.label}
            className={`flower-rail__item${isActive ? ' flower-rail__item--active' : ''}${isTransitioning ? ' is-transitioning' : ''}`}
            aria-current={isActive ? 'page' : undefined}
            onClick={event => {
              event.preventDefault();
              onNavigate(node.path, node.label);
            }}
            onMouseEnter={event => onPreviewEnter(node.category, node.label, event)}
            onMouseMove={onPreviewMove}
            onMouseLeave={onPreviewLeave}
            onFocus={event => onPreviewEnter(node.category, node.label, event)}
            onBlur={onPreviewLeave}
          >
            <span className="flower-rail__label">{node.label}</span>
            {node.isNew && <span className="flower-rail__badge is-new">New</span>}
            {node.isUpdated && <span className="flower-rail__badge is-updated">Updated</span>}
            {isActive && <span className="flower-rail__dot" aria-hidden="true" />}
          </Link>
        );
      })}
    </>
  )
);

RailRows.displayName = 'RailRows';

// ─── Main Component ──────────────────────────────────────────────────────────
const Sidebar = () => {
  // State
  const [filter, setFilter] = useState('');
  const [pendingActivePath, setPendingActivePath] = useState(null);
  const [preview, setPreview] = useState(null);
  const [previewPosition, setPreviewPosition] = useState({ x: 260, y: 100 });

  // Refs
  const scrollRef = useRef(null);
  const itemRefs = useRef({});
  const previewShowTimerRef = useRef(null);
  const previewHideTimerRef = useRef(null);
  const metadataByPathRef = useRef(null);

  // Hooks
  const location = useLocation();
  const navigate = useNavigate();
  const previewMediaAllowed = usePreviewMediaAllowed();
  const { startTransition, isTransitioning } = useTransition();
  const { isAtTop, isAtBottom } = useScrollEdges(scrollRef);

  const query = filter.trim().toLowerCase();
  const activePath = pendingActivePath || location.pathname;
  const onIndexPage = location.pathname === '/get-started/index';

  // Filtered navigation, grouped by category
  const groups = useMemo(
    () =>
      CATEGORIES.map((category, index) => ({
        name: category.name,
        index,
        subcategories:
          query && !category.name.toLowerCase().includes(query)
            ? category.subcategories.filter(item => item.toLowerCase().includes(query))
            : category.subcategories,
        showFavorites: index === 0 && (!query || 'favorites saved'.includes(query))
      })).filter(group => group.subcategories.length > 0 || group.showFavorites),
    [query]
  );

  // One flat list of rail nodes: category labels and their pages
  const nodes = useMemo(() => {
    const flat = [];
    groups.forEach(group => {
      flat.push({ type: 'group', key: `group-${group.name}`, label: group.name });
      group.subcategories.forEach(sub => {
        flat.push({
          type: 'item',
          key: pathFor(group.name, sub),
          path: pathFor(group.name, sub),
          label: sub,
          category: group.name,
          isNew: NEW.includes(sub),
          isUpdated: UPDATED.includes(sub)
        });
      });
      if (group.showFavorites) {
        flat.push({ type: 'item', key: '/favorites', path: '/favorites', label: 'Favorites', category: '' });
      }
    });

    return flat.map((node, index) => ({
      ...node,
      index,
      x: node.type === 'group' ? GROUP_X : ITEM_X,
      y: ROW_HEIGHT / 2 + index * ROW_HEIGHT
    }));
  }, [groups]);

  const activeIndex = nodes.findIndex(node => node.path === activePath);
  const markerIndex = activeIndex === -1 ? nodes.findIndex(node => node.type === 'item') : activeIndex;
  const marker = markerIndex >= 0 ? nodes[markerIndex] : null;

  const railPath = useMemo(() => buildRailPath(nodes), [nodes]);
  const coveredPath = useMemo(() => (activeIndex > 0 ? buildRailPath(nodes, activeIndex) : ''), [nodes, activeIndex]);

  const resultCount = nodes.filter(node => node.type === 'item').length;

  // Home the active page in view when the route changes
  const scrollActiveItemIntoView = useCallback(() => {
    const container = scrollRef.current;
    const activeEl = itemRefs.current[activePath];
    if (!container || !activeEl) return;

    const containerRect = container.getBoundingClientRect();
    const elementRect = activeEl.getBoundingClientRect();

    const isOutOfView =
      elementRect.top < containerRect.top + SCROLL_OFFSET || elementRect.bottom > containerRect.bottom - SCROLL_OFFSET;

    if (isOutOfView) {
      container.scrollTo({
        top: container.scrollTop + (elementRect.top - containerRect.top) - SCROLL_OFFSET,
        behavior: 'smooth'
      });
    }
  }, [activePath]);

  const handleNavigation = useCallback(
    async (path, label) => {
      if (isTransitioning || location.pathname === path) return;

      setPendingActivePath(path);

      await startTransition(slug(label), componentMap, () => {
        navigate(path);
        scrollToTop();
        setPendingActivePath(null);
      });
    },
    [isTransitioning, location.pathname, startTransition, navigate]
  );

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
      if (!previewMediaAllowed || !categoryName || categoryName === 'Get Started') return;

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
      const delay = preview ? 70 : PREVIEW_DELAY;
      previewShowTimerRef.current = setTimeout(() => {
        setPreview({
          key,
          title: componentName,
          items: [{ label: categoryName, videoBase }]
        });
      }, delay);
    },
    [previewMediaAllowed, preview, updatePreviewPosition]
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
    previewHideTimerRef.current = setTimeout(() => setPreview(null), 90);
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
    setPreview(null);
    clearTimeout(previewShowTimerRef.current);
    clearTimeout(previewHideTimerRef.current);
  }, [location.pathname, filter]);

  useEffect(() => {
    if (!previewMediaAllowed) setPreview(null);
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
      <nav className="sidebar flower-sidebar" aria-label="Components">
        <div className="flower-sidebar__head">
          <Link to="/" className="flower-sidebar__brand" aria-label="Kinora home">
            <Logo />
          </Link>
        </div>

        <label className="sidebar-filter">
          <SearchIcon size={13} aria-hidden="true" />
          <input
            value={filter}
            onChange={event => setFilter(event.target.value)}
            placeholder={`Filter ${TOTAL_COMPONENTS} components...`}
            aria-label="Filter sidebar navigation"
          />
        </label>
        <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {query ? `${resultCount} ${resultCount === 1 ? 'page' : 'pages'} match ${filter}` : ''}
        </p>

        <div className={`sidebar-scroll-shell ${isAtTop ? 'is-at-top' : ''} ${isAtBottom ? 'is-at-bottom' : ''}`}>
          <div ref={scrollRef} className="sidebar-scroll">
            <div className="flower-rail">
              <RailTrack railPath={railPath} coveredPath={coveredPath} nodes={nodes} activeIndex={activeIndex} />

              {marker && (
                <motion.span
                  className="flower-rail__flower"
                  animate={{ x: marker.x - FLOWER_SIZE / 2, y: marker.y - FLOWER_SIZE / 2 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                >
                  <FlowerIcon className="h-4 w-4" />
                </motion.span>
              )}

              <RailRows
                nodes={nodes}
                activePath={activePath}
                itemRefs={itemRefs}
                isTransitioning={isTransitioning}
                onNavigate={handleNavigation}
                onPreviewEnter={handlePreviewEnter}
                onPreviewMove={handlePreviewMove}
                onPreviewLeave={handlePreviewLeave}
              />
            </div>

            {!nodes.length && <p className="flower-rail__empty">No matching pages</p>}
          </div>
        </div>

        <div className="flower-sidebar__foot">
          <BorderBeam className="flower-sidebar__beam" colors={BEAM_COLORS} duration={7} borderRadius={10}>
            <Link
              to="/get-started/index"
              className="sidebar-browse"
              aria-current={onIndexPage ? 'page' : undefined}
              tabIndex={onIndexPage ? -1 : undefined}
              onClick={scrollToTop}
            >
              <LayoutGrid size={13} strokeWidth={2} aria-hidden="true" className="sidebar-browse__icon" />
              <span className="sidebar-browse__label">
                {onIndexPage ? 'Viewing all components' : 'Browse all components'}
              </span>
            </Link>
          </BorderBeam>
        </div>
      </nav>

      {previewMediaAllowed && preview && (
        <Suspense fallback={null}>
          <SidebarHoverPreview preview={preview} x={previewPosition.x} y={previewPosition.y} />
        </Suspense>
      )}
    </>
  );
};

export default Sidebar;
