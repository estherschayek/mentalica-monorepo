<<<<<<< HEAD
=======
// services/notificationService.js
>>>>>>> origin/main
const Message = require("../models/message");
const { Feedback } = require("../models/feedback");
const logger = require("../logger/logger");

// מחזיר סטטוס לפי id
async function getStatusById(id) {
  const message = await Message.findById(id);
  if (!message){
       logger.warn({ id }, "getStatusById: message not found");
       return "UNKNOWN";
  } 
  logger.info({ id, status: message.status }, "getStatusById");
  return message.status;
}

// שומר משוב שהתקבל
async function saveFeedback(feedback) {
  // שומר את המשוב במסד הנתונים
  const savedFeedback = await Feedback.create({...feedback, receivedAt: new Date()});
  logger.info({ feedbackId: savedFeedback._id }, "Feedback saved");

  // אם המשוב כולל סטטוס ומזהה הודעה – מעדכן את הסטטוס שלה
  if (feedback.notificationId && feedback.status) {
    await Message.findByIdAndUpdate(feedback.notificationId,{ status: feedback.status },{ new: true });
    logger.info({ notificationId: feedback.notificationId, status: feedback.status }, "Notification status updated from feedback");
  }
  return savedFeedback;
}

// פונקציה שה-Worker יכול לקרוא לה (דרך Webhook) כדי לעדכן סטטוס
async function updateNotificationStatus(id, status) {
  const updatedMessage = await Message.findByIdAndUpdate(id,{ status },{ new: true });
 if (updatedMessage) {
    logger.info({ notificationId: id, status }, "Notification status updated via webhook");
    return true;
  } else {
    logger.warn({ notificationId: id }, "Notification not found for status update");
    return false;
  }
}

// מחזיר את כל ההודעות
async function getAllNotificationsService() {
  const notifications = await Message.find();
  logger.info({ count: notifications.length }, "getAllNotificationsService called");
  return notifications;
}
//פונקציה שמחזירה את כל המשובים
async function getAllFeedbacksService() {
  const feedbacks = await Feedback.find().sort({ createdAt: -1 });
  logger.info({ count: feedbacks.length }, "getAllFeedbacksService called");
  return feedbacks;
}

module.exports = {
  getStatusById,
  saveFeedback,
  updateNotificationStatus,
  getAllNotificationsService,
  getAllFeedbacksService,
};
