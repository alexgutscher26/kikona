const env = import.meta.env || {};

export const ACCOUNT_SYNC_ENABLED = env.VITE_FAVORITES_SYNC === '1';

const request = async (path, options = {}) => {
  const response = await fetch(path, { credentials: 'same-origin', ...options });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
};

export const mergeFavorites = (local = [], remote = []) => [
  ...new Set([...(local || []), ...(remote || [])].filter(key => typeof key === 'string' && key.includes('/')))
];

export const getAccountSession = () => request('/api/auth/session');

export const pullFavorites = async () => (await request('/api/favorites')).components || [];

export const pushFavorites = async components => {
  await request('/api/favorites', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ components })
  });
};

export const syncFavorites = async local => {
  const remote = await pullFavorites();
  const components = mergeFavorites(local, remote);
  const changed = components.length !== remote.length || components.some(key => !remote.includes(key));
  if (changed) await pushFavorites(components);
  return components;
};

export const signOut = () => request('/api/auth/logout', { method: 'POST' });

export const signIn = () => {
  window.location.assign('/api/auth/github');
};
