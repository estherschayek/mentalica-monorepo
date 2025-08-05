// User model with validation, password hashing, and roles (therapist/patient)
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// Password validation function
const validatePassword = function (password) {
  // At least one uppercase letter
  const hasUpperCase = /[A-Z]/.test(password);
  // At least two numbers
  const numberCount = (password.match(/\d/g) || []).length;
  const hasTwoNumbers = numberCount >= 2;
  return hasUpperCase && hasTwoNumbers;
};

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: [true, "Password is required"],
    validate: {
      validator: validatePassword,
      message: "Password must have at least one uppercase letter and two numbers",
    },
  },
  profileImage: {
    type: String,
  },
  role: {
    type: String,
    enum: ["therapist", "patient"],
    default: "patient",
  },
  fullName: {
    type: String,
    required: function () {
      return this.role === "therapist";
    },
  },
  licenseNumber: {
    type: String,
    // required: function () { return this.role === "therapist"; },
  },
  specialization: {
    type: String,
    required: function () {
      return this.role === "therapist";
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  // Validate password before hashing
  if (!validatePassword(this.password)) {
    next(new Error("Password must have at least one uppercase letter and two numbers"));
    return;
  }
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Store the original password temporarily for validation
userSchema.virtual("_password").set(function (value) {
  this._password = value;
});

// Static method to check if user exists by email
userSchema.statics.exists = async function (email) {
  const user = await this.findOne({ email: email.toLowerCase() });
  return !!user;
};

// Instance method to validate password
userSchema.methods.validatePassword = async function (password) {
  return bcrypt.compare(password, this.password);
};

module.exports = mongoose.model("User", userSchema);
