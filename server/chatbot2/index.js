require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { mongoose, connectToDB } = require("../commonServer/db");

const app = express();
const PORT = process.env.PORT || 3004;

const originsRaw = process.env.CORS_ORIGIN || process.env.ALLOWED_ORIGINS;
let corsOrigins = originsRaw
  ? originsRaw.split(",").map((o) => o.trim().replace(/^["']|["']$/g, '')).filter(Boolean) // Remove quotes
  : ["http://localhost:3003", "http://localhost:5173", "http://localhost:5174"];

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

// CORS middleware already handles OPTIONS (preflight) requests automatically
// No need for explicit OPTIONS handler

app.use(express.json());

app.get("/health", (req, res) => res.json({ status: "ok", service: "chatbot" }));

// Routes
const chatRoutes = require("./routes/chatRoutes");
app.use("/api/chat", chatRoutes);

const authRoutes = require("./routes/authRoutes");
app.use("/api/auth", authRoutes);

// Form data routes (organizations, topics, chatbot initialize)
const formDataRoutes = require("../commonServer/routes/formDataRoutes");
app.use("/api/form-data", formDataRoutes);

const organizationRoutes = require("../commonServer/routes/organizationRoutes");
app.use("/api/organizations", organizationRoutes);

const chatBotInitializeRoutes = require("../commonServer/routes/chatBotInitializeRoutes");
app.use("/api/form-data/chatbot-initialize", chatBotInitializeRoutes);

const flowRoutes = require("./routes/flowRoutes");
app.use("/api/flow", flowRoutes);

// Error handler - but don't catch CORS errors
app.use((err, req, res, next) => {
  // If it's a CORS error, let the CORS middleware handle it
  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({
      success: false,
      message: 'CORS policy: Origin not allowed',
      error: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
  
  console.error("❌ Error:", err.stack || err);
  res.status(500).json({
    success: false,
    message: "Internal server error",
    error: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

// Start
connectToDB()
  .then(() => {
    const server = app.listen(PORT, "0.0.0.0", () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🌐 Access: http://localhost:${PORT}`);
      console.log(`📊 Environment: ${process.env.NODE_ENV || "development"}`);
      console.log(`🔒 CORS enabled for: ${corsOrigins.join(", ")}`);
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

process.on("SIGINT", async () => {
  console.log("🛑 Shutting down gracefully...");
  await mongoose.connection.close();
  console.log("✅ Database connection closed");
  process.exit(0);
});
process.on("SIGTERM", async () => {
  console.log("🛑 SIGTERM received, shutting down gracefully...");
  await mongoose.connection.close();
  console.log("✅ Database connection closed");
  process.exit(0);
});
