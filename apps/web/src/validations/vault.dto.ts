import { z } from "zod";

import { isValidTotpSecret } from "@/lib/totp/totp";

export const loginItemSchema = z.object({
  title: z.string().min(1, "Title is required").max(128).trim(),
  email: z
    .string()
    .max(256)
    .trim()
    .email({ message: "Invalid email" })
    .optional()
    .or(z.literal("")),
  username: z.string().max(256).trim().optional(),
  password: z.string().max(512).optional(),
  totpSecret: z
    .string()
    .max(256)
    .refine((value) => value === "" || isValidTotpSecret(value), {
      message: "Enter a base32 secret or an otpauth:// URI",
    })
    .optional(),
  url: z.string().max(2048).url({ message: "Invalid URL" }).optional().or(z.literal("")),
  notes: z.string().max(2000).optional(),
});

export const cardItemSchema = z.object({
  title: z.string().min(1, "Title is required").max(128).trim(),
  name: z.string().max(128).trim().optional(),
  number: z.string().max(32).trim().optional(),
  expiry: z
    .string()
    .max(7)
    .trim()
    .regex(/^(0[1-9]|1[0-2])\/(\d{2}|\d{4})$/, { message: "Use MM/YY" })
    .optional()
    .or(z.literal("")),
  code: z.string().max(8).trim().optional(),
  pin: z.string().max(12).optional(),
  notes: z.string().max(2000).optional(),
});

const optionalEmail = z
  .string()
  .max(256)
  .trim()
  .email({ message: "Invalid email" })
  .optional()
  .or(z.literal(""));

export const identityItemSchema = z.object({
  title: z.string().min(1, "Title is required").max(128).trim(),
  // Personal details
  fullName: z.string().max(128).trim().optional(),
  email: optionalEmail,
  phone: z.string().max(32).trim().optional(),
  company: z.string().max(128).trim().optional(),
  // Address
  address1: z.string().max(128).trim().optional(),
  address2: z.string().max(128).trim().optional(),
  address3: z.string().max(128).trim().optional(),
  street: z.string().max(128).trim().optional(),
  zip: z.string().max(16).trim().optional(),
  city: z.string().max(64).trim().optional(),
  state: z.string().max(64).trim().optional(),
  country: z.string().max(64).trim().optional(),
  // Identification
  ssn: z.string().max(32).trim().optional(),
  passportNumber: z.string().max(32).trim().optional(),
  licenseNumber: z.string().max(32).trim().optional(),
  // Social
  x: z.string().max(64).trim().optional(),
  linkedin: z.string().max(256).trim().optional(),
  // Additional options
  notes: z.string().max(2000).optional(),
});

export const noteItemSchema = z.object({
  title: z.string().min(1, "Title is required").max(128).trim(),
  text: z.string().max(5000).optional(),
});

export const folderSchema = z.object({
  name: z.string().min(1, "Folder name is required").max(64).trim(),
});

export type LoginItemDto = z.infer<typeof loginItemSchema>;
export type CardItemDto = z.infer<typeof cardItemSchema>;
export type IdentityItemDto = z.infer<typeof identityItemSchema>;
export type NoteItemDto = z.infer<typeof noteItemSchema>;
export type FolderDto = z.infer<typeof folderSchema>;
