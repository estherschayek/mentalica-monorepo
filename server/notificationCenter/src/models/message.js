const { Schema, model } = require('mongoose');

const Direction = ['outgoing', 'incoming'];
const Channel = ['email', 'sms', 'push', 'inapp'];
const ModuleCode = ['therapists', 'users', 'video', 'groups', 'site'];
const Status = ['queued', 'scheduled', 'processing', 'sent', 'delivered', 'failed', 'read', 'archived'];
const CreatedBy = ['user', 'therapist', 'admin', 'system', 'video_service', 'group_service',
    'notification_service', 'inbound_processor', 'other'
];
const MessageKinds = [
    'user_to_site', 'site_to_user',
    'therapist_to_site', 'site_to_therapist',
    'user_to_therapist_request', 'user_to_therapist_cancel',
    'therapist_to_user_confirm', 'therapist_to_user_cancel',
    'reminder_user_session', 'reminder_therapist_session',
    'group_invite', 'group_confirm', 'group_cancel',
    'feedback_request_user', 'feedback_request_therapist',
    'system_alert',
];

const MessageSchema = new Schema(
    {
        createdBy: { type: String, enum: CreatedBy },

        therapistCode: { type: String, index: true },
        userCode: { type: String, index: true },   /*למי ההודעה מופנית */

        direction: { type: String, enum: Direction, required: true, default: 'outgoing' },
        channel: { type: String, enum: Channel, required: true },

        module: { type: String, enum: ModuleCode, required: true },
        type: { type: String, enum: MessageKinds, required: true },

        sender: { type: String, default: 'noreply@mentalica.com' },
        fromEmail: { type: String },   /*לדעת ממי המייל שנכנס הגיע - כי מייל יוצא תמיד יהיה מהכתובת הנ"ל */
        toEmails: [{ type: String }], /*מכיל כתובות מייל אמיתיות */
        toPhones: [{ type: String }],
        recipients: [{ type: String }], /*פה נשים UserX ...  ["user_42", "user_99"] עבור פוש/אינאפ */

        threadId: { type: String, index: true }, /*מזהה של שרשור הודעות */
        relatedIds: [{ type: Schema.Types.ObjectId, ref: 'Message' }],  /*הודעות של שרשור */

        title: { type: String },
        content: { type: String },
        templateId: { type: String },   /*שמטה איזו תבנית להשתמש ובהתאם לכך להכניס ערכים מתאימים לפיילואוד */
        payload: { type: Schema.Types.Mixed }, /*בהתאם לטמפלייט-איידי */

        status: { type: String, enum: Status, default: 'queued', index: true },
        sendAt: { type: Date },
        deliveredAt: { type: Date },  /*נמסר ב- */
        readAt: { type: Date },
        attempts: { type: Number, default: 0 },
        lastError: { type: String },

        sourceIp: { type: String },
        sourceUrl: { type: String },

        priority: { type: String, enum: ['low', 'normal', 'high'], default: 'normal' },
        meta: { type: Schema.Types.Mixed }, /*מידע נוסף שיכול להכנס אם צריך */
    },
    { timestamps: true }/*שומר אוטומטית זמן יצירת מסמך וזמן עדכון אחרון */
);


const Message = model('Message', MessageSchema);
module.exports = { Message };
