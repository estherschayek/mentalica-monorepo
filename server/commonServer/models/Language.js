const {mongoose} = require("../db");

const LanguageSchema = new mongoose.Schema({
  nameHeb: { type: String, required: true },
  nameEng: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model("Language", LanguageSchema);
