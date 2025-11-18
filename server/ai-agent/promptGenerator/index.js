require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const promptsRoutes = require('./routes/prompts');

const app = express();
const PORT = process.env.PORT || 3005;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',') || '*',
  credentials: process.env.CORS_CREDENTIALS === 'true'
}));
app.use(express.json());

// Routes
app.use('/api/prompts', promptsRoutes);



// Health check
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'PromptGenerator' }));

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Start server
app.listen(PORT, () => console.log(`🚀 PromptGenerator running on port ${PORT}`));
