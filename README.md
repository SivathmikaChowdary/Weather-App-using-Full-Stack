# ⛅ WeatherScope — PM Accelerator Full Stack Assessment

**Built by:** Sivathmika Chowdary  
**Role:** Full Stack Engineer (Assessment #1 + #2 completed)

---

## 🚀 What This App Does

| Feature | Details |
|---------|---------|
| 🌍 Weather Search | City, zip code, GPS coordinates, or landmark |
| 📍 My Location | Auto-detect via browser geolocation |
| 📅 5-Day Forecast | Temperature, humidity, wind speed |
| 🗺 Google Maps | Embedded map for every searched location |
| ▶️ YouTube Videos | Travel videos for searched location |
| 📋 CRUD Database | Save, view, edit, delete weather records |
| 📤 Data Export | JSON, CSV, XML, Markdown, PDF |
| ✅ Validation | Date range & location validation |
| ⚠️ Error Handling | Graceful error messages throughout |

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Axios |
| Backend | Node.js, Express |
| Database | SQLite (better-sqlite3) |
| Weather API | Open-Meteo (free, no key needed) |
| Maps | Google Maps Embed |
| YouTube | YouTube Data API v3 (optional) |
| Export | json2csv, xml2js, pdfkit |

---

## ⚡ How to Run

### Requirements
- Node.js v20+ 
- npm

### Step 1 — Setup environment
```bash
cd backend
cp .env.example .env
# Optionally add YouTube API key in .env for video features
```

### Step 2 — Run Backend
```bash
cd backend
npm install
npm start
# → http://localhost:5001
```

### Step 3 — Run Frontend (new terminal)
```bash
cd frontend
npm install
npm start
# → http://localhost:3000
```

---

## 📡 API Endpoints

### Weather
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/weather/current?location=London` | Current weather |
| GET | `/api/weather/forecast?location=London` | 5-day forecast |
| GET | `/api/weather/history?location=London&start_date=2024-01-01&end_date=2024-01-07` | Historical |

### Records (CRUD)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/records` | Create record |
| GET | `/api/records` | Read all records |
| GET | `/api/records/:id` | Read one record |
| PUT | `/api/records/:id` | Update record |
| DELETE | `/api/records/:id` | Delete record |

### Export
| Method | Endpoint |
|--------|----------|
| GET | `/api/export/json` |
| GET | `/api/export/csv` |
| GET | `/api/export/xml` |
| GET | `/api/export/markdown` |
| GET | `/api/export/pdf` |

---

## 🏢 About PM Accelerator

**Product Manager Accelerator** is the world's #1 AI-powered Product Management career platform. We help PMs at all levels break into top companies, grow their skills, and land their dream roles through expert coaching, real-world projects, and an elite PM community.

🔗 [LinkedIn](https://www.linkedin.com/school/product-manager-accelerator/)
