const mongoose = require("mongoose");

const FixedTextSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  content: { type: String, required: true } // טקסט חופשי
});

module.exports = mongoose.model("FixedText", FixedTextSchema);
