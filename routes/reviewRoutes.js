import express from "express";
import Review from "../models/Review.js";
import User from "../models/User.js";
import jwt from "jsonwebtoken";

const router = express.Router();

/* ====================== AUTH MIDDLEWARE ====================== */
function auth(req, res, next) {
  const tokenHeader = req.headers.authorization;
  if (!tokenHeader) {
    return res.status(401).json({ error: "No token provided" });
  }

  const token = tokenHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
}

/* ====================== CREATE REVIEW ====================== */
router.post("/", auth, async (req, res) => {
  try {
    const { movieId, rating, text } = req.body;

    if (!movieId || !rating || !text) {
      return res.status(400).json({ error: "Missing fields" });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    const review = new Review({
      movieId,
      userId: user._id,
      userName: user.name,
      rating,
      text,
    });

    await review.save();
    res.json({ success: true, review });

  } catch (err) {
    console.error("REVIEW CREATE ERROR:", err);
    res.status(500).json({ error: "Server error while posting review" });
  }
});

/* ====================== GET USER’S OWN REVIEWS ====================== */
router.get("/user/me", auth, async (req, res) => {
  try {
    const reviews = await Review.find({ userId: req.user.id })
      .sort({ createdAt: -1 });

    res.json(reviews);

  } catch (err) {
    console.error("USER REVIEWS ERROR:", err);
    res.status(500).json({ error: "Failed to fetch user reviews" });
  }
});

/* ====================== UPDATE REVIEW ====================== */
router.put("/:id", auth, async (req, res) => {
  try {
    const { rating, text } = req.body;

    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ error: "Review not found" });

    if (review.userId.toString() !== req.user.id) {
      return res.status(403).json({ error: "Not allowed" });
    }

    review.rating = rating;
    review.text = text;
    await review.save();

    res.json({ success: true, review });

  } catch (err) {
    console.error("REVIEW UPDATE ERROR:", err);
    res.status(500).json({ error: "Error updating review" });
  }
});

/* ====================== DELETE REVIEW ====================== */
router.delete("/:id", auth, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) return res.status(404).json({ error: "Review not found" });

    if (review.userId.toString() !== req.user.id) {
      return res.status(403).json({ error: "Not allowed" });
    }

    await review.deleteOne();

    res.json({ success: true });

  } catch (err) {
    console.error("REVIEW DELETE ERROR:", err);
    res.status(500).json({ error: "Error deleting review" });
  }
});

/* ====================== GET REVIEWS FOR A MOVIE ====================== */
router.get("/movie/:movieId", async (req, res) => {
  try {
    const movieId = req.params.movieId;

    const reviews = await Review.find({ movieId }).sort({ createdAt: -1 });
    res.json(reviews);

  } catch (err) {
    console.error("MOVIE REVIEWS ERROR:", err);
    res.status(500).json({ error: "Server error while fetching reviews" });
  }
});

export default router;

