const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const tokenRouter = require('./routes/token');
const moderatorRouter = require('./routes/moderator');

app.use('/api/videoGroup/token', tokenRouter);
app.use('/api/videoGroup/moderator', moderatorRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'videoGroup' });
});

const PORT = process.env.PORT || 3004;

app.listen(PORT, () => {
  console.log(`✅ Video Group Server running on port ${PORT}`);
  console.log(`📍 Moderator auth: http://localhost:${PORT}/api/videoGroup/moderator/verify`);
});