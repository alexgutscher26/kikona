import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { Logo } from '../../common/SVGComponents';
import { useStars } from '../../../hooks/useStars';
import { GITHUB_URL } from '../../../constants/Site';
import { FaGithub } from 'react-icons/fa6';
import { LuChevronDown, LuLayoutGrid, LuSearch, LuSettings2, LuSun, LuMoon } from 'react-icons/lu';
import { useColorMode } from '../../setup/color-mode';
import { useSearch } from '../../context/SearchContext/useSearch';
import { useOptions } from '../../context/OptionsContext/useOptions';
import { CATEGORIES, TOTAL_COMPONENTS } from '../../../constants/Categories';
import { LANDING_PAGES, landingPagePath } from '../../../constants/LandingPages';
import jsIcon from '../../../assets/icons/js.svg';
import tsIcon from '../../../assets/icons/ts.svg';
import cssIcon from '../../../assets/icons/css.svg';
import twIcon from '../../../assets/icons/tw.svg';
import './Navbar.css';

const slugify = value => value.replace(/\s+/g, '-').toLowerCase();
const DOCS_MATCHES = CATEGORIES.map(category => `/${slugify(category.name)}`);

const NAV_LINKS = [
  { label: 'Docs', to: '/get-started/introduction', match: DOCS_MATCHES },
  { label: 'Pages', to: '/pages/ai-visibility', match: '/pages', dropdown: true },
  { label: 'Sponsors', to: '/sponsors', match: '/sponsors' }
];

const PageMenu = ({ pathname, onNavigate }) => (
  <div className="ln-navbar-pages" aria-label="Landing page templates">
    <div className="ln-navbar-pages-head">
      <span>Landing pages</span>
      <span className="ln-navbar-pages-count">Pro</span>
    </div>

    <div className="ln-navbar-pages-grid">
      {LANDING_PAGES.map(page => {
        const live = page.status === 'live';
        const content = (
          <>
            <span className={`ln-navbar-page-thumb${live ? ' is-live' : ''}`} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="ln-navbar-page-text">
              <span className="ln-navbar-page-name">
                {page.name}
                <span className={`ln-navbar-page-badge${live ? ' is-live' : ''}`}>{live ? 'Live' : 'Soon'}</span>
              </span>
              <span className="ln-navbar-page-desc">{page.tagline}</span>
              <span className="ln-navbar-page-meta">{page.meta}</span>
            </span>
          </>
        );

        if (!live) {
          return (
            <span className="ln-navbar-page is-soon" aria-disabled="true" key={page.slug}>
              {content}
            </span>
          );
        }

        return (
          <Link
            className={`ln-navbar-page${pathname === landingPagePath(page.slug) ? ' is-active' : ''}`}
            to={landingPagePath(page.slug)}
            onClick={onNavigate}
            key={page.slug}
          >
            {content}
          </Link>
        );
      })}
    </div>

    <div className="ln-navbar-pages-foot">
      <span>
        {LANDING_PAGES.filter(page => page.status === 'live').length} of {LANDING_PAGES.length} pages live
      </span>
      <span>More shipping soon</span>
    </div>
  </div>
);

const SEARCH_SHORTCUT =
  typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/.test(navigator.platform) ? '⌘K' : 'Ctrl K';

