const {mongoose} = require("../db");

const OtpSchema = new mongoose.Schema({
  email: String,
  code: String,
  expiresAt: Date
});

module.exports = mongoose.model('OtpCode', OtpSchema);
