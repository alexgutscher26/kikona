const env = import.meta.env || {};

export const USAGE_ENABLED = env.VITE_USAGE_COUNTERS === '1';

const storageKey = (path, date = new Date()) => `kinora:usage:${date.toISOString().slice(0, 10)}:${path}`;

export const hasRecordedView = (path, storage = localStorage) => {
  try {
    return storage.getItem(storageKey(path)) === '1';
  } catch {
    return true;
  }
};

export const markRecordedView = (path, storage = localStorage) => {
  try {
    storage.setItem(storageKey(path), '1');
  } catch {
    // Storage can be unavailable in private modes; the view is still counted once.
  }
};

const read = async response => {
  const data = await response.json().catch(() => ({}));
  return response.ok ? Number(data.views) || 0 : null;
};

export const fetchUsage = async path => {
  try {
    return await read(await fetch(`/api/usage?path=${encodeURIComponent(path)}`, { credentials: 'same-origin' }));
  } catch {
    return null;
  }
};

export const recordUsage = async path => {
  if (hasRecordedView(path)) return null;
  try {
    const response = await fetch('/api/usage', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path })
    });
    const views = await read(response);
    if (views !== null) markRecordedView(path);
    return views;
  } catch {
    return null;
  }
};
