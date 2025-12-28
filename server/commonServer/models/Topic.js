const {mongoose} = require("../db");

const TopicSchema = new mongoose.Schema({
  topic: { type: String, required: true, trim: true, unique: true },
  subTopics: [{ type: String, trim: true }]
}, { timestamps: true });

module.exports = mongoose.model("Topic", TopicSchema);

