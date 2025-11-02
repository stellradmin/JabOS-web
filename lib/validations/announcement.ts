/**
 * Announcement Validation Schemas
 */

import { z } from "zod";

export const createAnnouncementSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  content: z.string().min(10, "Content must be at least 10 characters"),
  priority: z.enum(["low", "normal", "high", "urgent"]).default("normal"),
  targetAudience: z.enum(["all", "members", "coaches", "owners"]).default("all"),
  isPinned: z.boolean().default(false),
  expiresAt: z.string().datetime().optional(),
});

export const updateAnnouncementSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(3, "Title must be at least 3 characters").optional(),
  content: z.string().min(10, "Content must be at least 10 characters").optional(),
  priority: z.enum(["low", "normal", "high", "urgent"]).optional(),
  targetAudience: z.enum(["all", "members", "coaches", "owners"]).optional(),
  isPinned: z.boolean().optional(),
  expiresAt: z.string().datetime().optional(),
});

export const pinAnnouncementSchema = z.object({
  announcementId: z.string().uuid(),
  isPinned: z.boolean(),
});

export const deleteAnnouncementSchema = z.object({
  announcementId: z.string().uuid(),
});

export type CreateAnnouncementInput = z.infer<typeof createAnnouncementSchema>;
export type UpdateAnnouncementInput = z.infer<typeof updateAnnouncementSchema>;
export type PinAnnouncementInput = z.infer<typeof pinAnnouncementSchema>;
export type DeleteAnnouncementInput = z.infer<typeof deleteAnnouncementSchema>;
