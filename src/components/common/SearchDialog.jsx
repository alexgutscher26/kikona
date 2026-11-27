import { useEffect, useLayoutEffect, useState, useRef, useCallback, useMemo } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  ArrowTurnBackwardIcon,
  File01Icon,
  Image01Icon,
  Motion01Icon,
  MousePointerClickIcon,
  PuzzleIcon,
  Search01Icon,
  TextFontIcon
} from '@hugeicons/core-free-icons';
import { Columns2, Heart, History, LayoutGrid, Shuffle, Sparkles, SunMoon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { componentMetadata } from '../../constants/Information';
import { docsIndex } from '../../constants/docsIndex';
import { searchIndex } from '../../constants/searchIndex';
import { getComponentMatchLabel, rankComponentSearch } from '../../utils/componentSearch';
import { isNaturalLanguageQuery, rankNaturalLanguage } from '../../utils/naturalLanguageSearch';
import { componentPath, pickRandomComponent } from '../../utils/componentPath';
import { tagsFor } from '../../utils/tags';
import { useColorMode } from '../setup/color-mode';
import './SearchDialog.css';

// The generated index carries `Information.tags`, which is empty for almost every component. Merge
// the derived tags used by the catalogue filter so typing "webgl" or "cursor" finds components here
// too.
const TAGS_BY_PATH = new Map(
  Object.values(componentMetadata)
    .map(meta => {
      try {
        return [new URL(meta.docsUrl).pathname, tagsFor(meta)];
      } catch {
        return null;
      }
    })
    .filter(Boolean)
);

const SEARCH_ENTRIES = [
  ...searchIndex.map(entry => ({
    ...entry,
    title: entry.name,
    categoryLabel: entry.category,
    tags: TAGS_BY_PATH.get(entry.path) ?? entry.tags
  })),
  ...docsIndex.map(entry => ({ ...entry, categoryLabel: entry.category, isDoc: true }))
];

const ACTIONS = [
  {
    action: 'surprise',
    title: 'Surprise me',
    meta: 'Jump to a random component',
    keywords: 'random pick dice',
    icon: Shuffle
  },
  {
    action: 'whats-new',
    title: "What's new",
    meta: 'New components and recent updates',
    keywords: 'digest latest changelog',
    icon: Sparkles
  },
  {
    action: 'collections',
    title: 'Collections',
    meta: 'Curated starter packs',
    keywords: 'lists packs curated',
    icon: LayoutGrid
  },
  {
    action: 'compare',
    title: 'Compare components',
    meta: 'Two components side by side',
    keywords: 'versus diff',
    icon: Columns2
  },
  {
    action: 'favorites',
    title: 'Favorites',
    meta: 'Your saved components',
    keywords: 'saved hearts',
    icon: Heart
  },
  {
    action: 'theme',
    title: 'Toggle theme',
    meta: 'Switch light and dark',
    keywords: 'dark light mode',
    icon: SunMoon
  },
  {
    action: 'changelog',
    title: 'Changelog',
    meta: 'Every component update',
    keywords: 'history releases',
    icon: History
  }
];

function searchActions(query) {
  const normalized = query.trim().toLowerCase();
  const matches = normalized
    ? ACTIONS.filter(action =>
        normalized.split(/\s+/).every(token =>
          `${action.title} ${action.meta} ${action.keywords}`.toLowerCase().includes(token)
        )
      )
    : ACTIONS;

  return matches.map(action => ({
    ...action,
    isAction: true,
    matchLabel: action.meta,
    score: 1000
  }));
}

function searchComponents(query) {
  if (!query || query.trim() === '') return [];
  const results = [];
  SEARCH_ENTRIES.forEach(entry => {
    const match = rankComponentSearch(
      {
        title: entry.title,
        categoryLabel: entry.categoryLabel,
        description: entry.description,
        tags: entry.tags,
        props: entry.props
      },
      query
    );

    if (match) {
      results.push({
        title: entry.title,
        path: entry.path,
        categoryLabel: entry.categoryLabel,
        isDoc: Boolean(entry.isDoc),
        prop: match.prop,
        matchLabel: getComponentMatchLabel(entry.categoryLabel, match.type, match.prop),
        score: match.score
      });
    }
  });

  // Requests like "find me a dark glowing background" do not match every token, so add a forgiving
  // ranking over the same descriptions and tags when the query reads like a sentence.
  if (isNaturalLanguageQuery(query)) {
    const reasonLabel = reason => {
      const [kind, value] = reason.split(':');
      if (kind === 'category') return '';
      if (kind === 'name') return `name: ${value}`;
      if (kind === 'tag') return `tag: ${value}`;
      if (kind === 'prop') return `prop: ${value}`;
      if (kind === 'description') return `“${value}”`;
      return reason;
    };

    const seen = new Set(results.map(result => result.path));
    const natural = rankNaturalLanguage(SEARCH_ENTRIES, query, 10).filter(({ item }) => !seen.has(item.path));
    for (const { item, score, reasons } of natural) {
      const labels = reasons.map(reasonLabel).filter(Boolean);
      results.push({
        title: item.title,
        path: item.path,
        categoryLabel: item.categoryLabel,
        isDoc: Boolean(item.isDoc),
        matchLabel: `${item.categoryLabel}${labels.length ? ` · ${labels.join(' · ')}` : ''}`,
        score: Math.min(score, 60)
      });
    }
  }

  return results.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title)).slice(0, 8);
}

