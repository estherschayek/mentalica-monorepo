const { getStatusById, saveFeedback, updateNotificationStatus,getAllNotificationsService ,getAllFeedbacksService} = require('../services/notificationService');
const mongoose = require('mongoose');
// פונקציה שמחזירה סטטוס של הודעה
// נקראת כשמגיע GET לכתובת /notifications/:id/status
async function getNotificationStatus(req, res) {
    try {
// קורא את ה-id מה-URL
        const id = req.params.id;
// שואל את ה-service מה הסטטוס של ההודעה
        const status = await getStatusById(id);
        return res.json({ id, status });
    } catch (error) {
        console.error('Error getting notification status:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}
// פונקציה שמקבלת משוב מהלקוח
// נקראת כשמגיע POST לכתובת /notifications/feedback
async function postFeedback(req, res) {
  try {
    const feedback = req.body || {};

    // Accept both messageId and notificationId from client
    if (feedback.notificationId && !feedback.messageId) {
      feedback.messageId = feedback.notificationId;
    }

    // Basic input validation at controller level so service errors are mapped correctly
    const missing = [];
    if (!feedback.messageId) missing.push('messageId | notificationId');
    if (!feedback.role) missing.push('role');
    if (feedback.rating === undefined || feedback.rating === null) missing.push('rating');
    if (missing.length) {
      return res.status(400).json({ ok: false, error: 'Missing required feedback fields: ' + missing.join(', ') });
    }

    const saved = await saveFeedback(feedback);
    return res.status(200).json({ ok: true, data: saved });
  } catch (error) {
    console.error('postFeedback error:', error && error.stack ? error.stack : error);
    // If service threw an error with statusCode, forward it
    if (error && error.statusCode) {
      return res.status(error.statusCode).json({ ok: false, error: error.message });
    }
    return res.status(500).json({ ok: false, error: 'Failed to save feedback' });
    }
}
// פונקציה שה-Worker יכול לקרוא לה (דרך Webhook) כדי לעדכן סטטוס של הודעה
async function webhookUpdateStatus(req, res) {
    try {
        const { notificationId, status } = req.body;

        if (!notificationId || !status) {
            return res.status(400).json({ error: 'notificationId and status are required' });
        }

        await updateNotificationStatus(notificationId, status);
        return res.json({ status: 'updated' });
    } catch (error) {
        console.error('webhookUpdateStatus error:', error);
        return res.status(500).json({ error: 'Failed to update notification status' });
    }
}
// מחזיר את כל ההודעות במסד הנתונים
const getAllNotifications = async (req, res) => {
  try {
    // בדיקת חיבור למונגו
    if (mongoose.connection.readyState !== 1) {
      console.error('getAllNotifications error: MongoDB not connected, readyState=', mongoose.connection.readyState);
      return res.status(503).json({ error: 'MongoDB not connected' });
    }

    const notifications = await getAllNotificationsService(); // מחזיר את כל ההודעות
    res.status(200).json(notifications);
  } catch (err) {
    console.error('getAllNotifications error:', err && err.stack ? err.stack : err);
    res.status(500).json({ error: err.message });
  }
};
//פןנקציה שמחזירה את כל המשובים
async function getAllFeedbacks(req, res) {
  try {
    const feedbacks = await getAllFeedbacksService();
    res.status(200).json({ ok: true, data: feedbacks });
  } catch (error) {
    console.error('getAllFeedbacks error:', error);
    res.status(500).json({ ok: false, error: 'Failed to get feedback list' });
  }
}

module.exports = { getNotificationStatus, postFeedback ,webhookUpdateStatus, getAllNotifications, getAllFeedbacks};
