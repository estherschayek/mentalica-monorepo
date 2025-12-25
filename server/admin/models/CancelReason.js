const {mongoose} = require("../../commonServer/db");

const CancelReasonSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  reason: { type: String, required: true } // הצד השני לא הופיע / משתמש לא מעוניין / מטפל לא מעוניין
});

module.exports = mongoose.model("CancelReason", CancelReasonSchema);
