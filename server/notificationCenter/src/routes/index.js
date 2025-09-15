const express = require('express');
const {emailQueue} = require('../queues/emailQueue');
const router = express.Router();

// מסלול GET לבדיקה בסיסית
router.get('/hello', (req, res) => {
    res.json({message: 'Hello from Notification Center!'});
});

// מסלול POST לשליחת מייל
router.post('/send-email', async (req, res) => {
    const {to, subject, body} = req.body;//שולף את המייל מהבקשה
await emailQueue.add('sendEmail', {to, subject, body});//מוסיף משימה לתור
res.json({status:'queued',to});//מחזיר תשובה שהמשימה בתור 
});
module.exports = router;