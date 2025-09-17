// 🚀 Server entry point

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');

// Fix dotenv path - specify exact location of .env file
require('dotenv').config();

require('../commonServer/db');

const searchRoute = require('./searchConversations');
const taskRoutes = require('./routes/taskRoutes');
const flowRoutes = require('./routes/flowRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const aiRoutes = require('./routes/aiRoutes');
const guidanceTableRoutes = require('./routes/guidanceTableRoutes');

const app = express();

console.log("🔍 MONGODB_URI loaded in app:", process.env.MONGODB_URI);
console.log("🔍 PORT loaded in app:", process.env.PORT);

// Advanced CORS settings - עם תמיכה בקליינט החדש
const corsOptions = {
  origin: [
    'http://localhost:5177',  // פורט הקליינט החדש
    'http://localhost:3000',  // פורט שרת/קליינט ברירת מחדל
    'http://localhost:3001',  // פורט שרת אלטרנטיבי
    'http://mentalicadev11.com'  // פרודקשן
  ],
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};

app.use(cors(corsOptions));

app.use(cookieParser()); // Add cookie parser
app.use(express.json({ limit: '10mb' })); // Increase JSON size limit for large flows

// Main routing
app.use('/api/trainer/tasks', taskRoutes);
app.use('/api/trainer/flows', flowRoutes);
app.use('/api', guidanceTableRoutes);  // טבלת הכללים החדשה

// Health check route
app.get('/api/trainer/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Test route לטבלת הכללים
app.get('/api/test', (req, res) => {
  res.json({ status: 'OK', message: 'Guidance table API is working' });
});

app.use('/api/trainer/upload', uploadRoutes);
app.use('/api/trainer/ai', aiRoutes);
app.use('/uploads', express.static('uploads')); // Serve image files

const mongoose = require('mongoose');
const authRoutes = require('./routes/authRoutes');

app.use('/api/trainer/auth', authRoutes);
app.use('/api/trainer/conversations', searchRoute);
app.use('/api/trainer/otp', require('./api/sendCode'));
app.use('/api/trainer/otp', require('./api/verifyCode'));

const PORT = process.env.PORT || 3000;
app.listen(PORT,'0.0.0.0', () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📋 Guidance table API available at: http://localhost:${PORT}/api/guidance-table`);
  console.log(`🔗 Client should connect from: http://localhost:5177`);
});