require('dotenv').config();
const mongoose = require('mongoose');

// Disable mongoose buffering globally to prevent timeout issues
// This must be set before any models are loaded
mongoose.set('bufferCommands', false);

const connectToDB= async() => {
  try {

    console.log('MONGODB_URI from env:', !!process.env.MONGODB_URI);//LEAVE log for DEV
    // בדיקה אם יש כתובת MongoDB
    if (!process.env.MONGODB_URI || process.env.MONGODB_URI === 'your-mongodb-connection-string') {
      console.warn('⚠️ MongoDB URI not configured - running without database connection');
      console.warn('⚠️ Data will not be saved. Configure MONGODB_URI in .env for full functionality');
      return;
    }

    console.log('Attempting MongoDB connection...');
    // Increase timeouts for dev environments (in-memory Mongo or slow startup)
    // Keep conservative defaults for production elsewhere.
    await mongoose.connect(process.env.MONGODB_URI, {
      // useNewUrlParser: true,
      // useUnifiedTopology: true,
      serverSelectionTimeoutMS: 30000, // give Mongo more time to become available
      bufferCommands: false, // Don't buffer commands - fail immediately if not connected
      maxPoolSize: 10, // Maintain up to 10 socket connections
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

module.exports = {mongoose , connectToDB};