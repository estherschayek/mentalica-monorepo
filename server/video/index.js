require('dotenv').config();
const express = require('express');
const cors = require('cors');
const tokenRoute = require('./routes/token');
const { validateTwilioConfig } = require('./utils/twilioUtils');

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

// חיבור נתבים
app.use('/api/video/token', tokenRoute);

// // נתב בסיסי לבדיקת תקינות השרת
// app.get('/video/health', (req, res) => {
//   res.json({ 
//     status: 'healthy',
//     timestamp: new Date().toISOString(),
//     environment: process.env.NODE_ENV || 'development'
//   });
// });

// נתב ברירת מחדל
app.get('/api/video', (req, res) => {
  res.json({
    message: 'Twilio Video Token Server',
    version: '1.0.0',
    endpoints: ['/video/token', '/video/health']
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
const server = app.listen(PORT,'0.0.0.0', () => {
  console.log(`🚀 Token server running on port ${PORT}`);
  console.log(`📍 Health check available at: http://localhost:${PORT}/health`);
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