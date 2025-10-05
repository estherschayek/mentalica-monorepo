const express = require('express');
const router = express.Router();
const {getNotificationStatus, postFeedback, webhookUpdateStatus} = require('../controllers/notificationController');
// מגדיר את ראוט ה-GET לסטטוס של הודעה לפי ID
router.get('/:id/status', getNotificationStatus);
// מגדיר את ראוט ה-POST למשוב
router.post('/feedback', postFeedback);
// ראוט שה-Worker יכול לקרוא לו (דרך Webhook) כדי לעדכן סטטוס של הודעה
router.post('/webhook', webhookUpdateStatus);
module.exports=router;