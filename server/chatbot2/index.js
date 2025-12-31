require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { mongoose, connectToDB } = require("../commonServer/db");

const app = express();
const PORT = process.env.PORT || 3004;

const originsRaw = process.env.CORS_ORIGIN || process.env.ALLOWED_ORIGINS;
const corsOrigins = originsRaw
  ? originsRaw.split(",").map((o) => o.trim()).filter(Boolean)
  : ["http://localhost:3003", "http://localhost:5173", "http://localhost:5174"];

app.use(
  cors({
    origin: corsOrigins,
    credentials: process.env.CORS_CREDENTIALS === "true",
    optionsSuccessStatus: 200,
  })
);

app.use(express.json());

app.get("/health", (req, res) => res.json({ status: "ok", service: "chatbot" }));

// Routes
const chatRoutes = require("./routes/chatRoutes");
app.use("/api/chat", chatRoutes);

const authRoutes = require("./routes/auth.routes");
app.use("/api/auth", authRoutes);

// Error handler
app.use((err, req, res, next) => {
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
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🌐 Access: http://localhost:${PORT}`);
      console.log(`📊 Environment: ${process.env.NODE_ENV || "development"}`);
      console.log(`🔒 CORS enabled for: ${corsOrigins.join(", ")}`);
    });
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
