require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { mongoose, connectToDB } = require("../commonServer/db");

const app = express();
const PORT = process.env.PORT || 3004;

// Middleware
app.use(cors());
app.use(express.json());

// CORS configuration
const corsOptions = {
  origin: process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim())
    : ["http://localhost:3003", "http://localhost:5173"],
  credentials: process.env.CORS_CREDENTIALS === "true",
  optionsSuccessStatus: 200,
};

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "chatbot" });
});


// Error handling
app.use((err, req, res, next) => {
  console.error("❌ Error:", err.stack);
  res.status(500).json({
    success: false,
    message: "Internal server error",
    error: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

connectToDB().then(() => {
  
// Routes
const chatRoutes = require("./routes/chatRoutes");
app.use("/api/chat", chatRoutes);
        // Start the server ONLY after DB connection
      app.listen(PORT, "0.0.0.0", () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🌐 Access: http://localhost:${PORT}`);
      console.log(`📊 Environment: ${process.env.NODE_ENV || "development"}`);
      console.log(`🔒 CORS enabled for: ${corsOptions.origin.join(", ")}`);
    });
}).catch((err) => {
  console.error("❌ Failed to connect to MongoDB:", err);
    process.exit(1);
});
// Database connection and server start
// const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_URI;

// async function startServer() {
//   try {
//     if (!MONGODB_URI) {
//       console.warn("⚠️ MONGODB_URI not found in .env file");
//     } else {
//       await mongoose.connect(MONGODB_URI);
//       console.log("✅ MongoDB Connected - Chatbot Service");
     
//       // Start the server ONLY after DB connection
//       app.listen(PORT, "0.0.0.0", () => {
//       console.log(`🚀 Server running on port ${PORT}`);
//       console.log(`🌐 Access: http://localhost:${PORT}`);
//       console.log(`📊 Environment: ${process.env.NODE_ENV || "development"}`);
//       console.log(`🔒 CORS enabled for: ${corsOptions.origin.join(", ")}`);
//     });
//   }
 
//   } catch (err) {
//     console.error("❌ Failed to connect to MongoDB:", err);
//     process.exit(1);
//   }
// }

// startServer();

// // MongoDB connection events
// mongoose.connection.on("error", (err) => {
//   console.error("MongoDB connection error:", err);
// });

// mongoose.connection.on("disconnected", () => {
//   console.log("MongoDB disconnected");
// });

// mongoose.connection.on("reconnected", () => {
//   console.log("MongoDB reconnected");
// });

// Graceful shutdown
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
