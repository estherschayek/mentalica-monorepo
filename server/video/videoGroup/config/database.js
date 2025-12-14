const mongoose = require('mongoose');

async function connectDB() {
  try {
    if (!process.env.MONGO_URI) {
      console.log('⚠️ אין MONGO_URI - עובד עם fallback (admin/admin123)');
      return false;
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB מחובר');
    return true;

  } catch (error) {
    console.error('❌ שגיאת MongoDB:', error.message);
    console.log('🔄 עובד עם fallback (admin/admin123)');
    return false;
  }
}

module.exports = { connectDB };