const { Schema, model } = require("mongoose");

const Modules = ["therapists", "users", "video_calls", "group_calls", "site"];
const Channels = ["email", "sms", "in_app"];

const MessageSchema = new Schema(
  {
    shortId: { type: String, index: true }, //זיהוי הודעה
    sendAt: { type: Date }, // עבור הודעה מתוזמנת
    deliveredAt: { type: Date } /*נמסר ב- */,
    therapistCode: { type: String }, // קוד מטפל
    userCode: { type: String }, // קוד משתמש
    sourceEmail: { type: String }, // למי ההודעה נשלחה מהשרת
    sourceIp: { type: String }, //מקור IP
    targetEmail: { type: String }, //כתובת מייל למשלוח

    threadId: { type: Schema.Types.ObjectId, ref: "Message", index: true }, // קישור להודעות קשורות
    relatedIds: [{ type: Schema.Types.ObjectId, ref: "Message" }], // שרשור להודעות קשורות

    typeCode: { type: String, required: true },
    type: { type: String, required: true },
    module: { type: String, enum: Modules, required: true },
    channel: { type: String, enum: Channels, default: "email" },
    templateKey: { type: String },
    payload: { type: Schema.Types.Mixed },

    status: {
      type: String,
      enum: ["scheduled", "queued", "sent", "failed"],
      default: "scheduled",
    },
    attempts: { type: Number, default: 0 },
    lastError: { type: String },

    title: { type: String }, // צילום מצב כותרת
    bodyHtml: { type: String }, // צילום מצב תוכן מרונדר

    priority: {
      type: String,
      enum: ["low", "normal", "high"],
      default: "normal",
    },
    //     // For push/InApp - UserX ... for example - ["user_42", "user_99"]
    recipients: [{ type: String }],
  },
  { timestamps: true } // כאן נוצרים אוטמט מתי ההודעה נוצרה, התעדכנה
);
MessageSchema.index({ createdAt: 1 });

module.exports = model("Message", MessageSchema);
module.exports.Modules = Modules;
module.exports.Channels = Channels;
