// scripts/seedTemplates.js  (CommonJS)
require("dotenv").config();
const mongoose = require("mongoose");

const Template = require("../models/template");

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/mentalica";

//constructor
const T = (key, module, type, typeCode, channel, title, body, extra = {}) => ({
  key,
  module,
  type,
  typeCode,
  channel,
  title,
  body,
  ...extra,
});

// ------------------------------------------------------------------------------------
// SEED –: מטפלים (therapists) + משתמשים (users)
// אפשר להרחיב תמיד ע"י הוספת שורות T(...)
// ------------------------------------------------------------------------------------
const templates = [
  // ===== 1. מטפלים =====
  T(
    "therapist_register_confirm",
    "therapists",
    "אישור רישום מטפל",
    "therapist_register_confirm",
    "email",
    "שלום {{therapistName}}, ברוך/ה הבא/ה",
    "<p>הרישום הושלם בהצלחה. אפשר להתחבר למערכת: {{loginUrl}}</p>"
  ),
  T(
    "therapist_fill_reports_reminder",
    "therapists",
    "תזכורת למילוי נתבי שיחות וטבלאות",
    "therapist_fill_reports_reminder",
    "email",
    "תזכורת למילוי דיווחים",
    "<p>שלום {{therapistName}}, יש להשלים דיווח/טבלה עבור השיחות האחרונות. קישור: {{reportsUrl}}</p>"
  ),
  T(
    "therapist_login_otp",
    "therapists",
    "כניסת מטפל - זיהוי",
    "therapist_login_otp",
    "sms",
    "קוד כניסה",
    "קוד חד-פעמי: {{otpCode}} (תקף ל-{{otpTtlMinutes}} דקות)"
  ),
  T(
    "therapist_received_user_request",
    "therapists",
    "קבלה של בקשת משתמש לשיחה",
    "therapist_received_user_request",
    "email",
    "בקשה חדשה לשיחה עם {{userName}}",
    "<p>שלום {{therapistName}}, התקבלה בקשה חדשה לשיחה ממשתמש {{userName}}. קישור לפרטים: {{requestUrl}}</p>"
  ),
  T(
    "therapist_reject_user_request",
    "therapists",
    "דחיית בקשה של משתמש",
    "therapist_reject_user_request",
    "email",
    "הודעת דחייה לבקשה {{requestId}}",
    "<p>שלום {{therapistName}}, הדחייה נרשמה ונשלחה למשתמש {{userName}}. קישור לניהול בקשות: {{requestsDashboardUrl}}</p>"
  ),
  T(
    "therapist_approve_user_request_send_availability",
    "therapists",
    "אישור בקשה של משתמש ומשלוח זמינות",
    "therapist_approve_user_request_send_availability",
    "email",
    "אישרת את הבקשה – אנא שלחי/שלח זמינות",
    "<p>שלום {{therapistName}}, אישרת את בקשת {{userName}}. שלחי/שלח זמינות דרך {{availabilityUrl}}</p>"
  ),
  T(
    "therapist_confirm_session_time",
    "therapists",
    "אישור מועד לשיחת משתמש",
    "therapist_confirm_session_time",
    "email",
    "אישור מועד שיחה עם {{userName}}",
    "<p>השיחה נקבעה ל-{{sessionDate}} בשעה {{sessionTime}}. קישור לשיחה: {{sessionUrl}}</p>"
  ),
  T(
    "therapist_user_call_reminder",
    "therapists",
    "תזכורת לשיחת מטפל משתמש",
    "therapist_user_call_reminder",
    "email",
    "תזכורת לשיחה היום עם {{userName}}",
    "<p>תזכורת: היום {{sessionDate}} בשעה {{sessionTime}}. קישור לשיחה: {{sessionUrl}}</p>"
  ),
  T(
    "therapist_post_call_feedback_request",
    "therapists",
    "משוב אחרי שיחה עם משתמש",
    "therapist_post_call_feedback_request",
    "email",
    "בקשה למשוב על שיחה עם {{userName}}",
    "<p>נשמח למשוב קצר: {{feedbackUrl}}</p>"
  ),

  // ===== 2. משתמשים =====
<<<<<<< HEAD
  // MJML template for example
  T(
    "test_mjml",
    "users",
    "ניסוי MJML",
    "test_mjml",
    "email",
    "הזמנה חמה, {{name}}",
    `<mjml>
     <mj-body direction="rtl">
       {{> emailHeader title=title}}
       <mj-section>
         <mj-column>
           <mj-text>שלום {{name}}!</mj-text>
           <mj-button href="{{loginUrl}}">כניסה</mj-button>
         </mj-column>
       </mj-section>
       {{> emailFooter}}
     </mj-body>
   </mjml>`,
    { format: "mjml-hbs" }
  ),
=======
>>>>>>> origin/main
  T(
    "user_register_confirm",
    "users",
    "אישור רישום",
    "user_register_confirm",
    "email",
<<<<<<< HEAD
    "שלום {{userName}}", // title                 //שימוש בתבניות Handlebars (partials)
    `{{> emailHeader title=title}}
    <p>שלום {{userName}}, ברוך/ה הבא/ה!</p>
    <p>כניסה למערכת: <a href="{{loginUrl}}">{{loginUrl}}</a></p>
{{> emailFooter}}`
=======
    "שלום {{userName}}, ברוך/ה הבא/ה",
    "<p>הרישום הושלם בהצלחה. אפשר להתחבר כאן: {{loginUrl}}</p>"
>>>>>>> origin/main
  ),
  T(
    "user_login_otp",
    "users",
    "אישור כניסה - זיהוי",
    "user_login_otp",
    "sms",
    "קוד כניסה",
    "קוד חד-פעמי: {{otpCode}} (תקף ל-{{otpTtlMinutes}} דקות)"
  ),
  T(
    "user_send_request_to_recommended_therapist",
    "users",
    "משלוח בקשת פגישה למטפל מומלץ",
    "user_send_request_to_recommended_therapist",
    "email",
    "הבקשה נשלחה למטפל/ת {{therapistName}}",
    "<p>קיבלנו את בקשתך. נעדכן ברגע שהמטפל/ת יאשר/תאשר. מעקב בקשה: {{requestUrl}}</p>"
  ),
  T(
    "user_therapist_response",
    "users",
    "קבלת אישור או סירוב מטפל",
    "user_therapist_response",
    "email",
    "עדכון לגבי בקשה {{requestId}}",
    "<p>הסטטוס עודכן ל-{{therapistDecision}}. {{#if isApproved}}בחר/י מועד: {{pickTimeUrl}}{{else}}ניתן לבקש מטפל/ת אחר/ת: {{newRequestUrl}}{{/if}}</p>"
  ),
  T(
    "user_call_reminder",
    "users",
    "תזכורת שיחה עם מטפל",
    "user_call_reminder",
    "email",
    "תזכורת לשיחה עם {{therapistName}}",
    "<p>תזכורת: {{sessionDate}} בשעה {{sessionTime}}. קישור לשיחה: {{sessionUrl}}</p>"
  ),
  T(
    "user_post_call_feedback_request",
    "users",
    "משוב שיחה עם מטפל",
    "user_post_call_feedback_request",
    "email",
    "נשמח למשוב קצר על השיחה",
    "<p>המשוב שלך חשוב לנו: {{feedbackUrl}}</p>"
  ),
  T(
    "user_group_session_schedule",
    "users",
    "תיאום שיחה קבוצתית",
    "user_group_session_schedule",
    "email",
    "הצטרפות למפגש קבוצתי",
    "<p>נקבע מפגש קבוצתי בנושא {{groupTopic}} ב-{{groupDate}} {{groupTime}}. פרטים: {{groupInfoUrl}}</p>"
  ),
  T(
    "user_group_session_confirm",
    "users",
    "אישור השתתפות שיחה קבוצתית",
    "user_group_session_confirm",
    "email",
    "אישרת השתתפות למפגש {{groupTopic}}",
    "<p>נשמח לראותך ב-{{groupDate}} {{groupTime}}. קישור: {{groupJoinUrl}}</p>"
  ),
  T(
    "user_group_session_reminder",
    "users",
    "קבלת תזכורת שיחה קבוצתית",
    "user_group_session_reminder",
    "email",
    "תזכורת: מפגש קבוצתי {{groupTopic}}",
    "<p>תזכורת: היום ב-{{groupTime}} ({{groupDate}}). קישור: {{groupJoinUrl}}</p>"
  ),

  // ===== VIDEO CALLS =====
  {
    key: "video_session_reminder",
    module: "video_calls",
    typeCode: "video_session_reminder",
    type: "תזכורת לשיחת וידאו",
    channel: "email",
    title: "תזכורת לשיחת וידאו",
    body: `<p>שלום {{name}}, השיחה תחל ב־{{sessionDate}} {{sessionTime}}.</p><p>קישור: <a href="{{roomUrl}}">{{roomUrl}}</a></p>`,
  },
  {
    key: "video_session_start_soon",
    module: "video_calls",
    typeCode: "video_session_start_soon",
    type: "עוד רגע מתחילים",
    channel: "email",
    title: "השיחה מתחילה בקרוב",
    body: `<p>בעוד מספר דקות מתחילים. הצטרפ/י: <a href="{{roomUrl}}">{{roomUrl}}</a></p>`,
  },
  {
    key: "video_session_canceled",
    module: "video_calls",
    typeCode: "video_session_canceled",
    type: "שיחה בוטלה",
    channel: "email",
    title: "השיחה בוטלה",
    body: `<p>השיחה שתוכננה ל־{{sessionDate}} בוטלה. נעדכן במועד חלופי.</p>`,
  },

  // ===== GROUP CALLS =====
  {
    key: "group_session_invite",
    module: "group_calls",
    typeCode: "group_session_invite",
    type: "זימון לשיחה קבוצתית",
    channel: "email",
    title: "זימון לקבוצה: {{groupName}}",
    body: `<p>שלום {{name}},</p><p>מועד: {{groupDate}} {{groupTime}}</p><p>קישור: <a href="{{joinUrl}}">{{joinUrl}}</a></p>`,
  },
  {
    key: "group_session_confirm",
    module: "group_calls",
    typeCode: "group_session_confirm",
    type: "אישור השתתפות קבוצה",
    channel: "email",
    title: "אישרת השתתפות בקבוצה",
    body: `<p>נתראה ב־"{{groupName}}" בתאריך {{groupDate}} {{groupTime}}.</p>`,
  },
  {
    key: "group_session_reminder",
    module: "group_calls",
    typeCode: "group_session_reminder",
    type: "תזכורת לקבוצה",
    channel: "email",
    title: "תזכורת לפגישה קבוצתית",
    body: `<p>תזכורת: "{{groupName}}" ב־{{groupDate}} {{groupTime}}.</p><p>קישור: <a href="{{joinUrl}}">{{joinUrl}}</a></p>`,
  },

  // ===== SITE =====
  {
    key: "site_contact_new_message",
    module: "site",
    typeCode: "site_contact_new_message",
    type: "פניית צור קשר חדשה",
    channel: "email",
    title: "התקבלה פנייה חדשה באתר",
    body: `<p>שם: {{contactName}}</p><p>אימייל: {{contactEmail}}</p><p>הודעה: {{message}}</p>`,
  },
  {
    key: "site_to_user",
    module: "site",
    typeCode: "site_to_user",
    type: "הודעה מהאתר למשתמש",
    channel: "email",
    title: "עדכון מהמערכת",
    body: `<p>{{message}}</p>`,
  },
];

async function run() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to", MONGODB_URI);

  for (const doc of templates) {
    const saved = await Template.findOneAndUpdate({ key: doc.key }, doc, {
      upsert: true,
      new: true,
    });
    console.log("Upserted:", saved.key, "(", saved.module, ")");
  }

  await mongoose.disconnect();
  console.log("Done.");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
