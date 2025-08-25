// src/index.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import userRoutes from "./routes/userRoute.js";
import chatRoutes from "./routes/chatRoute.js";
import User from './models/userModel.js';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Trust proxy for IP detection
app.set('trust proxy', true);

// Routes
app.get("/", (req, res) => {
  res.json({
    message: "🎯 Mentalica API is running!",
    timestamp: new Date().toISOString(),
    clientIP: req.ip
  });
});

app.get("/api/debug/users", async (req, res) => {
    try {
      const users = await User.find({});
      res.json({
        count: users.length,
        users: users
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  
app.use("/api/users", userRoutes);
app.use("/api/chats", chatRoutes);

// Error handling
app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(500).json({
    success: false,
    message: 'שגיאה בשרת'
  });
});

// Start server
async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`);
      console.log(`🌐 Visit: http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();