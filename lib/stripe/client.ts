/**
 * Stripe Client
 * Server-side Stripe instance
 */

import Stripe from "stripe";
import { env } from "@/lib/env";

// Singleton Stripe instance
let stripeInstance: Stripe | null = null;

export function getStripeClient(): Stripe {
  if (stripeInstance) {
    return stripeInstance;
  }

  stripeInstance = new Stripe(env.STRIPE_SECRET_KEY, {
    apiVersion: "2025-09-30.clover",
    typescript: true,
    appInfo: {
      name: "JabOS",
      version: "1.0.0",
    },
  });

  return stripeInstance;
}
