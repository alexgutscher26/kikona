// Response headers applied by the Worker to every page, asset and redirect.
//
// The site has no inline scripts except the two static blocks in index.html: the theme/boot script and
// the WebSite JSON-LD block. Both are pinned by SHA-256 so `script-src` never needs 'unsafe-inline'.
// `scripts/security.test.js` recomputes the hashes from index.html and fails when they drift.
export const INLINE_SCRIPT_HASHES = [
  // <script id="rb-boot-script"> — theme + boot loader handoff in index.html
  'sha256-b5Rb7WCBcdak6VkqF/94kOgLZgwbcj2N7zNPf6z3kY0=',
  // <script type="application/ld+json"> — WebSite structured data in index.html
  'sha256-3Ij2fm/VwayYnUZJJFSSSckj9WF6CxI8KXRJeXG2/7c='
];

// Every origin here is used by a demo or by the page shell. Keep this list in sync with `src/`:
// scripts/security.test.js asserts the policy still lists the documented hosts.
export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "frame-src 'none'",
  "form-action 'self' https://buttondown.com",
  "manifest-src 'self'",
  `script-src 'self' ${INLINE_SCRIPT_HASHES.map(hash => `'${hash}'`).join(' ')} https://cdn.jsdelivr.net`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "style-src-attr 'unsafe-inline'",
  "img-src 'self' data: blob: https://images.unsplash.com https://picsum.photos https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com https://github.com https://avatars.githubusercontent.com https://pbs.twimg.com https://media.kinora.dev",
  "font-src 'self' data: https://fonts.gstatic.com",
  "media-src 'self' blob: mediastream: https://media.kinora.dev",
  "worker-src 'self' blob:",
  "connect-src 'self' https://kinora.dev https://api.github.com https://github-contributions-api.jogruber.de https://api.fxtwitter.com https://cdn.jsdelivr.net https://raw.githubusercontent.com https://*.ingest.sentry.io https://*.ingest.us.sentry.io"
].join('; ');

// Camera and microphone stay available to same-origin demos (ReflectiveCard, GridScan, VoicePill).
export const PERMISSIONS_POLICY = [
  'accelerometer=()',
  'bluetooth=()',
  'browsing-topics=()',
  'camera=(self)',
  'display-capture=()',
  'fullscreen=(self)',
  'geolocation=()',
  'gyroscope=()',
  'magnetometer=()',
  'microphone=(self)',
  'payment=()',
  'serial=()',
  'usb=()'
].join(', ');

export const SECURITY_HEADERS = {
  'Content-Security-Policy': CONTENT_SECURITY_POLICY,
  'Permissions-Policy': PERMISSIONS_POLICY
};

export const withSecurityHeaders = response => {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) headers.set(name, value);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
};
