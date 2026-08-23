import { z } from "zod";

export const registerSchema = z
  .object({
    name: z.string().min(1, "Name is required").max(128).trim(),
    email: z
      .email({
        error: (issues) => (issues.input ? "Invalid email address" : "Email is required"),
      })
      .trim(),
    password: z
      .string()
      .min(1, "Password is required")
      .min(8, "Password must be at least 8 characters")
      .max(128)
      .trim(),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    error: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z
    .email({
      error: (issues) => (issues.input ? "Invalid email address" : "Email is required"),
    })
    .trim(),
  password: z.string().min(1, "Password is required").trim(),
});

export type RegisterDto = z.infer<typeof registerSchema>;
export type LoginDto = z.infer<typeof loginSchema>;
