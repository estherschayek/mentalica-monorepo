// server/notificationCenter/src/models/notification.enums.js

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

/**
 * ✅ מקור אמת: types לפי מודול
 * (אלו הערכים המותרים במודל Message לפי this.module)
 */
const TypesByModule = {
  users: [
    "user_register_confirm",
    "user_login_verify",
    "request_therapist",
    "therapist_approved",
    "therapist_rejected",
    "session_reminder",
    "feedback_request",
    "group_invite",
    "group_reminder",
  ],
  therapists: [
    "therapist_register_confirm",
    "therapist_complete_routing_reminder",
    "therapist_login_verify",
    "user_request_received",
    "user_request_rejected",
    "user_request_approved",
    "session_confirm",
    "session_reminder",
    "feedback_request",
  ],
  video: [
    "session_invite",
    "session_reschedule",
    "session_cancel",
    "group_session_invite",
    "group_session_reminder",
  ],
  groups: [
    "group_invite",
    "group_confirm",
    "group_cancel",
    "group_feedback_request",
  ],
  site: [
    "contact_from_user",
    "site_to_user",
    "site_to_therapist",
    "security_alert",
  ],
};

/**
 * 🧩 טייפים “היסטוריים/גנריים” (aliases) שהיו קיימים אצלך
 * נשמרים לצורך תאימות/דוקומנטציה/לקוח. לא מחייבים בוולידציה.
 */
const LegacyGenericKinds = [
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

  // users
  "user_register_confirm",
  "user_login_verify",
  "request_therapist",
  "therapist_approved",
  "therapist_rejected",
  "session_reminder",
  "feedback_request",
  "group_reminder",

  // therapists
  "therapist_register_confirm",
  "therapist_login_verify",
  "user_request_received",
  "user_request_rejected",
  "user_request_approved",
  "session_confirm",

  // video
  "session_invite",
  "session_reschedule",
  "session_cancel",
  "group_session_invite",
  "group_session_reminder",

  // groups
  "group_feedback_request",

  // site
  "contact_from_user",
  "security_alert",
];

/**
 * 🎛 MessageKinds לפרונט/דוקומנטציה:
 * יוניון של כל ה-types מכל המודולים + הלגאסי, ללא כפילויות.
 * (המודל לא משתמש בזה לוולידציה!)
 */
const MessageKinds = Array.from(
  new Set([...LegacyGenericKinds, ...Object.values(TypesByModule).flat()])
);

module.exports = {
  Direction,
  Channel,
  ModuleCode,
  Status,
  CreatedBy,
  TypesByModule, // מקור אמת לוולידציה בצד שרת
  MessageKinds, // לפרונט/הצגה/דוקו
};
