// טעינת משתני סביבה מקובץ .env
const dotenv = require('dotenv');
dotenv.config();

// IMPORTANT: Disable mongoose buffering BEFORE any models are loaded
// This must be done before requiring routes (which load models)
// Use the same mongoose instance that commonServer models use
const { mongoose } = require("../commonServer/db");
// bufferCommands is already set in commonServer/db.js, but ensure it's set here too
mongoose.set('bufferCommands', false);

// ✅ טעינת ה־routes (models will be loaded here)
const therapistRoutes = require("../commonServer/routes/therapistRoutes");
const organizationRoutes = require("../commonServer/routes/organizationRoutes");
const actionTypeRoutes = require("./routes/actionTypeRoutes");
const languageRoutes = require("../commonServer/routes/languageRoutes");
const genderRoutes = require("../commonServer/routes/genderRoutes");
const ageRoutes = require("../commonServer/routes/ageRoutes");
const cancelReasonRoutes = require("./routes/cancelReasonRoutes");
const orgUserRoutes = require("./routes/orgUserRoutes");
const fixedTextRoutes = require("./routes/fixedTextRoutes");
const statsRoutes = require("./routes/statsRoutes");
const consultingMethodRoutes = require("../commonServer/routes/consultingMethodRoutes");
const emotionRoutes = require("../commonServer/routes/emotionRoutes");
const traitRoutes = require("../commonServer/routes/traitRoutes");
const needRoutes = require("../commonServer/routes/needRoutes");
const topicRoutes = require("../commonServer/routes/topicRoutes");
const specializationRoutes = require("../commonServer/routes/specializationRoutes");
const chatBotInitializeRoutes = require("../commonServer/routes/chatBotInitializeRoutes");

// בדיקת משתני סביבה נדרשים
const requiredEnvVars = ['MONGODB_URI', 'PORT'];
const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  console.error('❌ Missing required environment variables:', missingEnvVars.join(', '));
  console.error('❌ Please check your .env file');
  process.exit(1);
}

const express = require("express");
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

// Middleware to ensure DB connection is ready before processing API requests
app.use((req, res, next) => {
  // Allow health check and test routes without DB connection
  if (req.path === '/health' || req.path.includes('/test')) {
    return next();
  }
  
  // For API routes, check if DB is connected
  if (req.path.startsWith('/api/')) {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database connection not ready. Please try again in a moment.',
        error: 'Database not connected'
      });
    }
  }
  
  next();
});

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
  // בחירת URI לפי סביבה
  const mongoURI = process.env.NODE_ENV === 'production' 
    ? process.env.MONGODB_URI 
    : (process.env.MONGODB_LOCAL_URI || process.env.MONGODB_URI);

  if (!mongoURI) {
    throw new Error("❌ MongoDB URI not configured");
  }

  // Connect with timeout options to prevent buffering issues
  // bufferCommands: false prevents operations from queuing when not connected
  await mongoose.connect(mongoURI, {
    serverSelectionTimeoutMS: 50000, // 30 seconds to select server
    socketTimeoutMS: 45000, // 45 seconds for socket operations
    bufferCommands: false, // Don't buffer commands - fail immediately if not connected
    maxPoolSize: 10, // Maintain up to 10 socket connections
  });
  
  // Wait for connection to be ready - mongoose.connect() might return before connection is fully ready
  // We need to wait for the 'connected' event to ensure it's truly ready
  if (mongoose.connection.readyState !== 1) {
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Connection timeout - MongoDB did not connect within 30 seconds'));
      }, 30000);
      
      mongoose.connection.once('connected', () => {
        clearTimeout(timeout);
        resolve();
      });
      
      mongoose.connection.once('error', (err) => {
        clearTimeout(timeout);
        reject(err);
      });
    });
  }
  
  // Double-check connection is ready
  if (mongoose.connection.readyState !== 1) {
    throw new Error('MongoDB connection not ready after connect');
  }
  
  // Perform a test query to ensure connection is fully functional
  // This ensures the connection is ready for actual queries, not just connected
  try {
    await mongoose.connection.db.admin().ping();
    console.log("✅ MongoDB connection verified with ping");
    
    // Small delay to ensure connection is fully ready for all operations
    await new Promise(resolve => setTimeout(resolve, 200));
  } catch (err) {
    throw new Error(`MongoDB connection not functional: ${err.message}`);
  }
  
  console.log("✅ Connected to MongoDB");
  console.log(`📊 Database: ${mongoose.connection.db?.databaseName || 'MentalicaAdminDB'}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Connection State: ${mongoose.connection.readyState === 1 ? 'Connected' : 'Not Connected'}`);
};

