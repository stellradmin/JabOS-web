/**
 * Workout and Timer Validation Schemas
 */

import { z } from "zod";

export const createWorkoutLogSchema = z.object({
  workoutType: z.enum([
    "shadowbox",
    "heavy_bag",
    "speed_bag",
    "double_end_bag",
    "sparring",
    "mitt_work",
    "conditioning",
    "technique",
    "jump_rope",
    "strength_training",
    "cardio",
    "other",
  ]),
  durationMinutes: z.number().int().min(1).max(480),
  rounds: z.number().int().min(1).max(50).optional(),
  timerPresetId: z.string().uuid().optional(),
  notes: z.string().max(5000).optional(),
  rating: z.number().int().min(1).max(10).optional(),
  classInstanceId: z.string().uuid().optional(),
  intensityLevel: z.enum(["light", "moderate", "vigorous"]).optional(),
  loggedAt: z.string().datetime().optional(),
});

export const createTimerPresetSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().optional(),
  rounds: z.number().int().min(1).max(50),
  roundDurationSeconds: z.number().int().min(30).max(600),
  restDurationSeconds: z.number().int().min(0).max(300),
  warningSeconds: z.number().int().min(0).max(60).default(10),
  isDefault: z.boolean().default(false),
  isPublic: z.boolean().default(false),
});

export const createSparringMatchSchema = z.object({
  member2Id: z.string().uuid(),
  scheduledAt: z.string().datetime().optional(),
  durationMinutes: z.number().int().min(5).max(60).default(15),
  rounds: z.number().int().min(1).max(12).optional(),
  roundDurationMinutes: z.number().int().min(1).max(5).default(3),
  isLightSparring: z.boolean().default(true),
  notes: z.string().max(1000).optional(),
});

export type CreateWorkoutLogInput = z.infer<typeof createWorkoutLogSchema>;
export type CreateTimerPresetInput = z.infer<typeof createTimerPresetSchema>;
export type CreateSparringMatchInput = z.infer<typeof createSparringMatchSchema>;
