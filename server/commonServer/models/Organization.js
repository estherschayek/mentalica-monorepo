const mongoose = require("mongoose");

const OrganizationSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  nameHeb: { type: String, required: true },
  nameEng: { type: String },
  lastActivity: { type: Date },
  membersRegistered: { type: Number, default: 0 },
  membersInactiveYear: { type: Number, default: 0 }
});

module.exports = mongoose.model("Organization", OrganizationSchema);
