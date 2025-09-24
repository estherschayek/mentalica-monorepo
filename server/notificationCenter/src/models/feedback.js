const { Schema, model } = require("mongoose");

const Role = ["user", "therapist", "system"];

const FeedbackSchema = new Schema(
  {
    messageId: {
      type: Schema.Types.ObjectId,
      ref: "Message",
      required: true,
      index: true,
    },
    role: { type: String, enum: Role, required: true } /*מי מילא את המשוב */,

    //User/therapist IDs who provided the feedback
    userCode: { type: String },
    therapistCode: { type: String },

    rating: { type: Number, min: 1, max: 5, required: true } /*דירוג משוב  */,
    comment: { type: String } /*טקסט חופשי - לא חובה */,

    //Individual/Group Meeting IDs
    //To know which specific event the feedback belongs to,
    //  and build reports by sessions/groups.
    sessionId: { type: String },
    groupId: { type: String },

    //Additional information that can be entered - if needed
    meta: {
      type: Schema.Types.Mixed,
    },
  },
  { timestamps: true }
);

// אינדקסים אופציונליים לפי צרכים אנליטיים
// FeedbackSchema.index({ sessionId: 1 });
// FeedbackSchema.index({ groupId: 1, createdAt: -1 });

const Feedback = model("Feedback", FeedbackSchema);
module.exports = { Feedback };
