import { useQueryStates } from 'nuqs';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EMBED_MESSAGE_TYPE, normalizeEmbedProps } from '../utils/embed';
import {
  buildPresetUrl,
  clearStoredProps,
  randomizeProps as buildRandomProps,
  readPresetFromSearch,
  readStoredProps,
  serializePresetProps,
  writeStoredProps
} from '../utils/preset';

import { useColorMode } from '../components/setup/color-mode';
import { getBackgroundLightProps } from '../constants/backgroundThemeProps';
import { announce } from '../utils/announce';

const isHexColor = value => typeof value === 'string' && /^#?[0-9a-fA-F]{3,8}$/.test(value);

const sameValue = (a, b) => (Array.isArray(a) || Array.isArray(b) ? JSON.stringify(a) === JSON.stringify(b) : a === b);

const createParser = defaultValue => {
  if (Array.isArray(defaultValue)) {
    return {
      parse: v =>
        v === null || v === ''
          ? null
          : v.split(',').map(item => (isHexColor(item) && !item.startsWith('#') ? `#${item}` : item)),
      serialize: v =>
        Array.isArray(v) ? v.map(item => (isHexColor(item) ? item.replace(/^#/, '') : item)).join(',') : String(v),
      eq: sameValue
    };
  }
  if (typeof defaultValue === 'number') {
    return {
      parse: v => (v === null || v === '' ? null : Number(v)),
      serialize: v => String(v),
      eq: (a, b) => a === b
    };
  }
  if (typeof defaultValue === 'boolean') {
    return {
      parse: v => (v === null || v === '' ? null : v === 'true'),
      serialize: v => String(v),
      eq: (a, b) => a === b
    };
  }
  if (typeof defaultValue === 'string' && defaultValue.startsWith('#') && isHexColor(defaultValue)) {
    return {
      parse: v => (v === null || v === '' ? null : isHexColor(v) ? `#${v.replace(/^#/, '')}` : v),
      serialize: v => (isHexColor(v) ? v.replace(/^#/, '') : String(v)),
      eq: (a, b) => a === b
    };
  }
  return {
    parse: v => (v === null || v === '' ? null : v),
    serialize: v => String(v),
    eq: (a, b) => a === b
  };
};

/**
 * A shared preset wins over remembered props, and the URL always wins over
 * both. Remembered props are skipped entirely when the URL carries a preset or
 * any prop, so a link never gets overwritten by the visitor's last visit.
 */
const getInitialState = defaultProps => {
  if (typeof window === 'undefined') return { preset: {}, stored: {} };

  const params = new URLSearchParams(window.location.search);
  const hasUrlProps = [...params.keys()].some(key => key === 'preset' || Object.hasOwn(defaultProps, key));

  return {
    preset: readPresetFromSearch(window.location.search, defaultProps) || {},
    stored: hasUrlProps ? {} : readStoredProps(window.location.pathname, defaultProps) || {}
  };
};

export function useComponentProps(defaultProps) {
  const defaultPropsRef = useRef(defaultProps);
  const { colorMode } = useColorMode();
  const lightProps = useMemo(() => getBackgroundLightProps(), []);

  const effectiveDefaultProps = useMemo(
    () =>
      colorMode === 'light' && lightProps ? { ...defaultPropsRef.current, ...lightProps } : defaultPropsRef.current,
    [colorMode, lightProps]
  );

  const parsers = useMemo(() => {
    const result = {};
    for (const [key, defaultValue] of Object.entries(defaultPropsRef.current)) {
      result[key] = createParser(defaultValue);
    }
    return result;
  }, []);

  const [queryState, setQueryState] = useQueryStates(parsers);

  const [initialState] = useState(() => getInitialState(defaultPropsRef.current));
  const [presetProps, setPresetProps] = useState(initialState.preset);
  const [restoredProps, setRestoredProps] = useState(initialState.stored);
  const [embedOverrides, setEmbedOverrides] = useState({});

  const inEmbed = typeof window !== 'undefined' && window.location.pathname.startsWith('/embed/');

  const props = useMemo(() => {
    const merged = { ...effectiveDefaultProps, ...presetProps, ...restoredProps };
    for (const [key, value] of Object.entries(queryState)) {
      if (value !== null) {
        merged[key] = value;
      }
    }
    return { ...merged, ...embedOverrides };
  }, [effectiveDefaultProps, presetProps, restoredProps, queryState, embedOverrides]);

  const hasChanges = useMemo(() => {
    if (Object.values(queryState).some(value => value !== null)) return true;
    return (
      Object.keys(presetProps).length > 0 ||
      Object.keys(restoredProps).length > 0 ||
      Object.keys(embedOverrides).length > 0
    );
  }, [queryState, presetProps, restoredProps, embedOverrides]);

  const applyUpdates = useCallback(
    updates => {
      if (inEmbed) {
        setEmbedOverrides(previous => {
          const next = { ...previous };
          for (const [name, value] of Object.entries(updates)) {
            if (sameValue(value, effectiveDefaultProps[name])) delete next[name];
            else next[name] = value;
          }
          return next;
        });
        return;
      }

      // A preset or remembered value would otherwise shadow a prop the user
      // has just set back to its default, so drop it from those layers first.
      const names = Object.keys(updates);
      const withoutNames = previous => {
        if (!names.some(name => Object.hasOwn(previous, name))) return previous;
        const next = { ...previous };
        for (const name of names) delete next[name];
        return next;
      };
      setPresetProps(withoutNames);
      setRestoredProps(withoutNames);

      const newState = {};
      for (const [name, value] of Object.entries(updates)) {
        newState[name] = sameValue(value, effectiveDefaultProps[name]) ? null : value;
      }
      setQueryState(newState);
    },
    [inEmbed, effectiveDefaultProps, setQueryState]
  );

  const updateProp = useCallback(
    (name, value) => {
      applyUpdates({ [name]: value });
    },
    [applyUpdates]
  );

  const updateProps = useCallback(
    updates => {
      applyUpdates(updates);
      if ('preset' in updates) announce(`Preset applied: ${updates.preset}`);
    },
    [applyUpdates]
  );

  useEffect(() => {
    if (!inEmbed) return undefined;

    const onMessage = event => {
      if (event.source !== window.parent) return;
      const data = event.data;
      if (!data || data.type !== EMBED_MESSAGE_TYPE) return;
      const updates = normalizeEmbedProps(data.props, defaultPropsRef.current);
      if (Object.keys(updates).length > 0) applyUpdates(updates);
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [inEmbed, applyUpdates]);

  // Remember the last configuration per component. Skipped inside embeds: a
  // host page's props should never overwrite the visitor's own settings.
  useEffect(() => {
    if (inEmbed || typeof window === 'undefined') return undefined;

    const pathname = window.location.pathname;
    const timer = window.setTimeout(() => {
      writeStoredProps(pathname, props, effectiveDefaultProps);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [props, effectiveDefaultProps, inEmbed]);

  const resetProps = useCallback(() => {
    if (typeof window !== 'undefined' && !inEmbed) clearStoredProps(window.location.pathname);

    setPresetProps({});
    setRestoredProps({});
    setEmbedOverrides({});

    const resetState = {};
    for (const key of Object.keys(defaultPropsRef.current)) {
      resetState[key] = null;
    }
    setQueryState(resetState);
    announce('Props reset to defaults');
  }, [inEmbed, setQueryState]);

  const randomizeProps = useCallback(() => {
    const updates = buildRandomProps(props, effectiveDefaultProps);
    if (Object.keys(updates).length === 0) {
      announce('Nothing to randomize for this component');
      return;
    }
    applyUpdates(updates);
    announce('Props randomized');
  }, [props, effectiveDefaultProps, applyUpdates]);

  const getShareUrl = useCallback(() => {
    if (typeof window === 'undefined') return '';

    return buildPresetUrl({
      origin: window.location.origin,
      pathname: window.location.pathname,
      search: window.location.search,
      props,
      defaultProps: effectiveDefaultProps
    });
  }, [props, effectiveDefaultProps]);

  return {
    props,
    defaultProps: effectiveDefaultProps,
    updateProp,
    updateProps,
    resetProps,
    randomizeProps,
    hasChanges,
    getShareUrl,
    changedProps: useMemo(() => serializePresetProps(props, effectiveDefaultProps), [props, effectiveDefaultProps])
  };
}

export default useComponentProps;
