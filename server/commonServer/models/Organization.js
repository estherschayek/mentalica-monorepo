const {mongoose} = require('../db');

const OrganizationSchema = new mongoose.Schema({
  nameHeb: { type: String, required: true },
  nameEng: { type: String },
  membersRegistered: { type: Number, default: 0 },
  membersInactiveYear: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model("Organization", OrganizationSchema);
