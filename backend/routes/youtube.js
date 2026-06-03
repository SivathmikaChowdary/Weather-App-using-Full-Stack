const router = require("express").Router();
const axios  = require("axios");

router.get("/", async (req, res) => {
  try {
    const { location } = req.query;
    if (!location) return res.status(400).json({ error: "location is required" });
    const key = process.env.YOUTUBE_API_KEY;
    if (!key || key === "your_youtube_api_key_here") {
      return res.json({ location, videos: [] });
    }
    const { data } = await axios.get("https://www.googleapis.com/youtube/v3/search", {
      params: { key, q: `${location} travel guide tourism`, part: "snippet", type: "video", maxResults: 4, order: "relevance" }
    });
    const videos = data.items.map(item => ({
      id:          item.id.videoId,
      title:       item.snippet.title,
      channel:     item.snippet.channelTitle,
      thumbnail:   item.snippet.thumbnails.medium.url,
      url:         `https://www.youtube.com/watch?v=${item.id.videoId}`
    }));
    res.json({ location, videos });
  } catch (err) { res.status(400).json({ error: err.message }); }
});

module.exports = router;
