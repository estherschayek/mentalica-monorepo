//Attachment.js
const { mongoose } = require("../db");

const AttachmentSchema = new mongoose.Schema(
  {
    chatId: { type: mongoose.Schema.Types.ObjectId, ref: "Chat", required: true, index: true },
    kind: { type: String, enum: ["image", "file"], required: true },
    url: { type: String, required: true },      // where the file is save (Local/S3/Cloudinary)
    mime: { type: String, required: true },
    size: { type: Number, required: true },
    originalName: { type: String, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Attachment", AttachmentSchema);
