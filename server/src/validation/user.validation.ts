import { z } from "zod";

export const registerSchema = z
  .object({
    name: z
      .string({ required_error: "Name is required" })
      .min(3, "Name must be at least 3 characters")
      .max(100, "Name must be at most 100 characters")
      .trim(),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Invalid email address")
      .optional(),
    phone: z
      .string()
      .trim()
      .regex(/^01[3-9]\d{8}$/, "Invalid BD mobile number (e.g., 017XXXXXXXX)")
      .optional(),
    password: z
      .string()
      .trim()
      .min(6, "Password must be at least 6 characters")
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.email && !data.phone) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["email"],
        message: "Either email or phone required",
      });
    }
  });

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Invalid email address")
    .optional(),
  phone: z
    .string()
    .trim()
    .regex(/^01[3-9]\d{8}$/, "Invalid BD mobile number (e.g., 017XXXXXXXX)")
    .optional(),
  password: z
    .string()
    .trim()
    .min(6, "Password must be at least 6 characters")
    .optional(),
}).superRefine((data, ctx) => {
    if (!data.email && !data.phone) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["email"],
        message: "Either email or phone required",
      });
    }
});

export type RegisterSchemaInput = z.infer<typeof registerSchema>;