const Navbar = ({ showDocs }) => {
  const stars = useStars();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [pagesOpen, setPagesOpen] = useState(false);
  const [mobileFilter, setMobileFilter] = useState('');
  const linksRef = useRef(null);
  const highlightRef = useRef(null);
  const prefsTimeoutRef = useRef(null);
  const pagesTimeoutRef = useRef(null);
  const pagesWrapRef = useRef(null);

  const { toggleSearch } = useSearch();
  const { languagePreset, setLanguagePreset, stylePreset, setStylePreset } = useOptions();
  const { resolvedTheme, toggleColorMode } = useColorMode();
  const isLightTheme = resolvedTheme === 'light';
  const location = useLocation();
  const mobileFilterQuery = mobileFilter.trim().toLowerCase();
  const onIndexPage = location.pathname === '/get-started/index';
  const mobileCategories = useMemo(
    () =>
      CATEGORIES.map((category, index) => ({
        ...category,
        index,
        subcategories:
          mobileFilterQuery && !category.name.toLowerCase().includes(mobileFilterQuery)
            ? category.subcategories.filter(item => item.toLowerCase().includes(mobileFilterQuery))
            : category.subcategories
      })),
    [mobileFilterQuery]
  );
  const showMobileFavorites = !mobileFilterQuery || 'favorites saved'.includes(mobileFilterQuery);
  const mobileHasResults = showMobileFavorites || mobileCategories.some(category => category.subcategories.length > 0);

  const isActive = useCallback(
    match => {
      const matches = Array.isArray(match) ? match : [match];
      return matches.some(path => location.pathname === path || location.pathname.startsWith(`${path}/`));
    },
    [location.pathname]
  );

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen && mobileFilter) setMobileFilter('');
  }, [menuOpen, mobileFilter]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setPagesOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!pagesOpen) return undefined;
    const onKey = event => {
      if (event.key === 'Escape') setPagesOpen(false);
    };
    const onPointerDown = event => {
      if (!pagesWrapRef.current?.contains(event.target)) setPagesOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [pagesOpen]);

  useEffect(() => () => window.clearTimeout(pagesTimeoutRef.current), []);

  const openPages = useCallback(() => {
    window.clearTimeout(pagesTimeoutRef.current);
    setPagesOpen(true);
  }, []);

  const closePages = useCallback(() => {
    window.clearTimeout(pagesTimeoutRef.current);
    pagesTimeoutRef.current = window.setTimeout(() => setPagesOpen(false), 140);
  }, []);

  const positionHighlight = useCallback(el => {
    const highlight = highlightRef.current;
    const container = linksRef.current;
    if (!highlight || !container || !el) return;
    const linkRect = el.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    highlight.style.width = `${linkRect.width}px`;
    highlight.style.height = `${linkRect.height}px`;
    highlight.style.transform = `translateX(${linkRect.left - containerRect.left}px)`;
    highlight.style.opacity = '1';
  }, []);

  const getActiveEl = useCallback(() => {
    const container = linksRef.current;
    if (!container) return null;
    return container.querySelector('.ln-navbar-link-active');
  }, []);

  const handleLinkHover = useCallback(
    e => {
      positionHighlight(e.currentTarget);
    },
    [positionHighlight]
  );

  const handleLinksLeave = useCallback(() => {
    const activeEl = getActiveEl();
    if (activeEl) {
      positionHighlight(activeEl);
    } else {
      const highlight = highlightRef.current;
      if (highlight) highlight.style.opacity = '0';
    }
  }, [positionHighlight, getActiveEl]);

  // Position highlight on active link on mount and route change
  useEffect(() => {
    requestAnimationFrame(() => {
      const activeEl = getActiveEl();
      if (activeEl) positionHighlight(activeEl);
    });
  }, [location.pathname, positionHighlight, getActiveEl]);

  const formattedStars = useMemo(
    () => (stars >= 1000 ? `${(stars / 1000).toFixed(1).replace(/\.0$/, '')}k` : stars),
    [stars]
  );

  const handlePrefsEnter = useCallback(() => {
    if (prefsTimeoutRef.current) clearTimeout(prefsTimeoutRef.current);
    setPrefsOpen(true);
  }, []);

  const handlePrefsLeave = useCallback(() => {
    prefsTimeoutRef.current = setTimeout(() => setPrefsOpen(false), 150);
  }, []);

  return (
    <header className={`ln-navbar${scrolled ? ' ln-navbar-scrolled' : ''}${showDocs ? ' ln-navbar-docs' : ''}`}>
      <div className="ln-navbar-inner">
        <div className="ln-navbar-left">
          <Link to="/" className="ln-navbar-logo" aria-label="Kinora home">
            <Logo />
          </Link>

          <span className="ln-navbar-divider">/</span>

          <nav className="ln-navbar-links" ref={linksRef} onMouseLeave={handleLinksLeave}>
            <div className="ln-navbar-link-highlight" ref={highlightRef} />
            {NAV_LINKS.map(({ label, to, match, tag, dropdown }) =>
              dropdown ? (
                <div
                  key={label}
                  ref={pagesWrapRef}
                  className="ln-navbar-pages-wrap"
                  onMouseEnter={openPages}
                  onMouseLeave={closePages}
                >
                  <button
                    type="button"
                    className={`ln-navbar-link ln-navbar-pages-trigger${isActive(match) ? ' ln-navbar-link-active' : ''}`}
                    aria-expanded={pagesOpen}
                    aria-haspopup="true"
                    onClick={() => setPagesOpen(open => !open)}
                    onMouseEnter={handleLinkHover}
                  >
                    {label}
                    <LuChevronDown size={12} aria-hidden="true" className="ln-navbar-pages-chevron" />
                  </button>
                  {pagesOpen && <PageMenu pathname={location.pathname} onNavigate={() => setPagesOpen(false)} />}
                </div>
              ) : (
                <Link
                  key={to}
                  className={`ln-navbar-link${isActive(match) ? ' ln-navbar-link-active' : ''}`}
                  to={to}
                  onMouseEnter={handleLinkHover}
                >
                  {label}
                  {tag && <span className="ln-navbar-tag">{tag}</span>}
                </Link>
              )
            )}
          </nav>
        </div>

        <div className="ln-navbar-right">
          {showDocs && (
            <>
              <button
                className="ln-navbar-icon-btn ln-navbar-search-btn"
                onClick={toggleSearch}
                aria-label="Open command palette"
                title={`Open command palette (${SEARCH_SHORTCUT})`}
              >
                <LuSearch size={15} />
                <span className="ln-navbar-search-text">Search...</span>
                <kbd className="ln-navbar-kbd">{SEARCH_SHORTCUT}</kbd>
              </button>

              <div className="ln-navbar-prefs-wrapper" onMouseEnter={handlePrefsEnter} onMouseLeave={handlePrefsLeave}>
                <button
                  className="ln-navbar-icon-btn ln-navbar-prefs-trigger"
                  aria-label="Preferences"
                  aria-expanded={prefsOpen}
                  title="Preferences"
                  onClick={() => setPrefsOpen(true)}
                >
                  <LuSettings2 size={16} />
                </button>

                {prefsOpen && (
                  <div className="ln-navbar-prefs-menu">
                    <span className="ln-navbar-prefs-label">Language</span>
                    <div className="ln-navbar-toggle-group">
                      <button
                        className={`ln-navbar-toggle-item${languagePreset === 'JS' ? ' active' : ''}`}
                        onClick={() => setLanguagePreset('JS')}
                      >
                        <img src={jsIcon} alt="JS" width={18} height={18} />
                      </button>
                      <button
                        className={`ln-navbar-toggle-item${languagePreset === 'TS' ? ' active' : ''}`}
                        onClick={() => setLanguagePreset('TS')}
                      >
                        <img src={tsIcon} alt="TS" width={18} height={18} />
                      </button>
                    </div>
                    <span className="ln-navbar-prefs-label">Styling</span>
                    <div className="ln-navbar-toggle-group">
                      <button
                        className={`ln-navbar-toggle-item${stylePreset === 'CSS' ? ' active' : ''}`}
                        onClick={() => setStylePreset('CSS')}
                      >
                        <img src={cssIcon} alt="CSS" width={18} height={18} />
                      </button>
                      <button
                        className={`ln-navbar-toggle-item${stylePreset === 'TW' ? ' active' : ''}`}
                        onClick={() => setStylePreset('TW')}
                      >
                        <img src={twIcon} alt="TW" width={18} height={18} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          <button
            className="ln-navbar-icon-btn ln-navbar-theme-btn"
            onClick={toggleColorMode}
            aria-label={isLightTheme ? 'Switch to dark mode' : 'Switch to light mode'}
            title={isLightTheme ? 'Dark mode' : 'Light mode'}
          >
            {isLightTheme ? <LuMoon size={16} /> : <LuSun size={16} />}
          </button>

          <a
            className="ln-navbar-github"
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Kinora on GitHub, ${formattedStars} stars`}
          >
            <FaGithub size={16} aria-hidden="true" />
            <span aria-hidden="true">{formattedStars}</span>
          </a>

          <button
            className={`ln-navbar-hamburger${menuOpen ? ' open' : ''}`}
            onClick={() => setMenuOpen(o => !o)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            <span />
            <span />
            <span />
          </button>
        </div>

        {menuOpen && !showDocs && (
          <div className="ln-navbar-mobile-menu">
            {NAV_LINKS.map(({ label, to, tag, dropdown }) =>
              dropdown ? (
                <div className="ln-navbar-mobile-pages" key={label}>
                  <span className="ln-navbar-mobile-label">Landing pages</span>
                  {LANDING_PAGES.map(page =>
                    page.status === 'live' ? (
                      <Link
                        key={page.slug}
                        className="ln-navbar-mobile-link"
                        to={landingPagePath(page.slug)}
                        onClick={() => setMenuOpen(false)}
                      >
                        {page.name}
                        <span className="ln-navbar-page-badge is-live">Live</span>
                      </Link>
                    ) : (
                      <span key={page.slug} className="ln-navbar-mobile-link is-soon" aria-disabled="true">
                        {page.name}
                        <span className="ln-navbar-page-badge">Soon</span>
                      </span>
                    )
                  )}
                </div>
              ) : (
                <Link key={to} className="ln-navbar-mobile-link" to={to} onClick={() => setMenuOpen(false)}>
                  {label}
                  {tag && <span className="ln-navbar-tag">{tag}</span>}
                </Link>
              )
            )}
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="ln-navbar-mobile-link"
              onClick={() => setMenuOpen(false)}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <FaGithub size={14} /> GitHub
              </span>
              <span style={{ opacity: 0.6 }}>{formattedStars}</span>
            </a>
          </div>
        )}

        {menuOpen &&
          showDocs &&
          createPortal(
            <>
              <div className="ln-navbar-mobile-backdrop" onClick={() => setMenuOpen(false)} />
              <div className="ln-navbar-mobile-menu ln-navbar-mobile-menu-docs">
                <div className="ln-navbar-mobile-scroll">
                  <Link
                    className="sidebar-browse sidebar-browse--menu"
                    to="/get-started/index"
                    aria-current={onIndexPage ? 'page' : undefined}
                    tabIndex={onIndexPage ? -1 : undefined}
                    onClick={() => setMenuOpen(false)}
                  >
                    <LuLayoutGrid size={14} aria-hidden="true" className="sidebar-browse__icon" />
                    <span className="sidebar-browse__label">
                      {onIndexPage ? 'Viewing all components' : 'Browse all components'}
                    </span>
                  </Link>

                  <label className="ln-navbar-mobile-filter">
                    <LuSearch size={14} aria-hidden="true" />
                    <input
                      value={mobileFilter}
                      onChange={event => setMobileFilter(event.target.value)}
                      placeholder={`Filter ${TOTAL_COMPONENTS} components...`}
                      aria-label="Filter navigation"
                    />
                  </label>

                  {mobileCategories.map(cat => {
                    return (
                      <div className="ln-navbar-mobile-section" key={cat.name}>
                        {(cat.subcategories.length > 0 || (cat.index === 0 && showMobileFavorites)) && (
                          <>
                            <span className="ln-navbar-mobile-label">{cat.name}</span>
                            <div className="ln-navbar-mobile-group">
                              {cat.subcategories.map(sub => {
                                const path = `/${slugify(cat.name)}/${slugify(sub)}`;
                                return (
                                  <Link
                                    key={sub}
                                    className={`ln-navbar-mobile-link${location.pathname === path ? ' ln-navbar-mobile-link-active' : ''}`}
                                    to={path}
                                    onClick={() => setMenuOpen(false)}
                                  >
                                    {sub}
                                  </Link>
                                );
                              })}
                              {cat.index === 0 && showMobileFavorites && (
                                <Link
                                  className={`ln-navbar-mobile-link${location.pathname === '/favorites' ? ' ln-navbar-mobile-link-active' : ''}`}
                                  to="/favorites"
                                  onClick={() => setMenuOpen(false)}
                                >
                                  Favorites
                                </Link>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}

                  {!mobileHasResults && <p className="ln-navbar-mobile-empty">No matching pages</p>}
                </div>
              </div>
            </>,
            document.body
          )}
      </div>
    </header>
  );
};

export default Navbar;
