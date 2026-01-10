// טעינת משתני סביבה מקובץ .env
const dotenv = require('dotenv');
dotenv.config();
// ✅ טעינת ה־routes
const therapistRoutes = require("../commonServer/routes/therapistRoutes");
const organizationRoutes = require("../commonServer/routes/organizationRoutes");
const actionTypeRoutes = require("./routes/actionTypeRoutes");
const languageRoutes = require("../commonServer/routes/languageRoutes");
const genderRoutes = require("./routes/genderRoutes");
const cancelReasonRoutes = require("./routes/cancelReasonRoutes");
const orgUserRoutes = require("./routes/orgUserRoutes");
const fixedTextRoutes = require("./routes/fixedTextRoutes");
const statsRoutes = require("./routes/statsRoutes");
const consultingMethodRoutes = require("../commonServer/routes/consultingMethodRoutes");
const emotionRoutes = require("../commonServer/routes/emotionRoutes");
const traitRoutes = require("../commonServer/routes/traitRoutes");
const needRoutes = require("../commonServer/routes/needRoutes");

// בדיקת משתני סביבה נדרשים
const requiredEnvVars = ['MONGODB_URI', 'PORT'];
const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  console.error('❌ Missing required environment variables:', missingEnvVars.join(', '));
  console.error('❌ Please check your .env file');
  process.exit(1);
}

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// Middlewares
app.use(express.json({ limit: process.env.MAX_REQUEST_SIZE || '10mb' }));

// CORS configuration עם .env
const corsOptions = {
  origin: process.env.CORS_ORIGIN ? 
    process.env.CORS_ORIGIN.split(',').map(origin => origin.trim()) : 
    ['http://localhost:3003', 'http://localhost:5173'],
  credentials: process.env.CORS_CREDENTIALS === 'true',
  optionsSuccessStatus: 200
};

if (process.env.ENABLE_CORS_DEBUG === 'true') {
  console.log('🌍 CORS origins:', corsOptions.origin);
}

app.use(cors(corsOptions));

// Global error handler middleware
app.use((err, req, res, next) => {
  if (process.env.ENABLE_LOGS === 'true') {
    console.error('Global Error:', err);
  }
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'שגיאה פנימית בשרת',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// חיבור למסד נתונים עם .env
const connectDB = async () => {
  try {
    // בחירת URI לפי סביבה
    const mongoURI = process.env.NODE_ENV === 'production' 
      ? process.env.MONGODB_URI 
      : (process.env.MONGODB_LOCAL_URI || process.env.MONGODB_URI);

    await mongoose.connect(mongoURI);
    
    console.log("✅ Connected to MongoDB");
    console.log(`📊 Database: ${process.env.MONGODB_DB_NAME || 'MentalicaAdminDB'}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    
  } catch (err) {
    console.error("❌ DB Connection Error:", err);
    process.exit(1);
  }
};

// התחברות לבסיס נתונים
connectDB();

// Handle MongoDB connection events
mongoose.connection.on('error', (err) => {
  console.error('MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('MongoDB disconnected');
});

mongoose.connection.on('reconnected', () => {
  console.log('MongoDB reconnected');
});



// API prefix מהמשתנה של הסביבה
const apiPrefix = `/api/admin/${process.env.API_VERSION || 'v1'}`;

// שימוש בנתיבים עם prefix
app.use(`${apiPrefix}/therapists`, therapistRoutes);
app.use(`${apiPrefix}/organizations`, organizationRoutes);
app.use(`${apiPrefix}/action-types`, actionTypeRoutes);
app.use(`${apiPrefix}/languages`, languageRoutes);
app.use(`${apiPrefix}/genders`, genderRoutes);
app.use(`${apiPrefix}/cancel-reasons`, cancelReasonRoutes);
app.use(`${apiPrefix}/org-users`, orgUserRoutes);
app.use(`${apiPrefix}/fixed-texts`, fixedTextRoutes);
app.use(`${apiPrefix}/stats`, statsRoutes);
app.use(`${apiPrefix}/consultingMethods`, consultingMethodRoutes);
app.use(`${apiPrefix}/emotions`, emotionRoutes);
app.use(`${apiPrefix}/traits`, traitRoutes);
app.use(`${apiPrefix}/needs`, needRoutes);

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ 
    message: "Mentalica Admin API is running 🚀", 
    status: "success",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    version: process.env.API_VERSION || 'v1'
  });
});

// ברירת מחדל
app.get("/", (req, res) => {
  res.json({ 
    message: "Mentalica Admin API is running 🚀", 
    status: "success",
    documentation: `${req.protocol}://${req.get('host')}/api/docs`,
    version: process.env.API_VERSION || 'v1'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'נתיב לא נמצא',
    availableEndpoints: [
      `${apiPrefix}/therapists`,
      `${apiPrefix}/organizations`,
      `${apiPrefix}/action-types`,
      `${apiPrefix}/languages`,
      `${apiPrefix}/genders`,
      `${apiPrefix}/cancel-reasons`,
      `${apiPrefix}/org-users`,
      `${apiPrefix}/fixed-texts`,
      `${apiPrefix}/stats`,
      `${apiPrefix}/consultingMethods`,
      `${apiPrefix}/emotions`,
      `${apiPrefix}/traits`,
      `${apiPrefix}/needs`
    ]
  });
});

// הפעלת השרת עם PORT מה-.env
const PORT = process.env.PORT;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 Access: http://localhost:${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔒 CORS enabled for: ${corsOptions.origin.join(', ')}`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('🛑 Shutting down gracefully...');
  await mongoose.connection.close();
  console.log('✅ Database connection closed');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('🛑 SIGTERM received, shutting down gracefully...');
  await mongoose.connection.close();
  console.log('✅ Database connection closed');
  process.exit(0);
});