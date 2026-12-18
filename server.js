const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
const RAPIDAPI_HOST = "tiktok-video-no-watermark2.p.rapidapi.com";

app.use(cors());
app.get("/", (req, res) => res.json({ status: "ok", endpoint: "/api/resolve" }));
app.get("/api/resolve", async (req, res) => {
  const url = req.query.url;
  if (!url) {
    return res.status(400).json({ error: "Link TikTok wajib diisi" });
  }

  try {
    const endpoint = `https://${RAPIDAPI_HOST}/?url=${encodeURIComponent(url)}&hd=1`;
    const response = await fetch(endpoint, {
      headers: {
        "X-RapidAPI-Key": RAPIDAPI_KEY,
        "X-RapidAPI-Host": RAPIDAPI_HOST
      }
    });

    const data = await response.json();
    const d = data.data || {};
    const videoUrl = d.hdplay || d.play || d.wmplay || "";

    if (!response.ok || data.code !== 0 || !videoUrl) {
      return res.status(502).json({
        error: data.msg || "Gagal ambil link video dari API",
        detail: data
      });
    }

    return res.json({
      videoUrl,
      title: d.title || "tiktok",
      cover: d.cover || ""
    });
  } catch (err) {
    return res.status(500).json({ error: "Error server: " + err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server jalan di http://localhost:${PORT}`);
});
