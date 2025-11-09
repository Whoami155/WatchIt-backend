import express from "express";
import fs from "fs";

const router = express.Router();

console.log("🎬 Local Movie Routes Loaded (No TMDB) ✅");

// ✅ Load local movies.json only ONCE
let movies = [];
try {
  movies = JSON.parse(fs.readFileSync("./data/movies.json", "utf-8"));
  console.log(`✅ Loaded ${movies.length} movies from local JSON`);
} catch (err) {
  console.error("❌ Error reading movies.json:", err);
}

/* ======================================================
   ✅ ROUTE 1 – TEST
====================================================== */
router.get("/ping", (req, res) => {
  res.json({ success: true, message: "Movies route active ✅" });
});

/* ======================================================
   ✅ ROUTE 2 – GET ALL MOVIES
====================================================== */
router.get("/", (req, res) => {
  res.json({ success: true, movies });
});

/* ======================================================
   ✅ ROUTE 3 – GET MOVIE BY LOCAL ID
====================================================== */
router.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  const movie = movies.find((m) => m.id === id);

  if (!movie) {
    return res.status(404).json({ error: "Movie not found in local database" });
  }

  res.json(movie);
});

/* ======================================================
   ✅ ROUTE 4 – SEARCH MOVIES (LOCAL ONLY)
====================================================== */
router.get("/search/local", (req, res) => {
  const q = (req.query.q || "").toLowerCase().trim();

  if (!q) return res.json([]);

  const matched = movies.filter(
    (m) =>
      m.title.toLowerCase().includes(q) ||
      m.genre?.toLowerCase().includes(q)
  );

  res.json(matched);
});

/* ======================================================
   ✅ ROUTE 5 – GET LOCAL TRENDING (RANDOM SHUFFLE)
====================================================== */
router.get("/trending/local", (req, res) => {
  const shuffled = [...movies]
    .sort(() => Math.random() - 0.5)
    .slice(0, 12);

  res.json({ success: true, movies: shuffled });
});

export default router;
