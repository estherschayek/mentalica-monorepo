const {mongoose} = require("../db");

const ChatBotInitializeSchema = new mongoose.Schema({
   organizationName: { 
     type: mongoose.Schema.Types.ObjectId, 
     ref: "Organization", 
     required: true 
   },
   userDeclaration: {
     type: String, 
     required: true,
     trim: true
   },
   introduction: {
     type: String, 
     required: true,
     trim: true
   },
   anonymousExplanation: {
     type: String, 
     required: true,
     trim: true
   },
   birthExplanation: {
     type: String, 
     required: true,
     trim: true
   },
   genderExplanation: {
     type: String, 
     required: true,
     trim: true
   },
   languageExplanation: {
     type: String, 
     required: true,
     trim: true
   },
   isKnownClient: {
     type:String,
     required:true,
     trim: true
   },
}, { timestamps: true }); 

module.exports = mongoose.model("ChatBotInitialize", ChatBotInitializeSchema);