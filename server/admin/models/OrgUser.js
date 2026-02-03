const {mongoose} = require("../../commonServer/db");

const OrgUserSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  isOrgUser: { type: Boolean, default: false },
  orgCode: { type: String, ref: "Organization" },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  nickname: { type: String },
  gender: { type: String, ref: "Gender" },
  birthYear: { type: Number },
  description: { type: String }
});

module.exports = mongoose.model("OrgUser", OrgUserSchema);
