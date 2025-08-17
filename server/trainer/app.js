// 🚀 Server entry point

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
require('dotenv').config();
require('../commonServer/db');

const searchRoute = require('./searchConversations');
const taskRoutes = require('./routes/taskRoutes');
const flowRoutes = require('./routes/flowRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const aiRoutes = require('./routes/aiRoutes');

const app = express();

console.log("🔍 MONGODB_URI loaded in app:", process.env.MONGODB_URI);
// Advanced CORS settings
const corsOptions = {
  origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : ['http://mentalicadev11.com'],
  credentials: true,
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));

app.use(cookieParser()); // Add cookie parser
app.use(express.json({ limit: '10mb' })); // Increase JSON size limit for large flows

// Main routing
app.use('/api/trainer/tasks', taskRoutes);
app.use('/api/trainer/flows', flowRoutes);

// Health check route
app.get('/api/trainer/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

app.use('/api/trainer/upload', uploadRoutes);
app.use('/api/trainer/ai', aiRoutes);
app.use('/uploads', express.static('uploads')); // Serve image files
const mongoose = require('mongoose');
const authRoutes = require('./routes/authRoutes');

// mongoose.connect(process.env.MONGODB_URI)
//   .then(() => console.log('MongoDB connected'))
//   .catch(err => console.error(err));

app.use('/api/trainer/auth', authRoutes);
app.use('/api/trainer/conversations', searchRoute);
app.use('/api/trainer/otp', require('./api/trainer/sendCode'));
app.use('/api/trainer/otp', require('./api/trainer/verifyCode'));

const PORT = process.env.PORT || 3000;
app.listen(PORT,'0.0.0.0', () => {
  console.log(`🚀 im running on http://localhost:${PORT}`);
});
