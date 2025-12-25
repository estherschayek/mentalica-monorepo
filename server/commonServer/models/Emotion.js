const {mongoose} = require('../db');

const EmotionSchema = new mongoose.Schema({
  nameHeb: { type: String, required: true },
  nameEng: { type: String }
}, { timestamps: true });

module.exports = mongoose.model("Emotion", EmotionSchema);
