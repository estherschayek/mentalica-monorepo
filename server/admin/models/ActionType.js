const {mongoose} = require("../../commonServer/db");

const ActionTypeSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  name: { type: String, required: true }, 
  type: { 
    type: String, 
    enum: [
      "multipleChoice", "freeText", "systemText", "aiSearch", 
      "imageUpload", "videoUpload", "linkUpload", "fileUpload",
      "linkExistingChat", "linkFutureChat", "endChat"
    ] 
  }
});

module.exports = mongoose.model("ActionType", ActionTypeSchema);
