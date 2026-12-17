const path = require('node:path');
const Database = require('better-sqlite3');

const schema = `
  CREATE TABLE IF NOT EXISTS observations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    road_name TEXT NOT NULL,
    location TEXT NOT NULL,
    traffic_level TEXT NOT NULL CHECK (traffic_level IN ('light', 'moderate', 'heavy')),
    observed_at TEXT NOT NULL,
    notes TEXT,
    latitude REAL,
    longitude REAL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    CHECK ((latitude IS NULL AND longitude IS NULL) OR
           (latitude IS NOT NULL AND longitude IS NOT NULL AND
            latitude BETWEEN -90 AND 90 AND longitude BETWEEN -180 AND 180))
  );

  CREATE TABLE IF NOT EXISTS incidents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    road_name TEXT NOT NULL,
    location TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    description TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open'
      CHECK (status IN ('open', 'investigating', 'resolved')),
    occurred_at TEXT NOT NULL,
    latitude REAL,
    longitude REAL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    CHECK ((latitude IS NULL AND longitude IS NULL) OR
           (latitude IS NOT NULL AND longitude IS NOT NULL AND
            latitude BETWEEN -90 AND 90 AND longitude BETWEEN -180 AND 180))
  );

  CREATE INDEX IF NOT EXISTS observations_observed_at_idx
    ON observations (observed_at DESC);
  CREATE INDEX IF NOT EXISTS incidents_status_occurred_at_idx
    ON incidents (status, occurred_at DESC);
`;

function createDatabase(filename = process.env.DATABASE_PATH || path.join(__dirname, '..', 'data', 'agri.sqlite')) {
  if (filename !== ':memory:') {
    require('node:fs').mkdirSync(path.dirname(path.resolve(filename)), { recursive: true });
  }

  const db = new Database(filename);
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 5000');
  db.exec(schema);
  return db;
}

module.exports = { createDatabase };
