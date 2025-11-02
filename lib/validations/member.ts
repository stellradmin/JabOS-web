/**
 * Member Profile Validation Schemas
 */

import { z } from "zod";

export const inviteMemberSchema = z.object({
  email: z.string().email("Invalid email address"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  role: z.enum(["member", "coach", "owner"]).default("member"),
  sendInviteEmail: z.boolean().default(true),
});

export const updateMemberProfileSchema = z.object({
  userId: z.string().uuid(),
  firstName: z.string().min(1, "First name is required").optional(),
  lastName: z.string().min(1, "Last name is required").optional(),
  phoneNumber: z.string().optional(),
  emergencyContactName: z.string().optional(),
  emergencyContactPhone: z.string().optional(),
  dateOfBirth: z.string().datetime().optional(),
  weightClass: z.enum([
    "flyweight",
    "bantamweight",
    "featherweight",
    "lightweight",
    "welterweight",
    "middleweight",
    "light_heavyweight",
    "heavyweight",
    "super_heavyweight",
  ]).optional(),
  experienceLevel: z.enum([
    "beginner",
    "novice",
    "intermediate",
    "advanced",
    "professional",
  ]).optional(),
  goals: z.string().max(1000, "Goals must be less than 1000 characters").optional(),
  medicalNotes: z.string().max(1000, "Medical notes must be less than 1000 characters").optional(),
  beltRank: z.string().optional(),
});

export const updateMemberRoleSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(["member", "coach", "owner"]),
});

export const deactivateMemberSchema = z.object({
  userId: z.string().uuid(),
  reason: z.string().optional(),
});

export const reactivateMemberSchema = z.object({
  userId: z.string().uuid(),
});

export const uploadMemberAvatarSchema = z.object({
  userId: z.string().uuid(),
  file: z.instanceof(File).refine(
    (file) => file.size <= 5 * 1024 * 1024,
    "File size must be less than 5MB"
  ).refine(
    (file) => ["image/jpeg", "image/png", "image/webp"].includes(file.type),
    "File must be a JPEG, PNG, or WebP image"
  ),
});

export type InviteMemberInput = z.infer<typeof inviteMemberSchema>;
export type UpdateMemberProfileInput = z.infer<typeof updateMemberProfileSchema>;
export type UpdateMemberRoleInput = z.infer<typeof updateMemberRoleSchema>;
export type DeactivateMemberInput = z.infer<typeof deactivateMemberSchema>;
export type ReactivateMemberInput = z.infer<typeof reactivateMemberSchema>;
export type UploadMemberAvatarInput = z.infer<typeof uploadMemberAvatarSchema>;
