const express = require('express');
const {emailQueue} = require('../queues/emailQueue');
const router = express.Router();
//משימה 4
const { smsQueue } = require('../queues/smsQueue');
const { pushQueue } = require('../queues/pushQueue');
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
//משימה 4
// שליחת SMS
router.post('/send-sms', async (req, res) => {
  const { to, body } = req.body;
  await smsQueue.add('send-sms', { to, body }, { attempts: 3, backoff: { type: 'exponential', delay: 5000 } });
  res.json({ status: 'SMS queued' });
});

// שליחת Push
router.post('/send-push', async (req, res) => {
  const { deviceId, title, body } = req.body;
  await pushQueue.add('send-push', { deviceId, title, body }, { attempts: 3, backoff: { type: 'exponential', delay: 5000 } });
  res.json({ status: 'Push queued' });
});


module.exports = router;