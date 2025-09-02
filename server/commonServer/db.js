// MongoDB connection file
// commonServer/db.js
require('dotenv').config();

const mongoose = require('mongoose');

async function connectToDB() {
  try {
    console.log('MONGODB_URI from env:', process.env.MONGODB_URI); // בדיקה
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,  // חכה 5 שניות לפני שזורק שגיאה
    });
    console.log('MongoDB connected');

   // Handle connection events
    mongoose.connection.on('connected', () => {
      console.log('Mongoose connected to DB');
    });

    mongoose.connection.on('disconnected', () => {
      console.log('Mongoose disconnected from DB');
    });
    
  // Advanced error handling for connection
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
    });
  } catch (err) {
    console.error('Initial MongoDB connection error:', err);
    process.exit(1); // exit if cannot connect
  }
}

connectToDB();
