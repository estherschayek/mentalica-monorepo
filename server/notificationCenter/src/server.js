// ...existing code...
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const app = express();

const router = require('./routes/notifications');
const sendRoutes = require('./routes/index');
const { getAllFeedbacksService, getAllNotificationsService } = require('./services/notificationService');

require('../../commonServer/db'); // Ensure MongoDB connection is established when server starts

// ALLOWED_ORIGINS can be a comma separated list in .env
const allowed = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173').split(',').map(s => s.trim()).filter(Boolean);
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowed.includes(origin)) return callback(null, true);
    return callback(new Error('CORS origin denied: ' + origin));
  },
  credentials: true,
  optionsSuccessStatus: 200
}));

app.use(express.json());

// simple health route
app.get('/notification/api/hello', (req, res) => {
  res.json({ message: 'Hello from Notification Center!' });
});

// mount routers (ensure routers are registered before starting the server)
app.use('/notification/api', router);
app.use('/send', sendRoutes);

// optional fallbacks (keep if some frontend expects these)
app.get('/notification/api/feedbacks', async (req, res) => {
  try {
    const feedbacks = await getAllFeedbacksService();
    return res.json({ ok: true, data: feedbacks });
  } catch (err) {
    console.error('GET /notification/api/feedbacks error:', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.get('/notification/api/all', async (req, res) => {
  try {
    const notifications = await getAllNotificationsService();
    return res.json({ ok: true, data: notifications });
  } catch (err) {
    console.error('GET /notification/api/all error:', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

// JSON 404 default
app.use((req, res) => res.status(404).json({ error: 'Not Found' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Notification Center running on port ${PORT}`);
});
// ...existing code...