const mongoose = require("mongoose");

const ConsultingMethodSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  nameHeb: { type: String, required: true },
  nameEng: { type: String }
});

module.exports = mongoose.model("ConsultingMethod", ConsultingMethodSchema);