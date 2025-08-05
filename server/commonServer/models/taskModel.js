// 🧠 שכבת המודל - אחראית על מבנה הנתונים בלבד

const mongoose = require('mongoose');

const ActionTypeSchema = new mongoose.Schema({
  code: { type: Number, required: true, unique: true },
  description: { type: String, required: true },
});

const DistressTypeSchema = new mongoose.Schema({
  code: { type: Number, required: true, unique: true },
  description: { type: String, required: true },
});

// const FlowSchema = new mongoose.Schema({
//   creatorId: { type: String, required: true },
//   title: { type: String, required: true },
//   subtitle: { type: String },
//   distressTypeCode: { type: Number, ref: 'DistressType', required: true },
//   primarySpecialtyCode: { type: Number },
//   secondarySpecialtyCode: { type: Number },
//   createdAt: { type: Date, default: Date.now },
// });

const StepSchema = new mongoose.Schema({
  flowId: { type: mongoose.Schema.Types.ObjectId, ref: 'Flow', required: true },
  parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Step', default: null },
  actionType: { type: Number, ref: 'ActionType', required: true },
  text: { type: String },
  options: [String],
  link: { type: String },
  fileUrl: { type: String },
  feedback: { type: String },
  targetFlowId: { type: mongoose.Schema.Types.ObjectId, ref: 'Flow' },
  mediaType: { type: String, enum: ['image', 'video'] },
  createdAt: { type: Date, default: Date.now },
});

// ייצוא המודלים
module.exports = {
  ActionType: mongoose.model('ActionType', ActionTypeSchema),
  DistressType: mongoose.model('DistressType', DistressTypeSchema),
  Step: mongoose.model('Step', StepSchema),
};
