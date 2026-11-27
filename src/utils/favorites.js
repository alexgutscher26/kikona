const STORAGE_KEY = 'savedComponents';
export const FAVORITES_EXPORT_VERSION = 1;
const MAX_IMPORTED = 500;

const read = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(x => typeof x === 'string') : [];
  } catch {
    return [];
  }
};

const write = list => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));

    try {
      window.dispatchEvent(new CustomEvent('favorites:updated', { detail: list }));
    } catch {
      // no-op
    }
  } catch {
    // no-op
  }
};

export const getSavedComponents = () => read();

export const isComponentSaved = key => read().includes(key);

export const addSavedComponent = key => {
  const list = read();
  if (!list.includes(key)) {
    const next = [...list, key];
    write(next);
    return next;
  }
  return list;
};

export const removeSavedComponent = key => {
  const list = read();
  const next = list.filter(item => item !== key);
  write(next);
  return next;
};

export const toggleSavedComponent = key => {
  const list = read();
  if (list.includes(key)) {
    const next = list.filter(item => item !== key);
    write(next);
    return { saved: false, list: next };
  }
  const next = [...list, key];
  write(next);
  return { saved: true, list: next };
};

export const setSavedComponents = keys => {
  const next = [
    ...new Set((Array.isArray(keys) ? keys : []).filter(key => typeof key === 'string' && key.includes('/')))
  ];
  write(next);
  return next;
};

export const serializeFavorites = (keys = read(), exportedAt = new Date()) =>
  JSON.stringify(
    {
      app: 'kinora',
      version: FAVORITES_EXPORT_VERSION,
      exportedAt: exportedAt.toISOString(),
      components: (Array.isArray(keys) ? keys : []).filter(key => typeof key === 'string' && key.includes('/'))
    },
    null,
    2
  );

export const parseFavoritesFile = text => {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('That file is not valid JSON.');
  }

  const raw = Array.isArray(data) ? data : data?.components;
  if (!Array.isArray(raw)) throw new Error('That file does not contain a components list.');

  const seen = new Set();
  const components = [];
  for (const key of raw) {
    if (typeof key !== 'string' || !key.includes('/') || seen.has(key)) continue;
    seen.add(key);
    components.push(key);
  }

  return {
    components: components.slice(0, MAX_IMPORTED),
    skipped: raw.length - Math.min(components.length, MAX_IMPORTED)
  };
};

export const mergeSavedComponents = keys => {
  const list = read();
  const next = [...list];
  for (const key of Array.isArray(keys) ? keys : []) {
    if (typeof key === 'string' && key.includes('/') && !next.includes(key)) next.push(key);
  }
  write(next);
  return next;
};

export default {
  getSavedComponents,
  isComponentSaved,
  addSavedComponent,
  removeSavedComponent,
  toggleSavedComponent
};
