const { getStatusById, saveFeedback, updateNotificationStatus } = require('../services/notificationService');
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
//שואב את גוף הבקשה JSON
    const feedback = req.body;
    // שומר את המשוב ב-service (כרגע בזיכרון)
    await saveFeedback(feedback);
    return res.status(200).json({ message: 'Feedback received' });
  }
    catch (error) {
    console.error('postFeedback error:', error);  
    return res.status(500).json({ error: 'Failed to save feedback' });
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
module.exports = { getNotificationStatus, postFeedback ,webhookUpdateStatus};
