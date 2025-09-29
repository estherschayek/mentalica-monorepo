const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');

require('dotenv').config();
require('../commonServer/db');

const searchRoute = require('./searchConversations');
const taskRoutes = require('./routes/taskRoutes');
const flowRoutes = require('./routes/flowRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const aiRoutes = require('./routes/aiRoutes');
const guidanceTableRoutes = require('./routes/guidanceTableRoutes');

const app = express();

console.log("🔍 MONGODB_URI loaded:", !!process.env.MONGODB_URI);
console.log("🔍 PORT loaded:", !!process.env.PORT);

// Production CORS settings
const corsOptions = {
  origin: [
    'http://localhost:5177',
    'http://localhost:5176', 
    'http://localhost:5175',
    'http://localhost:5174',
    'http://localhost:3000',
    'http://localhost:3001',
    'http://mentalicadev11.com'
  ],
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};

app.use(cors(corsOptions));
app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));

// Main routing
app.use('/api/trainer/tasks', taskRoutes);
app.use('/api/trainer/flows', flowRoutes);
app.use('/api/trainer/guidance-table', guidanceTableRoutes);

// Health check route
app.get('/api/trainer/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

app.use('/api/trainer/upload', uploadRoutes);
app.use('/api/trainer/ai', aiRoutes);
app.use('/uploads', express.static('uploads'));

const mongoose = require('mongoose');
const authRoutes = require('./routes/authRoutes');

app.use('/api/trainer/auth', authRoutes);
app.use('/api/trainer/conversations', searchRoute);
app.use('/api/trainer/otp', require('./api/sendCode'));
app.use('/api/trainer/otp', require('./api/verifyCode'));

const PORT = process.env.PORT || 3001;
app.listen(PORT,'0.0.0.0', () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📋 Guidance table API available at: http://localhost:${PORT}/api/trainer/guidance-table`);
  console.log(`🔗 Client should connect from: http://localhost:5177`);
});