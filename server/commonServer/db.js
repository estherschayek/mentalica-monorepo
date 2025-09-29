require('dotenv').config();
const mongoose = require('mongoose');

async function connectToDB() {
  try {
    // בדיקה אם יש כתובת MongoDB
    if (!process.env.MONGODB_URI || process.env.MONGODB_URI === 'your-mongodb-connection-string') {
      console.warn('⚠️ MongoDB URI not configured - running without database connection');
      console.warn('⚠️ Data will not be saved. Configure MONGODB_URI in .env for full functionality');
      return;
    }

    console.log('Attempting MongoDB connection...');
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 3000,
      bufferTimeoutMS: 3000,
    });
    console.log('✅ MongoDB connected successfully');

    mongoose.connection.on('connected', () => {
      console.log('Mongoose connected to DB');
    });

    mongoose.connection.on('disconnected', () => {
      console.log('Mongoose disconnected from DB');
    });
    
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
    });
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    console.warn('⚠️ Server will continue without database - data will not be saved');
    // לא יוצאים מהתהליך - השרת ימשיך לרוץ
  }
}

connectToDB();