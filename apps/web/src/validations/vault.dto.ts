import { z } from "zod";

export const loginItemSchema = z.object({
  title: z.string().min(1, "Title is required").max(128).trim(),
  username: z.string().min(1, "Username is required").max(256).trim(),
  password: z.string().min(1, "Password is required").max(512),
  url: z.string().max(2048).url({ message: "Invalid URL" }).optional().or(z.literal("")),
  notes: z.string().max(2000).optional(),
});

export const noteItemSchema = z.object({
  title: z.string().min(1, "Title is required").max(128).trim(),
  text: z.string().min(1, "Note text is required").max(5000),
});

export const folderSchema = z.object({
  name: z.string().min(1, "Folder name is required").max(64).trim(),
});

export type LoginItemDto = z.infer<typeof loginItemSchema>;
export type NoteItemDto = z.infer<typeof noteItemSchema>;
export type FolderDto = z.infer<typeof folderSchema>;
