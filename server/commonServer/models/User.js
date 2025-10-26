const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: false }, // Optional for chatbot patients
  phone: { type: String, required: false, unique: true, sparse: true, trim: true }, // Optional, sparse index for unique when present
  fullName: { type: String, required: true },
  role: { type: String, enum: ["therapist", "patient"], default: "patient" },

  // Chatbot-specific fields
  gender: { type: String, enum: ["זכר", "נקבה", "אחר", null], default: null },
  birthYear: { type: Number, default: null },
  ipAddress: { type: String, default: null },
  
  // שדות אופציונליים
  organisation: { type: String, default: null },
  education: { type: String, default: null },
  yearsOfExperience: { type: Number, default: null },
  consultingMethod: { type: String, default: null },
  languages: { type: [String], default: null },
  fullSessionPrice: { type: Number, default: null },
  shortSessionPrice: { type: Number, default: null },
  videoConsulting: { type: Boolean, default: false },
  manageCallRouter: { type: Boolean, default: false },
  profileImage: { type: String, default: null },
  licenseNumber: { type: String, default: null },
  majorSpecialization: { type: String, default: null },
  secondSpecialization: { type: String, default: null },
  createdAt: { type: Date, default: Date.now },
});

// Hash password before saving (only if password is provided)
userSchema.pre("save", async function (next) {
  if (!this.isModified("password") || !this.password) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Instance method to validate password
userSchema.methods.validatePassword = async function (password) {
  return bcrypt.compare(password, this.password);
};

// Static method to check if user exists by email
userSchema.statics.exists = async function (email) {
  const user = await this.findOne({ email: email.toLowerCase() });
  return !!user;
};

module.exports = mongoose.model("User", userSchema);
