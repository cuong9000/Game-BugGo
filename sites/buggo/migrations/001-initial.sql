PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  handle TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  avatar TEXT NOT NULL DEFAULT 'leaf',
  password TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS logins (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS rounds (
  id TEXT PRIMARY KEY,
  visitor_hash TEXT NOT NULL,
  started_by INTEGER REFERENCES users(id),
  seed INTEGER NOT NULL,
  started_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS scores (
  round_id TEXT PRIMARY KEY REFERENCES rounds(id),
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  score INTEGER NOT NULL CHECK (score >= 0),
  caught INTEGER NOT NULL CHECK (caught >= 0),
  played_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS scores_user ON scores(user_id, played_at DESC);
CREATE INDEX IF NOT EXISTS scores_period ON scores(played_at);
CREATE INDEX IF NOT EXISTS rounds_visitor ON rounds(visitor_hash, started_at);
