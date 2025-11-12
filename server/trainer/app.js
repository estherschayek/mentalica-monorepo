const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { connectToDB } = require('../commonServer/db');

require('dotenv').config();

const app = express();

const corsOptions = {
  origin: [
    'http://localhost:5177',
    'http://localhost:5173',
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
const PORT = process.env.PORT || 3001;

app.use(cors(corsOptions));
app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));



const guidanceTableRoutes = require('./routes/guidanceTableRoutes');
const taskRoutes = require('./routes/taskRoutes');
const flowRoutes = require('./routes/flowRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const aiRoutes = require('./routes/aiRoutes');
const authRoutes = require('./routes/authRoutes');
const searchRoute = require('./searchConversations');
const formDataRoutes = require('../commonServer/routes/formDataRoutes');

app.use('/api/trainer/guidance-table', guidanceTableRoutes);
app.use('/api/trainer/tasks', taskRoutes);
app.use('/api/trainer/flows', flowRoutes);
app.use('/api/trainer/upload', uploadRoutes);
app.use('/api/trainer/ai', aiRoutes);
app.use('/api/trainer/auth', authRoutes);
app.use('/api/trainer/conversations', searchRoute);
app.use('/api/trainer/form-data', formDataRoutes);
app.use('/api/trainer/otp', require('./api/sendCode'));
app.use('/api/trainer/otp', require('./api/verifyCode'));
app.use('/uploads', express.static('uploads'));

app.get('/api/trainer/health', (req, res) => {
  const mongoose = require('mongoose');
  res.json({ 
    status: 'OK',
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});


(async () => {
  try {
    await connectToDB();
    app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
  } catch (error) {
    console.warn('⚠️ MongoDB initialization failed:', error.message);
    console.warn('⚠️ Server will continue without database');
  }
  
})();

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err.message);
});

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err.message);
});