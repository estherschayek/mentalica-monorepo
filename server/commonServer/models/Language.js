const mongoose = require("mongoose");

const LanguageSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  nameHeb: { type: String, required: true },
  nameEng: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model("Language", LanguageSchema);
