const {mongoose} = require("../db");

const ConsultingMethodSchema = new mongoose.Schema({
  nameHeb: { type: String, required: true },
  nameEng: { type: String }
}, { timestamps: true });

module.exports = mongoose.model("ConsultingMethod", ConsultingMethodSchema);