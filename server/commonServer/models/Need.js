const {mongoose} = require('../db');

const NeedSchema = new mongoose.Schema({
  nameHeb: { type: String, required: true },
  nameEng: { type: String }
}, { timestamps: true });

module.exports = mongoose.model("Need", NeedSchema);
