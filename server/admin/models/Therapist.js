const mongoose = require("mongoose");

const TherapistSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  mainSpecialty: { type: String, required: true }, // פסיכולוגיה / טיפול אלטרנטיבי...
  subSpecialty: { type: String } // פוסט טראומה / NLP...
});

module.exports = mongoose.model("Therapist", TherapistSchema);
