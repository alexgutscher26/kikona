// The preview video library (webm/mp4 + posters) can live on a CDN or object bucket instead of the
// repo. Set VITE_MEDIA_BASE_URL to the public origin (for example https://media.kinora.dev) and the
// browse cards, sidebar previews and landing posters will load from there. Any other asset stays
// local, so the switch is limited to /assets/video/*.
const MEDIA_BASE_URL = String(import.meta.env.VITE_MEDIA_BASE_URL || '').replace(/\/+$/, '');

export const hasRemoteMedia = Boolean(MEDIA_BASE_URL);

export const mediaUrl = value => {
  if (!MEDIA_BASE_URL || typeof value !== 'string') return value;
  return value.startsWith('/assets/video/') ? `${MEDIA_BASE_URL}${value}` : value;
};
