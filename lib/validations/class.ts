/**
 * Class and Booking Validation Schemas
 */

import { z } from "zod";

export const createClassSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().optional(),
  classType: z.enum([
    "technique",
    "sparring",
    "conditioning",
    "open_gym",
    "beginners",
    "advanced",
    "private",
  ]),
  coachId: z.string().uuid().optional(),
  maxCapacity: z.number().int().min(1).max(100).optional().default(20),
  durationMinutes: z.number().int().min(15).max(240).optional().default(60),
  isRecurring: z.boolean().optional().default(false),
  recurrenceRule: z.string().optional(),
});

export const createClassInstanceSchema = z.object({
  classId: z.string().uuid(),
  startTime: z.string().datetime(),
  endTime: z.string().datetime(),
  coachId: z.string().uuid().optional(),
  maxCapacity: z.number().int().min(1).max(100).optional(),
  notes: z.string().optional(),
}).refine((data) => new Date(data.endTime) > new Date(data.startTime), {
  message: "End time must be after start time",
  path: ["endTime"],
});

export const createBookingSchema = z.object({
  classInstanceId: z.string().uuid(),
  userId: z.string().uuid().optional(), // Optional - defaults to current user
});

export const cancelBookingSchema = z.object({
  bookingId: z.string().uuid(),
  cancellationReason: z.string().optional(),
});

export type CreateClassInput = z.infer<typeof createClassSchema>;
export type CreateClassInstanceInput = z.infer<typeof createClassInstanceSchema>;
export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type CancelBookingInput = z.infer<typeof cancelBookingSchema>;
