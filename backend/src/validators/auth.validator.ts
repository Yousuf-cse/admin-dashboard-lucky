import { z } from "zod";

export const loginSchema = z.object({
  userId: z
    .string()
    .trim()
    .min(1, "Operator User ID is required.")
    .max(64, "Operator User ID is too long."),
  password: z
    .string()
    .min(1, "Password is required.")
    .max(256, "Password exceeds maximum allowed length."),
  role: z.enum(["super", "regional"], {
    error: "Role must be either 'super' or 'regional'.",
  }),
  keepActive: z.boolean().optional().default(false),
});

export const forgotPasswordSchema = z.object({
  userId: z
    .string()
    .trim()
    .min(1, "Operator User ID is required.")
    .max(64, "Operator User ID is too long."),
  recoveryReason: z
    .string()
    .trim()
    .max(500, "Audit note cannot exceed 500 characters.")
    .optional()
    .default(""),
});

export const resetPasswordSchema = z.object({
  token: z
    .string()
    .trim()
    .min(16, "Invalid reset token.")
    .max(256, "Invalid reset token."),
  newPassword: z
    .string()
    .min(12, "New password must be at least 12 characters long.")
    .max(256, "New password exceeds maximum allowed length."),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
