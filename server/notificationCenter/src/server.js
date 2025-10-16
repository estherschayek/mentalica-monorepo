const express = require('express');
require('dotenv').config();// לרפרש משתני סביבה
require('../../commonServer/db'); // Ensure MongoDB connection is established when server starts

const router= require('./routes/notifications');
const app = express();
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
//בדיקה פשוטה מהשרת
