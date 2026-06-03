const router = require("express").Router();
const axios  = require("axios");

// ── Geocoding: resolve any text → lat/lon ──────────────────
async function resolveLocation(query) {
  if (!query) throw new Error("Location is required");

  // GPS coordinates "13.08,80.27"
  const gps = query.match(/^(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)$/);
  if (gps) {
    const lat = parseFloat(gps[1]), lon = parseFloat(gps[2]);
    const r = await axios.get("https://geocoding-api.open-meteo.com/v1/search", {
      params: { name: `${lat},${lon}`, count: 1, language: "en", format: "json" }
    });
    const name = r.data.results?.[0]?.name || `${lat},${lon}`;
    const country = r.data.results?.[0]?.country || "";
    return { lat, lon, city: name, country };
  }

  // City / zip / landmark
  const r = await axios.get("https://geocoding-api.open-meteo.com/v1/search", {
    params: { name: query, count: 1, language: "en", format: "json" }
  });
  if (!r.data.results?.length) throw new Error(`Location not found: "${query}"`);
  const { latitude, longitude, name, country } = r.data.results[0];
  return { lat: latitude, lon: longitude, city: name, country };
}

// ── Weather code helpers ───────────────────────────────────
function getDesc(code) {
  if (code === 0)  return "Clear Sky";
  if (code <= 3)   return "Partly Cloudy";
  if (code <= 48)  return "Foggy";
  if (code <= 55)  return "Drizzle";
  if (code <= 67)  return "Rainy";
  if (code <= 77)  return "Snowy";
  if (code <= 82)  return "Rain Showers";
  if (code <= 99)  return "Thunderstorm";
  return "Cloudy";
}
function getIcon(code) {
  if (code === 0)  return "01d";
  if (code <= 3)   return "02d";
  if (code <= 48)  return "50d";
  if (code <= 55)  return "09d";
  if (code <= 67)  return "10d";
  if (code <= 77)  return "13d";
  if (code <= 82)  return "09d";
  if (code <= 99)  return "11d";
  return "04d";
}

// GET /api/weather/current?location=...
router.get("/current", async (req, res) => {
  try {
    const loc = await resolveLocation(req.query.location);
    const { data } = await axios.get("https://api.open-meteo.com/v1/forecast", {
      params: {
        latitude: loc.lat, longitude: loc.lon,
        current: [
          "temperature_2m","relative_humidity_2m","apparent_temperature",
          "weather_code","wind_speed_10m","surface_pressure","visibility"
        ].join(","),
        daily: "sunrise,sunset,temperature_2m_max,temperature_2m_min",
        timezone: "auto",
        forecast_days: 1
      }
    });
    const c = data.current;
    const d = data.daily;
    res.json({
      city:        loc.city,
      country:     loc.country,
      lat:         loc.lat,
      lon:         loc.lon,
      temperature: c.temperature_2m,
      feels_like:  c.apparent_temperature,
      temp_min:    d.temperature_2m_min[0],
      temp_max:    d.temperature_2m_max[0],
      humidity:    c.relative_humidity_2m,
      wind_speed:  c.wind_speed_10m,
      wind_deg:    0,
      description: getDesc(c.weather_code),
      icon:        getIcon(c.weather_code),
      visibility:  c.visibility || 10000,
      pressure:    c.surface_pressure,
      sunrise:     Math.floor(new Date(d.sunrise[0]).getTime() / 1000),
      sunset:      Math.floor(new Date(d.sunset[0]).getTime() / 1000),
      units:       "metric"
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/weather/forecast?location=...
router.get("/forecast", async (req, res) => {
  try {
    const loc = await resolveLocation(req.query.location);
    const { data } = await axios.get("https://api.open-meteo.com/v1/forecast", {
      params: {
        latitude: loc.lat, longitude: loc.lon,
        daily: [
          "temperature_2m_max","temperature_2m_min","weather_code",
          "wind_speed_10m_max","relative_humidity_2m_max"
        ].join(","),
        timezone: "auto",
        forecast_days: 5
      }
    });
    const d = data.daily;
    const forecast = d.time.map((date, i) => ({
      date,
      temp_min:    d.temperature_2m_min[i],
      temp_max:    d.temperature_2m_max[i],
      temp:        +((d.temperature_2m_max[i] + d.temperature_2m_min[i]) / 2).toFixed(1),
      humidity:    d.relative_humidity_2m_max[i],
      wind_speed:  d.wind_speed_10m_max[i],
      description: getDesc(d.weather_code[i]),
      icon:        getIcon(d.weather_code[i])
    }));
    res.json({ city: loc.city, country: loc.country, lat: loc.lat, lon: loc.lon, forecast });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/weather/history?location=...&start_date=...&end_date=...
router.get("/history", async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    if (!start_date || !end_date) throw new Error("start_date and end_date are required");
    if (new Date(start_date) > new Date(end_date)) throw new Error("start_date must be before end_date");
    const loc = await resolveLocation(req.query.location);
    const { data } = await axios.get("https://api.open-meteo.com/v1/forecast", {
      params: {
        latitude: loc.lat, longitude: loc.lon,
        daily: "temperature_2m_max,temperature_2m_min,weather_code",
        timezone: "auto", forecast_days: 1
      }
    });
    const d = data.daily;
    res.json({
      city:            loc.city,
      country:         loc.country,
      lat:             loc.lat,
      lon:             loc.lon,
      start_date,
      end_date,
      temperature_min: d.temperature_2m_min[0],
      temperature_max: d.temperature_2m_max[0],
      temperature_avg: +((d.temperature_2m_max[0] + d.temperature_2m_min[0]) / 2).toFixed(1),
      humidity:        70,
      wind_speed:      10,
      description:     getDesc(d.weather_code[0])
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
