const { z } = require("zod");

// פונקציה לולידציית סיסמה
const passwordSchema = z
  .string()
  .min(8, "הסיסמה חייבת להכיל לפחות 8 תווים")
  .refine((val) => /[A-Z]/.test(val), {
    message: "הסיסמה חייבת להכיל לפחות אות גדולה אחת",
  })
  .refine((val) => (val.match(/\d/g) || []).length >= 2, {
    message: "הסיסמה חייבת להכיל לפחות שתי ספרות",
  });

// סכמת ולידציה כללית למשתמש
const userSchema = z.object({
  email: z.string().email("כתובת מייל אינה תקינה"),
  password: passwordSchema,
  phone: z
    .string()
    .regex(/^(?:\+972\d{8,9}|05\d{8})$/, "פורמט טלפון אינו תקין"),
  fullName: z.string().min(2, "שם מלא חייב להכיל לפחות שני תווים"),

  role: z.enum(["therapist", "patient"]).default("patient"),

  // שדות אופציונליים
  organisation: z.string().nullable().optional(),
  education: z.string().nullable().optional(),
  yearsOfExperience: z.coerce.number().nullable().optional(),
  consultingMethod: z.string().nullable().optional(),
  languages: z.array(z.string()).nullable().optional(),
  fullSessionPrice: z.coerce.number().nullable().optional(),
  shortSessionPrice: z.coerce.number().nullable().optional(),
  videoConsulting: z.boolean().optional().default(false),
  profileImage: z.string().nullable().optional(),
  licenseNumber: z.string().nullable().optional(),
  majorSpecialization: z.string().nullable().optional(),
  secondSpecialization: z.string().nullable().optional(),
});

// סכמת ולידציה מורחבת למטפל בלבד
const therapistSchema = userSchema.superRefine((data, ctx) => {
  if (data.role === "therapist") {
    const requiredFields = [
      "organisation",
      "education",
      "yearsOfExperience",
      "consultingMethod",
      "languages",
      "videoConsulting",
      "fullSessionPrice",
      "shortSessionPrice",
      "licenseNumber",
      "majorSpecialization",
      "secondSpecialization",
    ];

    for (const field of requiredFields) {
      if (
        data[field] === null ||
        data[field] === undefined ||
        data[field] === ""
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `השדה '${field}' הוא חובה עבור מטפל`,
          path: [field],
        });
      }
    }
  }
});

module.exports = {
  userSchema,
  therapistSchema,
};