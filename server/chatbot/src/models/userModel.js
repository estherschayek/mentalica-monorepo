// src/models/userModel.js - עדכון עם שדות חדשים
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  
  // פרטים אישיים - יתמלאו אחרי אימות
  name: String,
  gender: String,
  birthYear: Number,
  preferredLanguage: { 
    type: String, 
    enum: ['hebrew', 'english', 'arabic', 'russian'],
    default: 'hebrew' 
  },
  
  // סוג מצוקה עיקרי (נשמר מהשיחה הראשונה)
  distressType: {
    type: String,
    enum: ['anxiety', 'depression', 'grief', 'stress', 'trauma', 'relationships', 'general'],
    default: 'general'
  },
  
  // פרטים טכניים
  ip: String,
  
  // אימות
  verificationCode: String,
  codeExpiry: Date,
  isVerified: { type: Boolean, default: false },
  isProfileComplete: { type: Boolean, default: false },
  
  // מעקב משוב
  feedbackEmailsSent: { type: Number, default: 0 },
  lastFeedbackEmailSent: Date,
  
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('User', userSchema);