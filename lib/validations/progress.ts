/**
 * Progress System Validation Schemas
 * Zod schemas for XP, achievements, and progress-related operations
 */

import { z } from "zod";

// =============================================================================
// XP TRANSACTION SCHEMAS
// =============================================================================

export const awardXPSchema = z.object({
  memberId: z.string().uuid("Invalid member ID"),
  amount: z.number().int("XP must be a whole number").min(-10000).max(10000),
  reason: z.enum([
    "class_attendance",
    "workout_log",
    "sparring_complete",
    "streak_bonus",
    "milestone_10_classes",
    "milestone_25_classes",
    "milestone_50_classes",
    "milestone_100_classes",
    "first_sparring_match",
    "level_up",
    "manual_adjustment",
  ]),
  relatedType: z.enum(["attendance", "workout", "sparring", "achievement"]).optional(),
  relatedId: z.string().uuid().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export type AwardXPInput = z.infer<typeof awardXPSchema>;

// =============================================================================
// ACHIEVEMENT SCHEMAS
// =============================================================================

export const createAchievementSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name must be 100 characters or less"),
  description: z
    .string()
    .min(1, "Description is required")
    .max(500, "Description must be 500 characters or less"),
  icon: z.string().max(200).optional(),
  xpReward: z
    .number()
    .int("XP reward must be a whole number")
    .min(0, "XP reward cannot be negative")
    .max(10000, "XP reward must be 10,000 or less"),
  triggerType: z.enum([
    "class_count",
    "streak_days",
    "sparring_count",
    "level_reached",
    "workout_count",
    "ring_completion",
    "manual",
  ]),
  triggerValue: z.number().int("Trigger value must be a whole number").positive().optional(),
  isActive: z.boolean().default(true),
});

export type CreateAchievementInput = z.infer<typeof createAchievementSchema>;

export const updateAchievementSchema = z.object({
  achievementId: z.string().uuid("Invalid achievement ID"),
  name: z.string().min(1).max(100).optional(),
  description: z.string().min(1).max(500).optional(),
  icon: z.string().max(200).optional(),
  xpReward: z.number().int().min(0).max(10000).optional(),
  triggerValue: z.number().int().positive().optional(),
  isActive: z.boolean().optional(),
});

export type UpdateAchievementInput = z.infer<typeof updateAchievementSchema>;

// =============================================================================
// SPARRING APPROVAL SCHEMAS
// =============================================================================

export const updateSparringApprovalSchema = z.object({
  memberId: z.string().uuid("Invalid member ID"),
  approved: z.boolean(),
  notes: z.string().max(500, "Notes must be 500 characters or less").optional(),
});

export type UpdateSparringApprovalInput = z.infer<typeof updateSparringApprovalSchema>;

export const requestSparringApprovalSchema = z.object({
  reason: z.string().min(10, "Please provide a reason (at least 10 characters)").max(500).optional(),
});

export type RequestSparringApprovalInput = z.infer<typeof requestSparringApprovalSchema>;

// =============================================================================
// RING CONFIGURATION SCHEMAS
// =============================================================================

export const ringCategoryMappingSchema = z.object({
  strike: z.array(z.string()),
  defense: z.array(z.string()),
  sparring: z.array(z.string()),
  conditioning: z.array(z.string()),
});

export type RingCategoryMapping = z.infer<typeof ringCategoryMappingSchema>;

export const xpSettingsSchema = z.object({
  enabled: z.boolean(),
  ringCategories: ringCategoryMappingSchema,
  tierWeights: z.object({
    beginner: z.number().int().min(1).max(1000),
    intermediate: z.number().int().min(1).max(1000),
    advanced: z.number().int().min(1).max(1000),
    pro: z.number().int().min(1).max(1000),
  }),
  streakMultipliers: z.record(z.string(), z.number().min(1).max(10)),
  milestoneClasses: z.array(z.number().int().positive()),
  levelThresholds: z.array(z.number().int().min(0)),
  ringCompletionTarget: z.number().int().min(1).max(20),
  varietyBonusXP: z.number().int().min(0).max(100),
});

