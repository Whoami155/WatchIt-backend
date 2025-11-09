import express from "express";
import User from "../models/User.js";
import jwt from "jsonwebtoken";

const router = express.Router();

/* ========================== AUTH MIDDLEWARE ========================== */
function auth(req, res, next) {
  const tokenHeader = req.headers.authorization;
  if (!tokenHeader)
    return res.status(401).json({ error: "No token provided" });

  const token = tokenHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
}

/* ========================== ADD TO WATCHLIST ========================== */
router.post("/watchlist", auth, async (req, res) => {
  const { movieId } = req.body;

  if (!movieId)
    return res.status(400).json({ error: "Movie ID required" });

  try {
    const user = await User.findById(req.user.id);
    if (!user)
      return res.status(404).json({ error: "User not found" });

    const numericId = Number(movieId);

    // Avoid duplicates
    if (!user.watchlist.includes(numericId)) {
      user.watchlist.push(numericId);
      await user.save();
    }

    res.json({ success: true, watchlist: user.watchlist });

  } catch (err) {
    console.error("WATCHLIST ADD ERROR:", err);
    res.status(500).json({ error: "Server error while updating watchlist" });
  }
});

/* ========================== GET USER PROFILE ========================== */
router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user)
      return res.status(404).json({ error: "User not found" });

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar || null,
        watchlist: user.watchlist || []
      }
    });

  } catch (err) {
    console.error("PROFILE FETCH ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/* ========================== REMOVE FROM WATCHLIST ========================== */
router.delete("/watchlist", auth, async (req, res) => {
  const { movieId } = req.body;

  if (!movieId)
    return res.status(400).json({ error: "Movie ID missing" });

  try {
    const user = await User.findById(req.user.id);
    if (!user)
      return res.status(404).json({ error: "User not found" });

    const numericId = Number(movieId);

    // Filter numeric only
    user.watchlist = user.watchlist.filter((id) => id !== numericId);

    await user.save();

    res.json({
      success: true,
      watchlist: user.watchlist
    });

  } catch (err) {
    console.error("WATCHLIST DELETE ERROR:", err);
    res.status(500).json({ error: "Server error while deleting movie" });
  }
});

/* ========================== UPDATE AVATAR ========================== */
router.put("/avatar", auth, async (req, res) => {
  try {
    const { avatar } = req.body; // Expect base64 image string

    if (!avatar)
      return res.status(400).json({ error: "No image provided" });

    const user = await User.findById(req.user.id);
    if (!user)
      return res.status(404).json({ error: "User not found" });

    user.avatar = avatar;
    await user.save();

    res.json({ success: true, avatar });

  } catch (err) {
    console.error("AVATAR UPDATE ERROR:", err);
    res.status(500).json({ error: "Server error while updating avatar" });
  }
});

export default router;

