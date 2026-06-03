const router = require("express").Router();
const db     = require("../db/database");
const axios  = require("axios");

async function resolveLocation(query) {
  if (!query) throw new Error("Location is required");
  const gps = query.match(/^(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)$/);
  if (gps) return { lat: parseFloat(gps[1]), lon: parseFloat(gps[2]), city: query, country: "" };
  const r = await axios.get("https://geocoding-api.open-meteo.com/v1/search", {
    params: { name: query, count: 1, language: "en", format: "json" }
  });
  if (!r.data.results?.length) throw new Error(`Location not found: "${query}"`);
  const { latitude, longitude, name, country } = r.data.results[0];
  return { lat: latitude, lon: longitude, city: name, country };
}

function getDesc(code) {
  if (code === 0) return "Clear Sky";
  if (code <= 3)  return "Partly Cloudy";
  if (code <= 48) return "Foggy";
  if (code <= 67) return "Rainy";
  if (code <= 77) return "Snowy";
  if (code <= 82) return "Rain Showers";
  if (code <= 99) return "Thunderstorm";
  return "Cloudy";
}

// CREATE
router.post("/", async (req, res) => {
  try {
    const { location, start_date, end_date, notes } = req.body;
    if (!location)   return res.status(400).json({ error: "location is required" });
    if (!start_date) return res.status(400).json({ error: "start_date is required" });
    if (!end_date)   return res.status(400).json({ error: "end_date is required" });
    const sd = new Date(start_date), ed = new Date(end_date);
    if (isNaN(sd)) return res.status(400).json({ error: "Invalid start_date" });
    if (isNaN(ed)) return res.status(400).json({ error: "Invalid end_date" });
    if (sd > ed)   return res.status(400).json({ error: "start_date must be before end_date" });

    const loc = await resolveLocation(location);
    const { data } = await axios.get("https://api.open-meteo.com/v1/forecast", {
      params: {
        latitude: loc.lat, longitude: loc.lon,
        current: "temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,apparent_temperature",
        daily: "temperature_2m_max,temperature_2m_min",
        timezone: "auto", forecast_days: 1
      }
    });
    const c = data.current, d = data.daily;
    const stmt = db.prepare(`
      INSERT INTO weather_records
        (location, latitude, longitude, start_date, end_date,
         temperature_min, temperature_max, temperature_avg,
         humidity, wind_speed, description, notes, raw_data)
      VALUES
        (@location,@latitude,@longitude,@start_date,@end_date,
         @temperature_min,@temperature_max,@temperature_avg,
         @humidity,@wind_speed,@description,@notes,@raw_data)
    `);
    const result = stmt.run({
      location: loc.city, latitude: loc.lat, longitude: loc.lon,
      start_date, end_date,
      temperature_min: d.temperature_2m_min[0],
      temperature_max: d.temperature_2m_max[0],
      temperature_avg: +((d.temperature_2m_max[0]+d.temperature_2m_min[0])/2).toFixed(1),
      humidity: c.relative_humidity_2m,
      wind_speed: c.wind_speed_10m,
      description: getDesc(c.weather_code),
      notes: notes || null,
      raw_data: JSON.stringify(data)
    });
    const created = db.prepare("SELECT * FROM weather_records WHERE id=?").get(result.lastInsertRowid);
    res.status(201).json({ message: "Record created", record: created });
  } catch (err) { res.status(400).json({ error: err.message }); }
});

// READ ALL
router.get("/", (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page)-1) * parseInt(limit);
    let records, total;
    if (search) {
      records = db.prepare("SELECT * FROM weather_records WHERE location LIKE ? ORDER BY created_at DESC LIMIT ? OFFSET ?").all(`%${search}%`, parseInt(limit), offset);
      total   = db.prepare("SELECT COUNT(*) as count FROM weather_records WHERE location LIKE ?").get(`%${search}%`).count;
    } else {
      records = db.prepare("SELECT * FROM weather_records ORDER BY created_at DESC LIMIT ? OFFSET ?").all(parseInt(limit), offset);
      total   = db.prepare("SELECT COUNT(*) as count FROM weather_records").get().count;
    }
    res.json({ total, page: parseInt(page), limit: parseInt(limit), records });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// READ ONE
router.get("/:id", (req, res) => {
  try {
    const r = db.prepare("SELECT * FROM weather_records WHERE id=?").get(req.params.id);
    if (!r) return res.status(404).json({ error: "Record not found" });
    res.json(r);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// UPDATE
router.put("/:id", async (req, res) => {
  try {
    const existing = db.prepare("SELECT * FROM weather_records WHERE id=?").get(req.params.id);
    if (!existing) return res.status(404).json({ error: "Record not found" });
    const { start_date, end_date, notes, location } = req.body;
    if (start_date && end_date) {
      if (new Date(start_date) > new Date(end_date)) return res.status(400).json({ error: "start_date must be before end_date" });
    }
    let lat = existing.latitude, lon = existing.longitude, city = existing.location;
    if (location && location !== existing.location) {
      const loc = await resolveLocation(location);
      lat = loc.lat; lon = loc.lon; city = loc.city;
    }
    db.prepare(`UPDATE weather_records SET location=@location,latitude=@latitude,longitude=@longitude,start_date=@start_date,end_date=@end_date,notes=@notes,updated_at=CURRENT_TIMESTAMP WHERE id=@id`)
      .run({ id: existing.id, location: city, latitude: lat, longitude: lon,
             start_date: start_date||existing.start_date, end_date: end_date||existing.end_date,
             notes: notes!==undefined ? notes : existing.notes });
    const updated = db.prepare("SELECT * FROM weather_records WHERE id=?").get(existing.id);
    res.json({ message: "Record updated", record: updated });
  } catch (err) { res.status(400).json({ error: err.message }); }
});

// DELETE
router.delete("/:id", (req, res) => {
  try {
    const r = db.prepare("SELECT * FROM weather_records WHERE id=?").get(req.params.id);
    if (!r) return res.status(404).json({ error: "Record not found" });
    db.prepare("DELETE FROM weather_records WHERE id=?").run(req.params.id);
    res.json({ message: "Record deleted", id: parseInt(req.params.id) });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
