const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// Middlewares
app.use(express.json());
app.use(cors());

// Global error handler middleware
app.use((err, req, res, next) => {
  console.error('Global Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'שגיאה פנימית בשרת',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// חיבור למסד נתונים
mongoose
  .connect("mongodb://127.0.0.1:27017/MentalicaAdminDB")
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => {
    console.error("❌ DB Connection Error:", err);
    process.exit(1);
  });

// Handle MongoDB connection errors
mongoose.connection.on('error', (err) => {
  console.error('MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('MongoDB disconnected');
});

// ✅ טעינת ה־routes
const therapistRoutes = require("./routes/therapistRoutes");
const organizationRoutes = require("./routes/organizationRoutes");
const actionTypeRoutes = require("./routes/actionTypeRoutes");
const languageRoutes = require("./routes/languageRoutes");
const genderRoutes = require("./routes/genderRoutes");
const cancelReasonRoutes = require("./routes/cancelReasonRoutes");
const orgUserRoutes = require("./routes/orgUserRoutes");
const fixedTextRoutes = require("./routes/fixedTextRoutes");
const statsRoutes = require("./routes/statsRoutes");

// שימוש בנתיבים
app.use("/api/therapists", therapistRoutes);
app.use("/api/organizations", organizationRoutes);
app.use("/api/action-types", actionTypeRoutes);
app.use("/api/languages", languageRoutes);
app.use("/api/genders", genderRoutes);
app.use("/api/cancel-reasons", cancelReasonRoutes);
app.use("/api/org-users", orgUserRoutes);
app.use("/api/fixed-texts", fixedTextRoutes);
app.use("/api/stats", statsRoutes);

// ברירת מחדל
app.get("/", (req, res) => {
  res.json({ message: "Mentalica Admin API is running 🚀", status: "success" });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'נתיב לא נמצא'
  });
});

// הפעלת השרת
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`🌐 Server listening on http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('Shutting down gracefully...');
  await mongoose.connection.close();
  process.exit(0);
});