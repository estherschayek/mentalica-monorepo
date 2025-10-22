const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const SessionSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, lowercase: true, trim: true },
  userId: { type:String, required: true }, // לא צריך ולידציה כאן
  start_time: { type: Date, required: true, unique: true, trim: true },
  end_time: { type: Date, required: true },
  status: { type: String, enum: ["active", "ended", "abandoned"], default: "active" },
  transcript: { type: String, default: null },
});

module.exports = mongoose.model("Session", SessionSchema);
