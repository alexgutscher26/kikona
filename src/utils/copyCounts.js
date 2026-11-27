import { componentMetadata } from '../constants/Information.js';

const STORAGE_KEY = 'kinora:copy-counts';

const read = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return Object.fromEntries(
      Object.entries(parsed).filter(([, count]) => Number.isFinite(count) && count > 0)
    );
  } catch {
    return {};
  }
};

const write = counts => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(counts));
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new CustomEvent('copies:updated', { detail: counts }));
    }
  } catch {
    // Storage is optional; a blocked quota must not break copying.
  }
};

export const getCopyCounts = read;

export const getCopyCount = key => read()[key] || 0;

export const recordCopy = key => {
  if (!key) return;
  const counts = read();
  counts[key] = (counts[key] || 0) + 1;
  write(counts);
};

export const componentKeyForPath = pathname => {
  if (typeof pathname !== 'string' || !pathname) return null;
  for (const [key, meta] of Object.entries(componentMetadata)) {
    try {
      if (new URL(meta.docsUrl).pathname === pathname) return key;
    } catch {
      // Ignore malformed docs URLs.
    }
  }
  return null;
};

export const recordCopyForPath = (pathname = typeof window !== 'undefined' ? window.location.pathname : '') => {
  const key = componentKeyForPath(pathname);
  if (key) recordCopy(key);
  return key;
};
