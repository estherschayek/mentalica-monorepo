const mongoose = require('mongoose');
const emotions = require('../constants/emotions');
const agentTypes = require('../constants/agentTypes');

// סכמה עבור כלל בודד
const ruleSchema = new mongoose.Schema({
  ruleId: {
    type: String,
    required: true
  },
  emotionPattern: {
    type: String,
    required: true,
    enum: emotions
  },
  keyWords: [{
    type: String,
    required: true
  }],
  agentType: {
    type: String,
    required: true,
    enum: agentTypes
  },
  agentResponse: {
    type: String,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { 
  _id: false,
  timestamps: false 
});

// הסכמה הראשית לטבלת כללים
const guidanceTableSchema = new mongoose.Schema({
  therapistId: {
    type: String,
    required: true
  },
  flowRouteId: {
    type: String,
    required: true
  },
  therapistName: {
    type: String,
    required: true
  },
  therapistCode: {
    type: String,
    required: true
  },
  flowRouteName: {
    type: String,
    required: true
  },
  flowRouteCode: {
    type: String,
    required: true
  },
  rules: [ruleSchema],
  isActive: {
    type: Boolean,
    default: true
  }
}, { 
  timestamps: true
});

module.exports = mongoose.model('GuidanceTable', guidanceTableSchema);