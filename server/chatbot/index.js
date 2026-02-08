// server/chatbot/index.js
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const { mongoose, connectToDB } = require("../commonServer/db");
const User = require("../commonServer/models/User");

// ✅ Routes (חייבים להתקיים כקבצי routes שמייצאים router)
const authRoutes = require("./routes/authRoutes");       // משתמש ב-auth.controller.js
const chatRoutes = require("./routes/chatRoutes");        // משתמש ב-chatController.js
const flowRoutes = require("./routes/flowRoutes");        // משתמש ב-flowController.js (initFlow/nextAction/answerAction)
const attachmentRoutes = require("./routes/attachments"); // משתמש ב-attachmentController.js (upload)
const vectorRoutes = require("./routes/vectorRoutes");

const app = express();
const PORT = process.env.PORT || 3005;

// -------------------- CORS --------------------
const originsRaw = process.env.CORS_ORIGIN || process.env.ALLOWED_ORIGINS;
let corsOrigins = originsRaw
  ? originsRaw.split(",").map((o) => o.trim().replace(/^["']|["']$/g, '')).filter(Boolean) // Remove quotes
  : ["http://localhost:3005", "http://localhost:5173", "http://localhost:5174"];

// Ensure localhost:5173 is always included in development
if (process.env.NODE_ENV !== 'production' && !corsOrigins.includes('http://localhost:5173')) {
  corsOrigins.push('http://localhost:5173');
}

// Use a function for origin to handle matching and debugging
const originFunction = (origin, callback) => {
  // Allow requests with no origin (like mobile apps or curl requests)
  if (!origin) {
    return callback(null, true);
  }

  const isLocalhost =
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);

  // Debug logging (only in development)
  if (process.env.NODE_ENV !== 'production') {
    console.log(`🔍 CORS check - Request origin: "${origin}"`);
    console.log(`   Allowed origins: [${corsOrigins.map(o => `"${o}"`).join(", ")}]`);
  }

  // Check if origin is in the allowed list
  if (corsOrigins.includes(origin)) {
    if (process.env.NODE_ENV !== 'production') {
      console.log(`✅ CORS allowed: ${origin}`);
    }
    return callback(null, true);
  }

  // Allow any localhost origin during development
  if (process.env.NODE_ENV !== 'production' && isLocalhost) {
    if (process.env.NODE_ENV !== 'production') {
      console.log(`✅ CORS allowed (localhost dev): ${origin}`);
    }
    return callback(null, true);
  }

  // Log rejected origins for debugging
  console.log(`🚫 CORS blocked origin: ${origin}`);
  console.log(`   Allowed origins: ${corsOrigins.join(", ")}`);
  return callback(null, false); // Return false instead of error
};

// Apply CORS middleware
app.use(
  cors({
    origin: originFunction,
    credentials: true, // Allow credentials (cookies, authorization headers)
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
    exposedHeaders: ['Content-Type', 'Authorization'],
    optionsSuccessStatus: 200, // Some legacy browsers (IE11, various SmartTVs) choke on 204
    preflightContinue: false, // Don't pass preflight to next handler
  })
);

// -------------------- Body parsing --------------------
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// -------------------- Health --------------------
app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "chatbot" });
});

// -------------------- Static uploads --------------------
// כדי שה-URL שמוחזר מה-attachmentController (/uploads/...) יעבוד
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// -------------------- API Routes --------------------
app.use("/api/chatbot/auth", authRoutes);             // POST /api/auth/init וכו'
app.use("/api/chatbot/chat", chatRoutes);             // /start /message /ai-response
app.use("/api/chatbot/flow", flowRoutes);             // /init, /:chatId/next, /:chatId/answer
app.use("/api/chatbot/attachments", attachmentRoutes); // /upload
app.use("/api/chatbot/vector", vectorRoutes);         // vectorization endpoints

// Form data routes (organizations, topics, chatbot initialize)
const formDataRoutes = require("../commonServer/routes/formDataRoutes");
app.use("/api/chatbot/form-data", formDataRoutes);

const organizationRoutes = require("../commonServer/routes/organizationRoutes");
app.use("/api/chatbot/organizations", organizationRoutes);

const chatBotInitializeRoutes = require("../commonServer/routes/chatBotInitializeRoutes");
app.use("/api/chatbot/form-data/chatbot-initialize", chatBotInitializeRoutes);

// -------------------- 404 --------------------
app.use((req, res) => {
  res.status(404).send(`Cannot ${req.method} ${req.originalUrl}`);
});

// -------------------- Error handler --------------------
app.use((err, req, res, next) => {
  // If it's a CORS error, let the CORS middleware handle it
  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({
      success: false,
      message: 'CORS policy: Origin not allowed',
      error: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
  
  console.error("❌ Error:", err?.stack || err);
  res.status(500).json({
    success: false,
    message: "Internal server error",
    error: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

// -------------------- Start --------------------
async function ensureUserEmailIndex() {
  try {
    // Clean up existing null/empty emails so sparse unique index can work
    await User.updateMany(
      { $or: [{ email: null }, { email: "" }] },
      { $unset: { email: "" } }
    );

    const indexes = await User.collection.indexes();
    const emailIndex = indexes.find((idx) => idx.name === "email_1");

    // If index is missing or not sparse/partial, recreate it correctly
    const needsRecreate =
      !emailIndex ||
      (!emailIndex.sparse && !emailIndex.partialFilterExpression);

    if (needsRecreate) {
      if (emailIndex) {
        await User.collection.dropIndex("email_1");
      }
      await User.collection.createIndex(
        { email: 1 },
        {
          unique: true,
          sparse: true,
          partialFilterExpression: { email: { $type: "string" } },
        }
      );
      console.log("✅ Recreated sparse unique index on users.email");
    }
  } catch (err) {
    console.error("❌ Failed to ensure users.email index:", err.message);
  }
}

connectToDB()
  .then(() => {
    ensureUserEmailIndex();
    const server = app.listen(PORT, "0.0.0.0", () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🌐 http://localhost:${PORT}`);
      console.log(`🔒 CORS: ${corsOrigins.join(", ")}`);
    });

    // Initialize WebSocket server
    const WebSocketServer = require("./websocket/server");
    const wsServer = new WebSocketServer(server);
    
    // Make WebSocket server available globally (for use in controllers)
    app.locals.wsServer = wsServer;
    
    // Log WebSocket stats periodically (development only)
    if (process.env.NODE_ENV !== 'production') {
      setInterval(() => {
        const stats = wsServer.getStats();
        if (stats.totalClients > 0) {
          console.log(`📊 WebSocket Stats:`, stats);
        }
      }, 60000); // Every minute
    }
  })
  .catch((err) => {
    console.error("❌ Failed to connect to MongoDB:", err);
    process.exit(1);
  });

// -------------------- Graceful shutdown --------------------
async function shutdown(signal) {
  try {
    console.log(`🛑 ${signal} received, shutting down gracefully...`);
    await mongoose.connection.close();
    console.log("✅ Database connection closed");
    process.exit(0);
  } catch (e) {
    console.error("❌ Error during shutdown:", e);
    process.exit(1);
  }
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
