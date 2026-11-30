-- Optional D1 schema for favorites sync and aggregate usage counters.
-- Create the database, bind it as DB, then run:
--   npx wrangler d1 execute kinora --file=worker/schema.sql --remote

CREATE TABLE IF NOT EXISTS favorites (
  user_id TEXT NOT NULL,
  component_key TEXT NOT NULL,
  PRIMARY KEY (user_id, component_key)
);

CREATE TABLE IF NOT EXISTS component_usage (
  path TEXT PRIMARY KEY,
  views INTEGER NOT NULL DEFAULT 0
);

-- Pro registry licences. Only the SHA-256 hash of a key is stored, so this table never hands out
-- installs if it leaks. `npm run license:issue` prints the row to insert; `license:revoke` retires
-- one. `expires_at` and `revoked_at` are milliseconds, and NULL means "never" / "still valid".
CREATE TABLE IF NOT EXISTS pro_licenses (
  key_hash TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  plan TEXT NOT NULL DEFAULT 'solo',
  seats INTEGER NOT NULL DEFAULT 1,
  issued_at INTEGER NOT NULL,
  expires_at INTEGER,
  revoked_at INTEGER,
  last_used_at INTEGER
);

CREATE INDEX IF NOT EXISTS pro_licenses_email ON pro_licenses (email);