const categoryIconMapping = {
  'Get Started': File01Icon,
  'Text Animations': TextFontIcon,
  Animations: Motion01Icon,
  Components: PuzzleIcon,
  Micro: MousePointerClickIcon,
  Backgrounds: Image01Icon
};

const Glyph = ({ icon, size = 16 }) => <HugeiconsIcon icon={icon} size={size} strokeWidth={1.6} aria-hidden="true" />;

const LucideGlyph = ({ icon: Icon, size = 16 }) => <Icon size={size} strokeWidth={1.8} aria-hidden="true" />;

const ResultRow = ({ index, selected, icon, title, badge, meta, trail, onHover, onSelect }) => (
  <div
    id={`search-result-${index}`}
    className="search-row"
    data-index={index}
    data-selected={selected ? '' : undefined}
    role="option"
    aria-selected={selected}
    onMouseMove={onHover}
    onClick={onSelect}
  >
    <span className="search-row-icon">{icon}</span>
    <span className="search-row-text">
      <span className="search-row-title">
        {title}
        {badge && <span className="search-row-badge">{badge}</span>}
      </span>
      <span className="search-row-meta">{meta}</span>
    </span>
    <span className="search-row-trail">
      <Glyph icon={trail} />
    </span>
  </div>
);

const SearchDialog = ({ isOpen, onClose }) => {
  const [inputValue, setInputValue] = useState('');
  const [searchValue, setSearchValue] = useState('');
  const [topGradientOpacity, setTopGradientOpacity] = useState(0);
  const [bottomGradientOpacity, setBottomGradientOpacity] = useState(1);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [keyboardNav, setKeyboardNav] = useState(false);
  const resultsRef = useRef(null);
  const inputRef = useRef(null);
  const [highlight, setHighlight] = useState(null);
  const navigate = useNavigate();
  const { toggleColorMode } = useColorMode();

  useEffect(() => {
    const t = setTimeout(() => {
      setSearchValue(inputValue);
      setSelectedIndex(-1);
    }, 180);
    return () => clearTimeout(t);
  }, [inputValue]);

  const actionResults = useMemo(() => searchActions(searchValue), [searchValue]);
  const componentResults = useMemo(() => searchComponents(searchValue), [searchValue]);
  const results = useMemo(
    () => [...actionResults, ...componentResults].slice(0, 12),
    [actionResults, componentResults]
  );

  const handleScroll = e => {
    const { scrollTop, scrollHeight, clientHeight } = e.target;
    setTopGradientOpacity(Math.min(scrollTop / 50, 1));
    const bottomDist = scrollHeight - (scrollTop + clientHeight);
    setBottomGradientOpacity(scrollHeight <= clientHeight ? 0 : Math.min(bottomDist / 50, 1));
  };

  useEffect(() => {
    if (!resultsRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = resultsRef.current;
    setBottomGradientOpacity(
      scrollHeight <= clientHeight ? 0 : Math.min((scrollHeight - (scrollTop + clientHeight)) / 50, 1)
    );
  }, [results]);

  const runAction = useCallback(
    action => {
      if (action === 'theme') {
        toggleColorMode();
        return;
      }
      if (action === 'surprise') {
        const key = pickRandomComponent();
        if (key) navigate(componentPath(key));
        return;
      }
      const paths = {
        'whats-new': '/whats-new',
        collections: '/collections',
        compare: '/compare',
        favorites: '/favorites',
        changelog: '/get-started/changelog'
      };
      if (paths[action]) navigate(paths[action]);
    },
    [navigate, toggleColorMode]
  );

  const handleSelect = useCallback(
    result => {
      if (!result) return;

      if (result.isAction) runAction(result.action);
      else if (result.path) navigate(result.path);

      setInputValue('');
      setSearchValue('');
      setSelectedIndex(-1);
      onClose();
    },
    [navigate, onClose, runAction]
  );

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (!results.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setKeyboardNav(true);
        setSelectedIndex(p => Math.min(p + 1, results.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setKeyboardNav(true);
        setSelectedIndex(p => Math.max(p - 1, 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleSelect(results[selectedIndex >= 0 ? selectedIndex : 0]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [results, selectedIndex, handleSelect, onClose]);

  useLayoutEffect(() => {
    const row = selectedIndex >= 0 ? resultsRef.current?.querySelector(`[data-index="${selectedIndex}"]`) : null;
    setHighlight(previous => {
      if (!row) return previous ? { ...previous, visible: false } : null;
      return { y: row.offsetTop, height: row.offsetHeight, visible: true, ready: Boolean(previous) };
    });
  }, [selectedIndex, results]);

  useEffect(() => {
    if (!keyboardNav || selectedIndex < 0 || !resultsRef.current) return;
    const container = resultsRef.current;
    const item = container.querySelector(`[data-index="${selectedIndex}"]`);
    if (!item) return;

    const margin = 50;
    const itemTop = item.offsetTop;
    const itemBottom = itemTop + item.offsetHeight;
    if (itemTop < container.scrollTop + margin) {
      container.scrollTo({ top: itemTop - margin, behavior: 'smooth' });
    } else if (itemBottom > container.scrollTop + container.clientHeight - margin) {
      container.scrollTo({
        top: itemBottom - container.clientHeight + margin,
        behavior: 'smooth'
      });
    }
    setKeyboardNav(false);
  }, [selectedIndex, keyboardNav]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setInputValue('');
      setSearchValue('');
      setSelectedIndex(-1);
      setTopGradientOpacity(0);
      setBottomGradientOpacity(1);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="search-backdrop" onClick={onClose}>
      <div
        className="search-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onClick={e => e.stopPropagation()}
      >
        <div className="search-input-row">
          <span className="search-input-icon">
            <Glyph icon={Search01Icon} size={18} />
          </span>
          <input
            ref={inputRef}
            className="search-input"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            placeholder="Search components, props, tags, docs, or type a command..."
            aria-label="Search or run a command"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={results.length > 0}
            aria-controls="search-results"
            aria-activedescendant={selectedIndex >= 0 ? `search-result-${selectedIndex}` : undefined}
          />
          <button type="button" className="search-kbd" onClick={onClose} aria-label="Close command palette">
            esc
          </button>
        </div>

        <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {searchValue
            ? `${results.length} ${results.length === 1 ? 'result' : 'results'} for ${searchValue}`
            : `${actionResults.length} actions available`}
        </p>

        {results.length > 0 && (
          <div className="search-results-wrapper">
            <div
              ref={resultsRef}
              id="search-results"
              className="search-results"
              role="listbox"
              aria-label="Commands and results"
              onScroll={handleScroll}
            >
              <span
                className="search-highlight"
                aria-hidden="true"
                data-ready={highlight?.ready ? '' : undefined}
                style={
                  highlight
                    ? {
                        height: highlight.height,
                        transform: `translateY(${highlight.y}px)`,
                        opacity: highlight.visible ? 1 : 0
                      }
                    : { opacity: 0 }
                }
              />

              {actionResults.length > 0 && <div className="search-group-label">Actions</div>}
              {actionResults.map((r, i) => (
                <ResultRow
                  key={`action-${r.action}`}
                  index={i}
                  selected={i === selectedIndex}
                  icon={<LucideGlyph icon={r.icon} />}
                  title={r.title}
                  meta={r.meta}
                  trail={ArrowTurnBackwardIcon}
                  onHover={() => i !== selectedIndex && setSelectedIndex(i)}
                  onSelect={() => handleSelect(r)}
                />
              ))}

              {componentResults.length > 0 && <div className="search-group-label">Kinora</div>}
              {componentResults.map((r, i) => {
                const index = actionResults.length + i;
                return (
                  <ResultRow
                    key={r.path}
                    index={index}
                    selected={index === selectedIndex}
                    icon={
                      <Glyph
                        icon={r.isDoc ? File01Icon : categoryIconMapping[r.categoryLabel] || Search01Icon}
                      />
                    }
                    title={r.title}
                    badge={r.prop ? `prop: ${r.prop}` : undefined}
                    meta={r.matchLabel}
                    trail={ArrowTurnBackwardIcon}
                    onHover={() => index !== selectedIndex && setSelectedIndex(index)}
                    onSelect={() => handleSelect(r)}
                  />
                );
              })}
            </div>

            <div className="search-gradient search-gradient-top" style={{ opacity: topGradientOpacity }} />
            <div className="search-gradient search-gradient-bottom" style={{ opacity: bottomGradientOpacity }} />
          </div>
        )}

        {searchValue && results.length === 0 && (
          <p className="search-no-results">
            No results for <strong>{searchValue}</strong>
          </p>
        )}

        <div className="search-footer">
          <div className="search-hints" aria-hidden="true">
            <span>
              <kbd>↑</kbd>
              <kbd>↓</kbd>
              Navigate
            </span>
            <span>
              <kbd>↵</kbd>
              Open
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchDialog;
