require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { validateTwilioConfig } = require('../commonVideo/utils/twilioUtils');

const app = express();

// הגדרת middleware
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : '*',
  credentials: true
}));

app.use(express.json());

// לוגים לבקשות נכנסות (רק בפיתוח)
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
  });
}

// בדיקת תקינות הגדרות Twilio בעליית השרת
const twilioConfig = validateTwilioConfig();
if (!twilioConfig.isValid) {
  console.error('❌ Twilio configuration error:');
  console.error('Missing environment variables:', twilioConfig.missingVars);
  process.exit(1);
}

console.log('✅ Twilio configuration validated successfully');

// =============================
// נתבים משותפים (commonVideo)
// =============================
const tokenRoute = require('../commonVideo/routes/token');
app.use('/api/video/token', tokenRoute);

// ✅ הוסף את זה!
const groupRoute = require('../commonVideo/routes/group');
app.use('/api/video/group', groupRoute);

// =============================
// נתבים בסיסיים
// =============================
app.get('/api/video', (req, res) => {
  res.json({
    message: 'Twilio Video Server',
    version: '1.0.0',
    endpoints: {
      common: [
        'GET /api/video/token - Get access token',
        'GET /api/video/token/health - Health check'
      ],
      group: [
        'POST /api/video/group/rooms/create - Create group room',
        'GET /api/video/group/rooms/:roomName - Get room info',
        'GET /api/video/group/rooms/:roomName/participants - Get participants',
        'POST /api/video/group/rooms/:roomName/close - Close room',
        'POST /api/video/group/check-moderator - Check if user is authorized moderator'
      ]
    }
  });
});

// טיפול בנתבים לא קיימים
app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Endpoint not found',
    path: req.originalUrl
  });
});

// טיפול בשגיאות כללי
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// הפעלת השרת
const PORT = process.env.PORT || 3002;
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Video server running on port ${PORT}`);
  console.log(`📍 API available at: http://localhost:${PORT}/api/video`);
  console.log(`📍 Group Video API: http://localhost:${PORT}/api/video/group`);
});

// טיפול בסגירה נקייה של השרת
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

module.exports = app;