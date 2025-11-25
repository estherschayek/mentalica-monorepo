require('dotenv').config();
const express = require('express');
const cors = require('cors');
const tokenRoute = require('./routes/token');

const app = express();

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

app.use('/api/video/token', tokenRoute);

const PORT = process.env.PORT || 3003;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Group Video Token Server: http://localhost:${PORT}`);
});

module.exports = app;