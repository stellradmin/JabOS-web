/**
 * Timer Preset Validation Schemas
 */

import { z } from "zod";

export const createTimerPresetSchema = z.object({
  name: z.string().min(1, "Preset name is required").max(100, "Name must be less than 100 characters"),
  rounds: z.number().int().min(1, "At least 1 round is required").max(20, "Maximum 20 rounds"),
  roundDurationSeconds: z.number().int().min(30, "Round duration must be at least 30 seconds").max(600, "Round duration must be less than 10 minutes"),
  restDurationSeconds: z.number().int().min(0, "Rest duration cannot be negative").max(300, "Rest duration must be less than 5 minutes"),
  preparationSeconds: z.number().int().min(0).max(30).default(10),
  bellSound: z.enum(["default", "boxing_bell", "gong", "whistle", "buzzer"]).default("default"),
  isDefault: z.boolean().default(false),
}).refine(
  (data) => data.roundDurationSeconds > data.restDurationSeconds || data.restDurationSeconds === 0,
  {
    message: "Round duration should be longer than rest duration",
    path: ["roundDurationSeconds"],
  }
);

export const updateTimerPresetSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, "Preset name is required").max(100, "Name must be less than 100 characters").optional(),
  rounds: z.number().int().min(1, "At least 1 round is required").max(20, "Maximum 20 rounds").optional(),
  roundDurationSeconds: z.number().int().min(30, "Round duration must be at least 30 seconds").max(600, "Round duration must be less than 10 minutes").optional(),
  restDurationSeconds: z.number().int().min(0, "Rest duration cannot be negative").max(300, "Rest duration must be less than 5 minutes").optional(),
  preparationSeconds: z.number().int().min(0).max(30).optional(),
  bellSound: z.enum(["default", "boxing_bell", "gong", "whistle", "buzzer"]).optional(),
  isDefault: z.boolean().optional(),
});

export const deleteTimerPresetSchema = z.object({
  id: z.string().uuid(),
});

export const setDefaultTimerPresetSchema = z.object({
  id: z.string().uuid(),
});

export type CreateTimerPresetInput = z.infer<typeof createTimerPresetSchema>;
export type UpdateTimerPresetInput = z.infer<typeof updateTimerPresetSchema>;
export type DeleteTimerPresetInput = z.infer<typeof deleteTimerPresetSchema>;
export type SetDefaultTimerPresetInput = z.infer<typeof setDefaultTimerPresetSchema>;
