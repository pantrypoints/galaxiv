-- Galaxiv Database Schema for Turso (libsql / SQLite)
-- Run via: turso db shell <your-db> < drizzle/0000_initial.sql

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#00d4ff',
  home_star_id TEXT,
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS stars (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  spectral_type TEXT NOT NULL,
  x REAL NOT NULL,
  y REAL NOT NULL,
  z REAL NOT NULL,
  mass REAL NOT NULL,
  luminosity REAL NOT NULL,
  temperature INTEGER NOT NULL,
  distance REAL NOT NULL,
  radius REAL NOT NULL,
  constellation TEXT,
  fact TEXT
);

CREATE TABLE IF NOT EXISTS planets (
  id TEXT PRIMARY KEY,
  star_id TEXT NOT NULL REFERENCES stars(id),
  name TEXT NOT NULL,
  orbit_index INTEGER NOT NULL,
  planet_type TEXT NOT NULL,  -- rocky|desert|oceanic|volcanic|ice|gas|barren
  size TEXT NOT NULL,         -- tiny|small|medium|large|giant
  livable_space INTEGER NOT NULL,
  base_resources INTEGER NOT NULL,
  resource_replenishment_rate REAL NOT NULL,
  population_growth_rate REAL NOT NULL,
  distance_from_star REAL NOT NULL,
  in_habitable_zone INTEGER NOT NULL DEFAULT 0,
  atmosphere TEXT,
  description TEXT
);

CREATE TABLE IF NOT EXISTS colonies (
  id TEXT PRIMARY KEY,
  planet_id TEXT NOT NULL UNIQUE REFERENCES planets(id),
  user_id TEXT NOT NULL REFERENCES users(id),
  population REAL NOT NULL DEFAULT 1000,
  research_allocation REAL NOT NULL DEFAULT 0.5,
  resources REAL NOT NULL,
  accumulated_research REAL NOT NULL DEFAULT 0,
  accumulated_industry REAL NOT NULL DEFAULT 0,
  last_updated INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS tech (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  propulsion_level INTEGER NOT NULL DEFAULT 1,
  ecology_level INTEGER NOT NULL DEFAULT 1,
  industry_level INTEGER NOT NULL DEFAULT 1,
  research_points REAL NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS transfers (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  from_planet_id TEXT NOT NULL,
  to_planet_id TEXT NOT NULL,
  population REAL NOT NULL,
  industry_cost REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'in_transit', -- in_transit|arrived|failed
  departure_time INTEGER NOT NULL,
  arrival_time INTEGER NOT NULL,
  is_invasion INTEGER NOT NULL DEFAULT 0
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_planets_star ON planets(star_id);
CREATE INDEX IF NOT EXISTS idx_colonies_user ON colonies(user_id);
CREATE INDEX IF NOT EXISTS idx_colonies_planet ON colonies(planet_id);
CREATE INDEX IF NOT EXISTS idx_transfers_status ON transfers(status);
CREATE INDEX IF NOT EXISTS idx_transfers_user ON transfers(user_id);
