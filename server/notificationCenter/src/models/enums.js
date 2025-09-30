// src/models/notification.enums.js
const Direction = ["outgoing", "incoming"];
const Channel = ["email", "sms", "push", "inapp"];
const ModuleCode = ["therapists", "users", "video", "groups", "site"];
const Status = [
  "queued",
  "scheduled",
  "processing",
  "sent",
  "delivered",
  "failed",
  "read",
  "archived",
];
const CreatedBy = [
  "user",
  "therapist",
  "admin",
  "system",
  "video_service",
  "group_service",
  "notification_service",
  "inbound_processor",
  "other",
];

const MessageKinds = [
  "user_to_site",
  "site_to_user",
  "therapist_to_site",
  "site_to_therapist",
  "user_to_therapist_request",
  "user_to_therapist_cancel",
  "therapist_to_user_confirm",
  "therapist_to_user_cancel",
  "reminder_user_session",
  "reminder_therapist_session",
  "group_invite",
  "group_confirm",
  "group_cancel",
  "feedback_request_user",
  "feedback_request_therapist",
  "system_alert",
];

module.exports = {
  Direction,
  Channel,
  ModuleCode,
  Status,
  CreatedBy,
  MessageKinds,
};