// Handle MongoDB connection events BEFORE connecting
mongoose.connection.on('error', (err) => {
  console.error('MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('MongoDB disconnected');
});

mongoose.connection.on('reconnected', () => {
  console.log('MongoDB reconnected');
});

// Connect to DB first, then start server
// This ensures mongoose is connected when models are loaded
connectDB().then(async () => {
  // Remove old 'code' unique index from organizations collection if it exists
  try {
    const { mongoose } = require("../commonServer/db");
    const collection = mongoose.connection.db.collection('organizations');
    const indexes = await collection.indexes();
    const codeIndex = indexes.find(idx => idx.name === 'code_1');
    
    if (codeIndex) {
      console.log('⚠️ Found old "code" unique index on organizations collection. Removing it...');
      await collection.dropIndex('code_1');
      console.log('✅ Removed "code" unique index from organizations collection');
    }
  } catch (error) {
    // Index might not exist or already removed - that's fine
    if (error.code !== 27) { // 27 = IndexNotFound
      console.warn('⚠️ Could not remove code index (might not exist):', error.message);
    }
  }
  
  // Connection established, now start server and register routes
  startServer();
  console.log("✅ Server ready and database connected");
}).catch((err) => {
  console.error("❌ Failed to connect to database:", err);
  console.error("⚠️ Starting server anyway - database operations will fail");
  // Start server anyway for health checks, but operations will fail
  startServer();
});

// Function to start the server after DB connection
function startServer() {
  // API prefix מהמשתנה של הסביבה
  const apiPrefix = `/api/admin/${process.env.API_VERSION || 'v1'}`;

  // שימוש בנתיבים עם prefix
  app.use(`${apiPrefix}/therapists`, therapistRoutes);
  app.use(`${apiPrefix}/organizations`, organizationRoutes);
  app.use(`${apiPrefix}/action-types`, actionTypeRoutes);
  app.use(`${apiPrefix}/languages`, languageRoutes);
  app.use(`${apiPrefix}/genders`, genderRoutes);
  app.use(`${apiPrefix}/ages`, ageRoutes);
  app.use(`${apiPrefix}/cancel-reasons`, cancelReasonRoutes);
  app.use(`${apiPrefix}/org-users`, orgUserRoutes);
  app.use(`${apiPrefix}/fixed-texts`, fixedTextRoutes);
  app.use(`${apiPrefix}/stats`, statsRoutes);
  app.use(`${apiPrefix}/consultingMethods`, consultingMethodRoutes);
  app.use(`${apiPrefix}/emotions`, emotionRoutes);
  app.use(`${apiPrefix}/traits`, traitRoutes);
  app.use(`${apiPrefix}/needs`, needRoutes);
  app.use(`${apiPrefix}/topics`, topicRoutes);
  app.use(`${apiPrefix}/specializations`, specializationRoutes);
  app.use(`${apiPrefix}/chatBotInitializes`, chatBotInitializeRoutes);

  // Health check endpoint (works before DB connection)
  app.get("/health", (req, res) => {
    res.json({ 
      message: "Mentalica Admin API is running 🚀", 
      status: "success",
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      version: process.env.API_VERSION || 'v1',
      dbConnected: mongoose.connection.readyState === 1
    });
  });
  
  // Test endpoint to verify routes are working
  app.get(`${apiPrefix}/test`, (req, res) => {
    res.json({ 
      success: true, 
      message: "API routes are working!",
      apiPrefix: apiPrefix,
      timestamp: new Date().toISOString()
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
        `${apiPrefix}/ages`,
        `${apiPrefix}/cancel-reasons`,
        `${apiPrefix}/org-users`,
        `${apiPrefix}/fixed-texts`,
        `${apiPrefix}/stats`,
        `${apiPrefix}/consultingMethods`,
        `${apiPrefix}/emotions`,
        `${apiPrefix}/traits`,
        `${apiPrefix}/needs`,
        `${apiPrefix}/topics`,
        `${apiPrefix}/specializations`,
        `${apiPrefix}/chatBotInitializes`
      ]
    });
  });

  // Error handler middleware (must be after all routes)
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

  // הפעלת השרת עם PORT מה-.env
  const PORT = process.env.PORT || 3003;
  if (!PORT) {
    console.error("❌ PORT not configured in environment variables");
    process.exit(1);
  }
  
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🌐 Access: http://localhost:${PORT}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🔒 CORS enabled for: ${corsOptions.origin.join(', ')}`);
    console.log(`📡 API endpoints available at: http://localhost:${PORT}/api/admin/v1`);
    console.log(`✅ Routes registered: ${apiPrefix}/*`);
  });
}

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