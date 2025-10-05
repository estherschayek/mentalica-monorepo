// כרגע אני משתמשת בזיכרון בלבד – בהמשך נחליף למסד נתונים אחרי שיתמזג המשימה של אפרת שאחראית על חיבור למסד נתונים
// Map שומר id => status
const notifications = new Map();

// מערך לשמירת משובים
const feedbacks = [];

// מוסיף כמה הודעות לדוגמה
notifications.set('demo-1', 'PENDING');
notifications.set('demo-2', 'SENT');

// מחזיר סטטוס לפי id
async function getStatusById(id) {
  return notifications.has(id) ? notifications.get(id) : 'UNKNOWN';
}

// שומר משוב שהתקבל
async function saveFeedback(feedback) {
  feedbacks.push({ ...feedback, receivedAt: new Date().toISOString() });

  // אם המשוב כולל סטטוס ומזהה הודעה – מעדכן את הסטטוס שלה
  if (feedback.notificationId && feedback.status) {
    notifications.set(feedback.notificationId, feedback.status);
  }
  return true;
}

// פונקציה שה-Worker יכול לקרוא לה (דרך Webhook) כדי לעדכן סטטוס
async function updateNotificationStatus(id, status) {
  notifications.set(id, status);
  return true;
}

// מייצא את כל הפונקציות החוצה
module.exports = { getStatusById, saveFeedback, updateNotificationStatus };
