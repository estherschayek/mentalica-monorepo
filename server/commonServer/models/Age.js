const {mongoose} = require("../db");

const AgeSchema = new mongoose.Schema({
  range: { type: String, required: true, trim: true, unique: true }
}, { timestamps: true });

module.exports = mongoose.model("Age", AgeSchema);

