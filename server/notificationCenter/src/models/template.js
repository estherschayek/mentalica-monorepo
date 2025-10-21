const { Schema, model } = require("mongoose");

const TemplateSchema = new Schema(
  {
    key: { type: String, unique: true, required: true }, // למשל: therapist_register_confirm
    title: { type: String, required: true }, // Handlebars
    body: { type: String, required: true }, // Handlebars (HTML/טקסט)
    channel: {
      type: String,
      enum: ["email", "sms", "in_app"],
      default: "email",
    },
    module: { type: String },
    type: { type: String },
    typeCode: { type: String },
    format: { type: String, enum: ["hbs", "mjml"], default: "hbs" }, //עבור MJML → HTML
  },
  { timestamps: true }
);

module.exports = model("Template", TemplateSchema);
