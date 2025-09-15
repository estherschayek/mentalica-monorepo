const { Schema, model } = require('mongoose');

const Role = ['user', 'therapist', 'system'];

const FeedbackSchema = new Schema(
    {
        messageId: { type: Schema.Types.ObjectId, ref: 'Message', required: true, index: true },
        role: { type: String, enum: Role, required: true },  /*מי מילא את המשוב */
        userId: { type: String }, /*מזהי משתמש שנתן את המשוב */
        therapistId: { type: String }, /*מזהי מטפל שנתן את המשוב */

        rating: { type: Number, min: 1, max: 5, required: true },   /*דירוג משוב  */
        comment: { type: String }, /*טקסט חופשי - לא חובה */

        /*sessionId – מזהה פגישה אישית        groupId – מזהה מפגש קבוצתי
        כדי לדעת לאיזה אירוע ספציפי המשוב שייך, ולבנות דוחות לפי מפגשים/קבוצות. */
        sessionId: { type: String },
        groupId: { type: String },

        meta: { type: Object }, /*מקום גמיש להוסיף מידע נוסף לפי הצורך. */
    },
    { timestamps: true }
);

const Feedback = model('Feedback', FeedbackSchema);
module.exports = { Feedback };