export type XPSettings = z.infer<typeof xpSettingsSchema>;

export const updateXPSettingsSchema = z.object({
  settings: xpSettingsSchema,
});

export type UpdateXPSettingsInput = z.infer<typeof updateXPSettingsSchema>;

// =============================================================================
// QUERY SCHEMAS
// =============================================================================

export const getMemberProgressSchema = z.object({
  memberId: z.string().uuid("Invalid member ID").optional(), // Optional: defaults to current user
});

export type GetMemberProgressInput = z.infer<typeof getMemberProgressSchema>;

export const getMemberAchievementsSchema = z.object({
  memberId: z.string().uuid("Invalid member ID").optional(),
  limit: z.number().int().positive().max(100).optional(),
  includeInactive: z.boolean().optional(),
});

export type GetMemberAchievementsInput = z.infer<typeof getMemberAchievementsSchema>;

export const getXPTransactionsSchema = z.object({
  memberId: z.string().uuid("Invalid member ID").optional(),
  limit: z.number().int().positive().max(100).default(50),
  offset: z.number().int().min(0).optional(),
  reason: z
    .enum([
      "class_attendance",
      "workout_log",
      "sparring_complete",
      "streak_bonus",
      "milestone_10_classes",
      "milestone_25_classes",
      "milestone_50_classes",
      "milestone_100_classes",
      "first_sparring_match",
      "level_up",
      "manual_adjustment",
    ])
    .optional(),
});

export type GetXPTransactionsInput = z.infer<typeof getXPTransactionsSchema>;

// =============================================================================
// LEADERBOARD SCHEMAS
// =============================================================================

export const getLeaderboardSchema = z.object({
  period: z.enum(["week", "month", "all_time"]).default("all_time"),
  limit: z.number().int().positive().max(100).default(10),
  category: z.enum(["xp", "level", "streak", "classes"]).default("xp"),
});

export type GetLeaderboardInput = z.infer<typeof getLeaderboardSchema>;

// =============================================================================
// UTILITY VALIDATION FUNCTIONS
// =============================================================================

/**
 * Validate XP amount is within acceptable range
 */
export function isValidXPAmount(amount: number): boolean {
  return Number.isInteger(amount) && amount >= -10000 && amount <= 10000 && amount !== 0;
}

/**
 * Validate achievement trigger configuration
 */
export function isValidAchievementTrigger(
  triggerType: string,
  triggerValue: number | undefined
): boolean {
  // Manual triggers don't need a value
  if (triggerType === "manual") {
    return true;
  }

  // Ring completion doesn't need a numeric value
  if (triggerType === "ring_completion") {
    return true;
  }

  // All other triggers require a positive integer value
  return triggerValue !== undefined && Number.isInteger(triggerValue) && triggerValue > 0;
}

/**
 * Validate ring category mapping (ensure no duplicates across categories)
 */
export function validateRingCategoryMapping(mapping: RingCategoryMapping): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  const allClassTypes = new Set<string>();

  // Check for duplicates across categories
  for (const [category, classTypes] of Object.entries(mapping)) {
    for (const classType of classTypes) {
      if (allClassTypes.has(classType)) {
        errors.push(`Class type "${classType}" is assigned to multiple ring categories`);
      }
      allClassTypes.add(classType);
    }
  }

  // Check each category has at least one class type
  for (const [category, classTypes] of Object.entries(mapping)) {
    if (classTypes.length === 0) {
      errors.push(`Ring category "${category}" must have at least one class type assigned`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validate level thresholds are in ascending order
 */
export function validateLevelThresholds(thresholds: number[]): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (thresholds.length < 2) {
    errors.push("Level thresholds must have at least 2 values");
    return { valid: false, errors };
  }

  if (thresholds[0] !== 0) {
    errors.push("First level threshold must be 0");
  }

  // Check ascending order
  for (let i = 1; i < thresholds.length; i++) {
    if (thresholds[i] <= thresholds[i - 1]) {
      errors.push(`Level thresholds must be in ascending order (issue at index ${i})`);
      break;
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
