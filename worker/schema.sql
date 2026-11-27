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
