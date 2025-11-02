import { z } from "zod";

/**
 * Validation schema for creating an intervention
 */
export const createInterventionSchema = z.object({
  memberId: z.string().uuid("Invalid member ID format"),
  interventionType: z.enum([
    "automated_nudge",
    "coach_message",
    "phone_call",
    "email",
    "in_person_conversation",
  ]),
  message: z
    .string()
    .min(10, "Message must be at least 10 characters")
    .max(1000, "Message must not exceed 1000 characters"),
  scheduledFor: z
    .string()
    .datetime("Invalid datetime format")
    .optional(),
});

export type CreateInterventionInput = z.infer<typeof createInterventionSchema>;

/**
 * Validation schema for marking a member as safe
 */
export const markMemberSafeSchema = z.object({
  memberId: z.string().uuid("Invalid member ID format"),
  notes: z
    .string()
    .max(500, "Notes must not exceed 500 characters")
    .optional(),
});

export type MarkMemberSafeInput = z.infer<typeof markMemberSafeSchema>;

/**
 * Validation schema for filtering at-risk members
 */
export const filterAtRiskMembersSchema = z.object({
  riskBand: z.enum(["low", "medium", "high"]).optional(),
});

export type FilterAtRiskMembersInput = z.infer<
  typeof filterAtRiskMembersSchema
>;

/**
 * Validation schema for nudge queue filtering
 */
export const filterNudgeQueueSchema = z.object({
  status: z.enum(["scheduled", "sent", "canceled", "failed"]).optional(),
});

export type FilterNudgeQueueInput = z.infer<typeof filterNudgeQueueSchema>;

/**
 * Validation schema for nudge template selection
 */
export const nudgeTemplateSchema = z.enum([
  "streak_break",
  "inactivity_7d",
  "inactivity_14d",
  "ring_almost_complete",
  "subscription_expiring",
  "comeback_offer",
  "missing_favorite_class",
]);

export type NudgeTemplate = z.infer<typeof nudgeTemplateSchema>;

/**
 * Validation schema for risk score calculation settings
 */
export const churnSettingsSchema = z.object({
  risk_threshold_days: z
    .number()
    .int()
    .min(1, "Must be at least 1 day")
    .max(30, "Must not exceed 30 days")
    .default(7),
  medium_risk_days: z
    .number()
    .int()
    .min(1, "Must be at least 1 day")
    .max(30, "Must not exceed 30 days")
    .default(7),
  high_risk_days: z
    .number()
    .int()
    .min(1, "Must be at least 1 day")
    .max(60, "Must not exceed 60 days")
    .default(14),
});

export type ChurnSettings = z.infer<typeof churnSettingsSchema>;

/**
 * Intervention templates for common scenarios
 */
export const INTERVENTION_TEMPLATES = {
  streak_break: {
    subject: "Don't Break Your Streak!",
    body: `Hi {member_name},

We noticed you haven't been in for {days_since_visit} days and you're so close to keeping your streak alive!

Your progress has been amazing - don't let it slip away now. We'd love to see you back on the mats.

Schedule your next class today and keep the momentum going!

See you soon,
{gym_name} Team`,
  },
  inactivity_7d: {
    subject: "We Miss You at the Gym!",
    body: `Hi {member_name},

It's been a week since we've seen you. Everything okay?

We're here to help you reach your fitness goals, and consistency is key. Even a short session can make a big difference.

Your next class is waiting for you. Let's get back on track!

Best,
{gym_name} Team`,
  },
  inactivity_14d: {
    subject: "Let's Get You Back on Track",
    body: `Hi {member_name},

We haven't seen you in a couple of weeks, and we wanted to check in. Life gets busy - we get it!

Your gym family misses you, and we're here to support your fitness journey. Would you like to schedule a catch-up session with one of our coaches?

Reply to this email or stop by anytime. We're here for you!

Cheers,
{gym_name} Team`,
  },
  comeback_offer: {
    subject: "Special Comeback Offer Just for You",
    body: `Hi {member_name},

We noticed it's been a while since your last visit. We'd love to welcome you back with a special offer!

Book a class this week and bring a friend for free. It's a great way to ease back into your routine with some extra motivation.

Click here to schedule: {booking_link}

Can't wait to see you!
{gym_name} Team`,
  },
  missing_favorite_class: {
    subject: "Your Favorite Class Is Coming Up!",
    body: `Hi {member_name},

We noticed you haven't attended {favorite_class} in a while, and there's a session coming up on {next_class_date}!

This used to be your go-to class. Come back and feel that energy again!

Reserve your spot: {booking_link}

See you there!
{gym_name} Team`,
  },
} as const;

/**
 * Helper function to personalize intervention template
 */
export function personalizeTemplate(
  template: keyof typeof INTERVENTION_TEMPLATES,
  data: {
    member_name: string;
    days_since_visit?: number;
    gym_name: string;
    favorite_class?: string;
    next_class_date?: string;
    booking_link?: string;
  }
): { subject: string; body: string } {
  const { subject, body } = INTERVENTION_TEMPLATES[template];

  const personalizedSubject = subject.replace(
    /{(\w+)}/g,
    (_, key) => data[key as keyof typeof data]?.toString() || ""
  );

  const personalizedBody = body.replace(
    /{(\w+)}/g,
    (_, key) => data[key as keyof typeof data]?.toString() || ""
  );

  return {
    subject: personalizedSubject,
    body: personalizedBody,
  };
}
