const {mongoose} = require("../db");

const TraitSchema = new mongoose.Schema({
  nameHeb: { type: String, required: true },
  nameEng: { type: String }
}, { timestamps: true });

module.exports = mongoose.model("Trait", TraitSchema);
