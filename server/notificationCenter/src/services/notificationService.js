// services/notificationService.js

const Message = require("../models/message");
const { Feedback } = require("../models/feedback");

// מחזיר סטטוס לפי id
async function getStatusById(id) {
  const message = await Message.findById(id);
  if (!message) return "UNKNOWN";
  return message.status;
}

// שומר משוב שהתקבל
async function saveFeedback(feedback) {
  // שומר את המשוב במסד הנתונים
  const savedFeedback = await Feedback.create({
    ...feedback,
    receivedAt: new Date(),
  });

  // אם המשוב כולל סטטוס ומזהה הודעה – מעדכן את הסטטוס שלה
  if (feedback.notificationId && feedback.status) {
    await Message.findByIdAndUpdate(
      feedback.notificationId,
      { status: feedback.status },
      { new: true }
    );
  }

  return savedFeedback;
}

// פונקציה שה-Worker יכול לקרוא לה (דרך Webhook) כדי לעדכן סטטוס
async function updateNotificationStatus(id, status) {
  const updatedMessage = await Message.findByIdAndUpdate(
    id,
    { status },
    { new: true }
  );
  return updatedMessage ? true : false;
}

// מחזיר את כל ההודעות
async function getAllNotificationsService() {
  return await Message.find();
}
//פונקציה שמחזירה את כל המשובים
async function getAllFeedbacksService() {
  return await Feedback.find().sort({ createdAt: -1 });
}

module.exports = {
  getStatusById,
  saveFeedback,
  updateNotificationStatus,
  getAllNotificationsService,
  getAllFeedbacksService,
};
