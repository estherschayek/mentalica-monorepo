// server/chatbot2/index.js
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const { mongoose, connectToDB } = require("../commonServer/db");

// ✅ Routes (חייבים להתקיים כקבצי routes שמייצאים router)
const authRoutes = require("./routes/auth.routes");       // משתמש ב-auth.controller.js
const chatRoutes = require("./routes/chatRoutes");        // משתמש ב-chatController.js
const flowRoutes = require("./routes/flowRoutes");        // משתמש ב-flowController.js (initFlow/nextAction/answerAction)
const attachmentRoutes = require("./routes/attachments"); // משתמש ב-attachmentController.js (upload)

const app = express();
const PORT = process.env.PORT || 3004;

// -------------------- CORS --------------------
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

// -------------------- Body parsing --------------------
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// -------------------- Health --------------------
app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "chatbot2" });
});

// -------------------- Static uploads --------------------
// כדי שה-URL שמוחזר מה-attachmentController (/uploads/...) יעבוד
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// -------------------- API Routes --------------------
app.use("/api/auth", authRoutes);             // POST /api/auth/init וכו'
app.use("/api/chat", chatRoutes);             // /start /message /ai-response
app.use("/api/flow", flowRoutes);             // /init, /:chatId/next, /:chatId/answer
app.use("/api/attachments", attachmentRoutes); // /upload

// -------------------- 404 --------------------
app.use((req, res) => {
  res.status(404).send(`Cannot ${req.method} ${req.originalUrl}`);
});

// -------------------- Error handler --------------------
app.use((err, req, res, next) => {
  console.error("❌ Error:", err?.stack || err);
  res.status(500).json({
    success: false,
    message: "Internal server error",
    error: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

// -------------------- Start --------------------
connectToDB()
  .then(() => {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🌐 http://localhost:${PORT}`);
      console.log(`🔒 CORS: ${corsOrigins.join(", ")}`);
    });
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
