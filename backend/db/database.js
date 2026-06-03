const Database = require("better-sqlite3");
const path = require("path");

const db = new Database(path.join(__dirname, "weather.db"));
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS weather_records (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    location        TEXT    NOT NULL,
    latitude        REAL,
    longitude       REAL,
    start_date      TEXT    NOT NULL,
    end_date        TEXT    NOT NULL,
    temperature_min REAL,
    temperature_max REAL,
    temperature_avg REAL,
    humidity        REAL,
    wind_speed      REAL,
    description     TEXT,
    notes           TEXT,
    raw_data        TEXT,
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

console.log("✅ SQLite database ready");
module.exports = db;
