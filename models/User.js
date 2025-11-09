import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },

  avatar: { type: String, default: "assets/profile/default-avatar.png" },

  watchlist: {
    type: [Number],   // your movie IDs are numbers
    default: []
  }
});

export default mongoose.model("User", userSchema);

