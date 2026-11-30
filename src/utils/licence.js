// Licence key format shared by the Worker gate (`worker/pro.js`) and the issuing CLI
// (`scripts/proLicense.js`). The key is only ever shown once, at issue time; everything downstream
// stores and compares the SHA-256 hash, so a database leak does not hand out installs.

/** Prefix every Pro key carries, so a pasted value is recognisable in an env file. */
export const LICENSE_PREFIX = 'knr_';

const encoder = new TextEncoder();

/** Lowercase hex, the shape stored in `pro_licenses.key_hash`. */
const toHex = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');

/**
 * Mint a new licence key: the prefix plus 40 hex characters (160 bits) from the platform CSPRNG.
 *
 * @returns {string}
 */
export const generateLicenseKey = () => `${LICENSE_PREFIX}${toHex(crypto.getRandomValues(new Uint8Array(20)))}`;

/**
 * Hash a presented key. Deterministic and synchronous to await; works in Workers and Node alike.
 *
 * @param {string} key
 * @returns {Promise<string>} Lowercase hex SHA-256 of the key.
 */
export const hashLicenseKey = async key =>
  toHex(new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(key))));

/** True when a value looks like a key this project issued. */
export const looksLikeLicenseKey = value =>
  typeof value === 'string' && new RegExp(`^${LICENSE_PREFIX}[0-9a-f]{40}$`).test(value.trim());
