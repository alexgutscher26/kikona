import { bundleSizes } from '../constants/bundleSizes.js';

export const getBundleKb = name => {
  const kb = bundleSizes?.[name];
  return typeof kb === 'number' && kb > 0 ? kb : null;
};

export const formatKb = kb => {
  if (typeof kb !== 'number' || !Number.isFinite(kb) || kb <= 0) return '—';
  if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`;
  return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
};
