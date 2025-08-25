import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  gender: { type: String, required: true },
  birthYear: { type: Number, required: true },
  ip: { type: String, required: true }, // ה-IP הרשמי
  suspiciousLogin: { type: Boolean, default: false },
  verificationCode: String,
  codeExpiry: Date,
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('User', userSchema);
