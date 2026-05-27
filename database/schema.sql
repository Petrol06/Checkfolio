CREATE EXTENSION IF NOT EXISTS "pgcrypto";

DO $$ BEGIN
  CREATE TYPE backlog_status AS ENUM ('playing', 'done', 'dropped', 'wishlist');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email varchar(255) UNIQUE NOT NULL,
  name varchar(120) NOT NULL,
  password_hash varchar(255) NOT NULL,
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS games (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rawg_id varchar(64) UNIQUE NOT NULL,
  title varchar(255) NOT NULL,
  cover_url text,
  genre varchar(120),
  developer varchar(255),
  release_year int,
  cached_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS backlog_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  game_id uuid NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  status backlog_status NOT NULL DEFAULT 'wishlist',
  rating int CHECK (rating IS NULL OR rating BETWEEN 1 AND 5),
  notes text,
  updated_at timestamp NOT NULL DEFAULT now(),
  UNIQUE (user_id, game_id)
);

CREATE INDEX IF NOT EXISTS idx_backlog_entries_user_id ON backlog_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_backlog_entries_status ON backlog_entries(status);

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_backlog_entries_updated_at ON backlog_entries;
CREATE TRIGGER trg_backlog_entries_updated_at
BEFORE UPDATE ON backlog_entries
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();
