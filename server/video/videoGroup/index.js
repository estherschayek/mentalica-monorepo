require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./config/database');
const tokenRoute = require('./routes/token');
const moderatorRoute = require('./routes/moderator');

const app = express();

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:5174',
  credentials: true
}));

app.use(express.json());

// Routes
app.use('/api/video/token', tokenRoute);
app.use('/api/moderator', moderatorRoute);

// חיבור ל-DB (לא חובה)
connectDB();

const PORT = process.env.PORT || 3003;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Group Video Server: http://localhost:${PORT}`);
});

module.exports = app;