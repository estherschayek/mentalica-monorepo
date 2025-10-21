const express = require('express');
const cors = require('cors'); // enable CORS for the React client
const app = express();
const router= require('./routes/notifications');
const sendRoutes = require('./routes/index');
// allow requests from the React dev server
app.use(cors({ origin: process.env.ALLOWED_ORIGINS || 'http://localhost:5173' }));

require('dotenv').config();// לרפרש משתני סביבה
require('../../commonServer/db'); // Ensure MongoDB connection is established when server starts

app.use(express.json());
// Route לבדיקה פשוטה שהשרת עובד

app.get('/notification/api/hello', (req, res) => {
  res.json({ message: 'Hello from Notification Center!' });
});

      
app.use('/notification/api',router);
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Notification Center running on port ${PORT}`);
});

//משימה 4
app.use('/send', sendRoutes);
app.listen(3000, () => console.log('Server running on port 3000'));
//בדיקה פשוטה מהשרת
