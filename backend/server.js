require("dotenv").config();
const express = require("express");
const cors    = require("cors");

const weatherRoutes = require("./routes/weather");
const recordsRoutes = require("./routes/records");
const exportRoutes  = require("./routes/export");
const youtubeRoutes = require("./routes/youtube");

const app  = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

app.use("/api/weather",  weatherRoutes);
app.use("/api/records",  recordsRoutes);
app.use("/api/export",   exportRoutes);
app.use("/api/youtube",  youtubeRoutes);

app.get("/api/health", (_, res) => res.json({ status: "ok" }));

app.use((_, res) => res.status(404).json({ error: "Route not found" }));
app.use((err, _, res, __) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => console.log(`🚀 Backend running → http://localhost:${PORT}`));
}

module.exports = app;
