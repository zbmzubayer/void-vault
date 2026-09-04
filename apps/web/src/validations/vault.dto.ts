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

export const noteItemSchema = z.object({
  title: z.string().min(1, "Title is required").max(128).trim(),
  text: z.string().max(5000).optional(),
});

export const folderSchema = z.object({
  name: z.string().min(1, "Folder name is required").max(64).trim(),
});

export type LoginItemDto = z.infer<typeof loginItemSchema>;
export type NoteItemDto = z.infer<typeof noteItemSchema>;
export type FolderDto = z.infer<typeof folderSchema>;
