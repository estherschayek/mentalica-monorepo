const { Schema, model } = require("mongoose");
const {
  Direction,
  Channel,
  ModuleCode,
  Status,
  CreatedBy,
  MessageKinds,
  TypesByModule,
} = require("./enums");

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const e164PhoneRegex = /^\+?[1-9]\d{7,14}$/;
const LastErrorSchema = new Schema(
  {
    code: { type: String },
    message: { type: String },
    provider: { type: String }, // For example: "sendgrid" / "twilio"
    at: { type: Date },
    details: { type: Schema.Types.Mixed },
  },
  { _id: false }
);

const MessageSchema = new Schema(
  {
    createdBy: {
      type: String,
      enum: CreatedBy,
      required: true,
      default: "system",
    },

    therapistCode: { type: String, index: true },
    userCode: {
      type: String,
      index: true,
    } /*To whom is the message addressed?  */,

    direction: {
      type: String,
      enum: Direction,
      required: true,
      default: "outgoing",
    },
    channel: { type: String, enum: Channel, required: true },

    module: { type: String, enum: ModuleCode, required: true },
    type: {
      type: String,
      required: true,
      validate: {
        validator: function (v) {
          const mod = this.module;
          const list = TypesByModule[mod] || [];
          return list.includes(v);
        },
        message: (props) =>
          `type "${props.value}" is not a valid enum value for module "${props.instance.module}"`,
      },
    },
    //send or recive
    sender: { type: String, default: "noreply@mentalica.com" }, // For outgoing/email
    fromEmail: { type: String }, // For incoming/email

    //Recipients
    toEmails: [
      /*מכיל כתובות מייל אמיתיות */
      {
        type: String,
        validate: {
          validator: (v) => !v || emailRegex.test(v),
          message: "Invalid email format",
        },
      },
    ],
    toPhones: [
      {
        type: String,
        validate: {
          validator: (v) => !v || e164PhoneRegex.test(v),
          message: "Invalid phone format (expected E.164)",
        },
      },
    ],
    // For push/InApp - UserX ... for example - ["user_42", "user_99"]
    recipients: [{ type: String }],

    // מזהה של שרשור הודעות
    threadId: { type: String, index: true },
    //הודעות של שרשור
    relatedIds: [{ type: Schema.Types.ObjectId, ref: "Message" }],

    title: { type: String },
    content: { type: String },
    templateId: { type: String },
    // Values of payload according to templateId
    payload: { type: Schema.Types.Mixed },

    status: { type: String, enum: Status, default: "queued", index: true },
    sendAt: { type: Date },
    deliveredAt: { type: Date } /*נמסר ב- */,
    readAt: { type: Date },
    attempts: { type: Number, default: 0 },
    // For details of structural errors
    lastError: { type: LastErrorSchema },

    sourceIp: { type: String },
    sourceUrl: { type: String },

    priority: {
      type: String,
      enum: ["low", "normal", "high"],
      default: "normal",
    },
    //Additional information that can be entered - if needed
    meta: { type: Schema.Types.Mixed },
  },
  /*Automatically saves document creation time and last update time */
  { timestamps: true }
);

/**
 *  ולידציות מותנות (Conditional Validation)
 * - email/outgoing: נדרשת לפחות אחת – toEmails + (content || templateId)
 * - sms/outgoing:   נדרש toPhones
 * - push/inapp:     נדרש recipients
 * - incoming/email: נדרש fromEmail
 */

MessageSchema.pre("validate", function (next) {
  try {
    const ch = this.channel;
    const dir = this.direction;

    // incoming email ⇒ חייב fromEmail
    if (dir === "incoming" && ch === "email") {
      if (!this.fromEmail || !emailRegex.test(this.fromEmail)) {
        return next(
          new Error(
            "fromEmail is required and must be valid for incoming email messages"
          )
        );
      }
    }

    // outgoing לפי ערוץ
    if (dir === "outgoing") {
      if (ch === "email") {
        const hasContent = !!this.content;
        const hasTemplate = !!this.templateId;
        const hasAnyBody = hasContent || hasTemplate;
        const hasRecipient =
          Array.isArray(this.toEmails) && this.toEmails.length > 0;

        if (!hasRecipient)
          return next(new Error("toEmails is required for outgoing email"));
        if (!hasAnyBody)
          return next(
            new Error(
              "either content or templateId is required for outgoing email"
            )
          );
      }

      if (ch === "sms") {
        const hasPhone =
          Array.isArray(this.toPhones) && this.toPhones.length > 0;
        if (!hasPhone)
          return next(new Error("toPhones is required for outgoing sms"));
      }

      if (ch === "push" || ch === "inapp") {
        const hasTarget =
          Array.isArray(this.recipients) && this.recipients.length > 0;
        if (!hasTarget)
          return next(new Error("recipients is required for push/inapp"));
      }
    }
    next();
  } catch (e) {
    next(e);
  }
});

/**
  אינדקסים – לשאילתות נפוצות
 */
MessageSchema.index({ module: 1, type: 1, status: 1, createdAt: -1 });
MessageSchema.index({ userCode: 1, status: 1, createdAt: -1 });
MessageSchema.index({ therapistCode: 1, status: 1, createdAt: -1 });
MessageSchema.index({ threadId: 1, createdAt: 1 });
MessageSchema.index({ channel: 1, type: 1, status: 1, createdAt: -1 });

const Message = model("Message", MessageSchema);
module.exports = { Message };
