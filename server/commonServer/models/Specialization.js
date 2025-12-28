const {mongoose} = require("../db");

const SpecializationSchema = new mongoose.Schema({
  majorSpecialization: { type: String, required: true, trim: true, unique: true },
  subSpecializations: [{ type: String, trim: true }]
}, { timestamps: true });

module.exports = mongoose.model("Specialization", SpecializationSchema);