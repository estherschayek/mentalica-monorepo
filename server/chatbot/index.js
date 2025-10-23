require('dotenv').config();
require('module-alias/register');
const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());
const cors = require('cors');
app.use(cors());

// התחברות למונגו
const mongoUri = process.env.MONGODB_URI;
if (mongoUri) {
  mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log('✅ Connected to MongoDB'))
    .catch(err => console.error('❌ MongoDB connection error:', err));
} else {
  console.warn('⚠️  MONGODB_URI not defined in .env – server will run without DB');
}

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/UserRoutes');
app.use('/auth', authRoutes);
app.use('/user', userRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});