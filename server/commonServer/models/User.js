// commonServer/models/User.js
const { mongoose } = require("../db");
const bcrypt = require("bcryptjs");

function generateUUID(length = 12) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let out = "";
  for (let i = 0; i < length; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

const userSchema = new mongoose.Schema({
  uuid: { type: String, unique: true, sparse: true, index: true, trim: true },
  email: { 
    type: String, 
    required: false, 
    unique: true, 
    sparse: true,
    // Use setter to only apply transforms when email has a value
    set: function(v) {
      // Return undefined (not null) if email is empty/null/undefined
      // This is critical for sparse unique index to work correctly
      if (!v || v === null || v === undefined || v === '') {
        return undefined;
      }
      // Only apply lowercase and trim if there's a valid value
      return String(v).toLowerCase().trim();
    },
    default: undefined // Explicitly set default to undefined
  },

    password: { type: String, required: false },

  phone: { type: String, required: false, unique: true, sparse: true, trim: true },

  fullName: { type: String, required: true },

  role: { type: String, enum: ["therapist", "patient"], default: "patient" },

  // ✅ שדות נוספים לצ'אט (הוספות בלבד)
  nickname: { type: String, default: "" },                 // ✅ הוספה
  preferredLanguage: { type: String, default: "he" },      // ✅ הוספה (שפה נבחרת אחת)
  userDeclaration:{ type: Boolean, default: false},
  // קיים אצלך - משאירים כדי לא לשבור
  gender: { type: String, enum: ["זכר", "נקבה", "אחר"], default: null },
  birthYear: { type: Number, default: null },
  languages: { type: [String], default: [] }, // ✅ עדיף default [] במקום null

  ipAddress: { type: String, default: null },

  // שדות אופציונליים נוספים (כמו אצלך)
  organisation: { type: String, default: null },
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", default: null },
  education: { type: String, default: null },
  yearsOfExperience: { type: Number, default: null },
  consultingMethod: { type: String, default: null },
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

userSchema.pre("save", async function (next) {
  if (!this.uuid) this.uuid = generateUUID(12);

  // Ensure email is undefined (not null) if not provided - this allows sparse unique index
  // to work correctly, enabling multiple users with undefined email
  // Use unset() to completely remove the field from the document if it's null or empty
  if (this.email === null || this.email === '' || this.email === undefined) {
    // Mongoose v8 Document doesn't always expose unset(); use set/delete to remove the field.
    this.set('email', undefined);
    delete this.email;
    if (this._doc) {
      delete this._doc.email;
    }
  }

  if (!this.isModified("password") || !this.password) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.validatePassword = async function (password) {
  return bcrypt.compare(password, this.password);
};

userSchema.statics.existsByEmail = async function (email) {
  const user = await this.findOne({ email: email.toLowerCase() });
  return !!user;
};

userSchema.statics.existsByUUID = async function (uuid) {
  const user = await this.findOne({ uuid });
  return !!user;
};

module.exports = mongoose.model("User", userSchema);
