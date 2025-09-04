import { z } from "zod";

// פונקציה לולידציית סיסמה
const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .refine((val) => /[A-Z]/.test(val), {
    message: "Password must contain at least one uppercase letter",
  })
  .refine((val) => (val.match(/\d/g) || []).length >= 2, {
    message: "Password must contain at least two numbers",
  });

// סכמת ולידציה ראשית ל־User
export const userSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: passwordSchema,
  phone: z
    .string()
    .regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number format"),
  fullName: z.string().min(2, "Full name must have at least 2 characters"),

  role: z.enum(["therapist", "patient"]).default("patient"),

  // שדות כלליים
  organisation: z.string().nullable().optional(),
  education: z.string().nullable().optional(),
  yearsOfExperience: z.number().nullable().optional(),
  consultingMethod: z.string().nullable().optional(),
  languages: z.array(z.string()).nullable().optional(),
  fullSessionPrice: z.number().nullable().optional(),
  shortSessionPrice: z.number().nullable().optional(),
  videoConsulting: z.boolean().optional().default(false),
  manageCallRouter: z.boolean().optional().default(false),
  profileImage: z.string().nullable().optional(),
  licenseNumber: z.string().nullable().optional(),
  majorSpecialization: z.string().nullable().optional(),
  secondSpecialization: z.string().nullable().optional(),
});

// סכמת ולידציה מורחבת ל־Therapist בלבד
export const therapistSchema = userSchema.refine(
  (data) => {
    if (data.role === "therapist") {
      const requiredFields = [
        "organisation",
        "education",
        "yearsOfExperience",
        "consultingMethod",
        "languages",
        "videoConsulting",
        "manageCallRouter",
        "fullSessionPrice",
        "shortSessionPrice",
        "licenseNumber",
        "majorSpecialization",
        "secondSpecialization",
      ];
      return requiredFields.every((field) => data[field] !== null && data[field] !== undefined);
    }
    return true;
  },
  {
    message: "All therapist fields are required when role is therapist",
  }
);
