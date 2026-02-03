const {mongoose} = require("../../commonServer/db");

const StatsSchema = new mongoose.Schema({
  therapistsRegistered: { type: Number, default: 0 },
  therapistsApproved: { type: Number, default: 0 },
  therapistsAllowedToRoute: { type: Number, default: 0 },
  therapistsPendingApproval: { type: Number, default: 0 },
  usersWithChat: { type: Number, default: 0 },
  usersWithoutChat: { type: Number, default: 0 },
  avgWordsBeforeExit: { type: Number, default: 0 },
  videoCalls: {
    scheduled: { type: Number, default: 0 },
    completed: { type: Number, default: 0 },
    missed: { type: Number, default: 0 },
    future: { type: Number, default: 0 }
  }
});

module.exports = mongoose.model("Stats", StatsSchema);
