require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const chatRoutes = require("./routes/chatRoutes");

const app = express();
const PORT = process.env.PORT || 3004;

// Middleware
app.use(cors());
app.use(express.json());

// // Database connection
// const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_URI;
// if (MONGODB_URI) {
//   mongoose
//     .connect(MONGODB_URI, {
//       useNewUrlParser: true,
//       useUnifiedTopology: true,
//     })
//     .then(() => console.log("✅ MongoDB Connected - Chatbot Service"))
//     .catch((err) => console.error("❌ MongoDB Connection Error:", err));
// } else {
//   console.warn("⚠️ MONGODB_URI not found in environment variables");
// }

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "chatbot" });
});

// Routes
app.use("/api/chat", chatRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.log('❌Error handling middleware triggered');
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    message: "Internal server error",
    error: process.env.NODE_ENV === "development" ? err.message : undefined
  });
});

// Database connection and server start
const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_URI;

async function startServer() {
  try {
    if (!MONGODB_URI) {
      console.warn("⚠️ MONGODB_URI not found in environment variables");
      console.warn("⚠️ Server will start without database connection");
    } else {
      // Connect to MongoDB (removed deprecated options)
      await mongoose.connect(MONGODB_URI);
      console.log("✅ MongoDB Connected - Chatbot Service");
    }

    // Start Express server after DB connection
    app.listen(PORT, () => {
      console.log(`🤖 Chatbot server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ Failed to start server:", err);
    process.exit(1);
  }
}

// Start the server
startServer();
// // Routes
// app.use("/api/chat", chatRoutes);

// // Error handling middleware
// app.use((err, req, res, next) => {
//   console.error(err.stack);
//   res.status(500).json({ 
//     success: false, 
//     message: "Internal server error",
//     error: process.env.NODE_ENV === "development" ? err.message : undefined
//   });
// });

// // Start server
// app.listen(PORT, () => {
//   console.log(`🤖 Chatbot server running on http://localhost:${PORT}`);
// });

module.exports = app;
