import process from 'node:process';
import { generateLicenseKey, hashLicenseKey, LICENSE_PREFIX } from '../src/utils/licence.js';

/**
 * Mints and revokes Pro licence keys.
 *
 *   npm run license:issue -- --email ada@example.com --plan solo [--seats 1] [--days 365]
 *   npm run license:revoke -- --hash <key_hash>
 *   npm run license:revoke -- --email ada@example.com
 *
 * Both commands print the SQL to run against the `pro_licenses` table; this script never talks to
 * Cloudflare and needs no credentials, so it is safe to run anywhere. Only the hash is stored, so a
 * key that is not copied when it is printed has to be reissued.
 */

const USAGE = `Usage:
  node scripts/proLicense.js issue --email <address> [--plan solo|team] [--seats 1] [--days 365]
  node scripts/proLicense.js revoke --hash <sha256> | --email <address>`;

/**
 * @param {string[]} argv
 * @param {string} name
 * @returns {string | undefined}
 */
const flag = (argv, name) => {
  const index = argv.indexOf(`--${name}`);
  return index === -1 ? undefined : argv[index + 1];
};

/** @param {unknown} value */
const sqlString = value => `'${String(value).replace(/'/g, "''")}'`;

/** @param {string} message */
const fail = message => {
  console.error(`${message}\n\n${USAGE}`);
  process.exit(1);
};

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const HASH = /^[0-9a-f]{64}$/;

const issue = async argv => {
  const email = flag(argv, 'email');
  if (!email || !EMAIL.test(email)) fail('--email is required.');

  const plan = flag(argv, 'plan') ?? 'solo';
  if (!['solo', 'team'].includes(plan)) fail('--plan must be "solo" or "team".');

  const seats = Number(flag(argv, 'seats') ?? 1);
  if (!Number.isInteger(seats) || seats < 1) fail('--seats must be a positive whole number.');

  const days = flag(argv, 'days');
  const expiresAt = days === undefined ? null : Date.now() + Number(days) * 86400000;
  if (expiresAt !== null && !Number.isFinite(expiresAt)) fail('--days must be a positive whole number.');

  const key = generateLicenseKey();
  const hash = await hashLicenseKey(key);
  const now = Date.now();

  console.log(`Licence key for ${email} — shown once, copy it now:\n`);
  console.log(`  ${key}\n`);
  console.log('Apply it with wrangler (the hash is what the Worker checks):\n');
  console.log(
    `INSERT INTO pro_licenses (key_hash, email, plan, seats, issued_at, expires_at)\n` +
      `VALUES (${sqlString(hash)}, ${sqlString(email)}, ${sqlString(plan)}, ${seats}, ${now}, ` +
      `${expiresAt === null ? 'NULL' : String(expiresAt)});`
  );
  console.log(`\n  npx wrangler d1 execute kinora --remote --command "<the statement above>"`);
  console.log(`\nThe buyer sets it as KINORA_PRO_LICENSE=${LICENSE_PREFIX}… in their .env.local.`);
};

const revoke = argv => {
  const hash = flag(argv, 'hash');
  const email = flag(argv, 'email');

  if (hash !== undefined) {
    if (!HASH.test(hash)) fail('--hash must be the 64 character hex hash stored in pro_licenses.key_hash.');
    console.log(`UPDATE pro_licenses SET revoked_at = ${Date.now()} WHERE key_hash = ${sqlString(hash)};`);
    return;
  }

  if (email !== undefined) {
    if (!EMAIL.test(email)) fail('--email is not a valid address.');
    console.log(`UPDATE pro_licenses SET revoked_at = ${Date.now()} WHERE email = ${sqlString(email)};`);
    return;
  }

  fail('Pass --hash or --email.');
};

const [command, ...rest] = process.argv.slice(2);

if (command === 'issue') await issue(rest);
else if (command === 'revoke') revoke(rest);
else if (command === '--help' || command === '-h' || command === undefined) console.log(USAGE);
else fail(`Unknown command "${command}".`);
