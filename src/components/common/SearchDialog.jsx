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
import { useNavigate } from 'react-router-dom';
import { docsIndex } from '../../constants/docsIndex';
import { searchIndex } from '../../constants/searchIndex';
import { getComponentMatchLabel, rankComponentSearch } from '../../utils/componentSearch';
import { isNaturalLanguageQuery, rankNaturalLanguage } from '../../utils/naturalLanguageSearch';
import './SearchDialog.css';

const SEARCH_ENTRIES = [
  ...searchIndex.map(entry => ({ ...entry, title: entry.name, categoryLabel: entry.category })),
  ...docsIndex.map(entry => ({ ...entry, categoryLabel: entry.category, isDoc: true }))
];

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
    const seen = new Set(results.map(result => result.path));
    const natural = rankNaturalLanguage(SEARCH_ENTRIES, query, 10).filter(({ item }) => !seen.has(item.path));
    for (const { item, score, reasons } of natural) {
      results.push({
        title: item.title,
        path: item.path,
        categoryLabel: item.categoryLabel,
        isDoc: Boolean(item.isDoc),
        matchLabel: `${item.categoryLabel} · ${reasons.join(' · ')}`,
        score: Math.min(score, 60)
      });
    }
  }

  // Requests like "find me a dark glowing background" do not match every token, so add a forgiving
  // ranking over the same descriptions and tags when the query reads like a sentence.
  if (isNaturalLanguageQuery(query)) {
    const seen = new Set(results.map(result => result.path));
    const natural = rankNaturalLanguage(SEARCH_ENTRIES, query, 10).filter(({ item }) => !seen.has(item.path));
    for (const { item, score, reasons } of natural) {
      results.push({
        title: item.title,
        path: item.path,
        categoryLabel: item.categoryLabel,
        isDoc: Boolean(item.isDoc),
        matchLabel: `${item.categoryLabel} · ${reasons.join(' · ')}`,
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
    <span className="search-row-icon">
      <Glyph icon={icon} />
    </span>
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

  useEffect(() => {
    const t = setTimeout(() => {
      setSearchValue(inputValue);
      setSelectedIndex(-1);
    }, 180);
    return () => clearTimeout(t);
  }, [inputValue]);

  const results = useMemo(() => searchComponents(searchValue), [searchValue]);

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

  const handleSelect = useCallback(
    result => {
      if (!result) return;

      navigate(result.path);

      setInputValue('');
      setSearchValue('');
      setSelectedIndex(-1);
      onClose();
    },
    [navigate, onClose]
  );

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (!searchValue) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setKeyboardNav(true);
        setSelectedIndex(p => Math.min(p + 1, results.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setKeyboardNav(true);
        setSelectedIndex(p => Math.max(p - 1, 0));
      } else if (e.key === 'Enter' && selectedIndex >= 0) {
        e.preventDefault();
        handleSelect(results[selectedIndex]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [results, searchValue, selectedIndex, handleSelect, onClose]);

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
        aria-label="Search components"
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
            placeholder="Search components, categories, or keywords..."
            aria-label="Search components"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={Boolean(searchValue)}
            aria-controls="search-results"
            aria-activedescendant={selectedIndex >= 0 ? `search-result-${selectedIndex}` : undefined}
          />
          <button type="button" className="search-kbd" onClick={onClose} aria-label="Close search">
            esc
          </button>
        </div>

        <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {searchValue
            ? `${results.length} ${results.length === 1 ? 'result' : 'results'} for ${searchValue}`
            : 'Type to search components'}
        </p>

        {searchValue && (
          <div className="search-results-wrapper">
            <div
              ref={resultsRef}
              id="search-results"
              className="search-results"
              role="listbox"
              aria-label="Search results"
              onScroll={handleScroll}
            >
              {results.length > 0 ? (
                <>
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

                  {results.length > 0 && <div className="search-group-label">Kinora</div>}

                  {results.map((r, i) => (
                    <ResultRow
                      key={r.path}
                      index={i}
                      selected={i === selectedIndex}
                      icon={r.isDoc ? File01Icon : categoryIconMapping[r.categoryLabel] || Search01Icon}
                      title={r.title}
                      badge={r.prop ? `prop: ${r.prop}` : undefined}
                      meta={r.matchLabel}
                      trail={ArrowTurnBackwardIcon}
                      onHover={() => i !== selectedIndex && setSelectedIndex(i)}
                      onSelect={() => handleSelect(r)}
                    />
                  ))}
                </>
              ) : (
                <p className="search-no-results">
                  No results for <strong>{searchValue}</strong>
                </p>
              )}
            </div>

            <div className="search-gradient search-gradient-top" style={{ opacity: topGradientOpacity }} />
            <div className="search-gradient search-gradient-bottom" style={{ opacity: bottomGradientOpacity }} />
          </div>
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
