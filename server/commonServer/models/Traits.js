const mongoose = require("mongoose");

const TraitSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  nameHeb: { type: String, required: true },
  nameEng: { type: String }
}, { timestamps: true });

module.exports = mongoose.model("Trait", TraitSchema);
