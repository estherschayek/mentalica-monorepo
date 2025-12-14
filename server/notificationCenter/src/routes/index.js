const express = require('express');
const {emailQueue} = require('../queues/emailQueue');
const router = express.Router();
//משימה 4
const { smsQueue } = require('../queues/smsQueue');
const { pushQueue } = require('../queues/pushQueue');
const logger = require('../logger/logger'); // ✅ הוספת הלוגר

// מסלול GET לבדיקה בסיסית
router.get('/hello', (req, res) => {
    logger.info('GET /hello called');
    res.json({message: 'Hello from Notification Center!'});
});

// מסלול POST לשליחת מייל
router.post('/send-email', async (req, res) => {
    const {to, subject, body} = req.body;//שולף את המייל מהבקשה
    try{
    const job = await emailQueue.add('sendEmail', {to, subject, body});//מוסיף משימה לתור
    logger.info('Email queued', { jobId: job.id, to });
res.json({status:'queued',to});//מחזיר תשובה שהמשימה בתור 
    }catch (error){
        logger.error('Failed to queue email', { error: error.message,to });
        res.status(500).json({status:'error', message: error.message});
    }
});
//משימה 4
// שליחת SMS
router.post('/send-sms', async (req, res) => {
  const { to, body } = req.body;
  try {
    const job = await smsQueue.add('send-sms', { to, body }, { attempts: 3, backoff: { type: 'exponential', delay: 5000 } });
     logger.info('SMS queued', { jobId: job.id, to });
  res.json({ status: 'SMS queued' });
  } catch (error) {
      logger.error('Failed to queue SMS', { error: error.message, to });
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// שליחת Push
router.post('/send-push', async (req, res) => {
  const { deviceId, title, body } = req.body;
  try {
    const job = await pushQueue.add('send-push', { deviceId, title, body }, { attempts: 3, backoff: { type: 'exponential', delay: 5000 } });
      logger.info('Push notification queued', { jobId: job.id, deviceId });
  res.json({ status: 'Push queued' });
  } catch (error) {
      logger.error('Failed to queue Push notification', { error: error.message, deviceId });
    res.status(500).json({ status: 'error', message: error.message });
  }
});


module.exports = router;