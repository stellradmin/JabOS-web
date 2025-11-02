/**
 * Stripe Configuration
 * Pricing tiers and product definitions
 */

import { env } from "@/lib/env";

export const STRIPE_CONFIG = {
  // Pricing tiers for JabOS platform subscriptions
  TIERS: {
    STARTER: {
      id: "starter",
      name: "Starter",
      price: 9900, // $99.00 in cents
      interval: "month" as const,
      features: [
        "Up to 50 members",
        "Unlimited classes",
        "Schedule & booking",
        "Round timer",
        "Member directory",
        "Basic attendance",
        "Email support",
      ],
      limits: {
        maxMembers: 50,
        maxCoaches: 3,
      },
    },
    GROWTH: {
      id: "growth",
      name: "Growth",
      price: 17900, // $179.00 in cents
      interval: "month" as const,
      features: [
        "Up to 150 members",
        "Everything in Starter",
        "Workout logging",
        "Sparring matchmaker",
        "Internal messaging",
        "Announcements",
        "QR code check-in",
        "Priority support",
      ],
      limits: {
        maxMembers: 150,
        maxCoaches: 10,
      },
    },
    PRO: {
      id: "pro",
      name: "Pro",
      price: 27900, // $279.00 in cents
      interval: "month" as const,
      features: [
        "Unlimited members",
        "Everything in Growth",
        "Payment processing",
        "Membership plans",
        "Analytics dashboard",
        "Form check videos",
        "Marketing automation",
        "API access",
        "Dedicated onboarding",
      ],
      limits: {
        maxMembers: null, // unlimited
        maxCoaches: null, // unlimited
      },
    },
  },

  // Trial period
  TRIAL_DAYS: 14,

  // Webhook events to handle
  WEBHOOK_EVENTS: [
    "checkout.session.completed",
    "customer.subscription.created",
    "customer.subscription.updated",
    "customer.subscription.deleted",
    "invoice.payment_succeeded",
    "invoice.payment_failed",
  ],
} as const;

export function getProductIdByTier(tier: "starter" | "growth" | "pro"): string {
  switch (tier) {
    case "starter":
      return env.STRIPE_PRODUCT_STARTER || "";
    case "growth":
      return env.STRIPE_PRODUCT_GROWTH || "";
    case "pro":
      return env.STRIPE_PRODUCT_PRO || "";
    default:
      throw new Error(`Unknown tier: ${tier}`);
  }
}

export function getTierConfig(tier: "starter" | "growth" | "pro") {
  return STRIPE_CONFIG.TIERS[tier.toUpperCase() as keyof typeof STRIPE_CONFIG.TIERS];
}
