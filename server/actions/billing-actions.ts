/**
 * Billing & Subscription Server Actions
 *
 * Handles Stripe checkout, subscription management, and billing portal access.
 */

"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/session";
import { getStripeClient } from "@/lib/stripe/client";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

const createCheckoutSessionSchema = z.object({
  tier: z.enum(["starter", "growth", "pro"]),
});

/**
 * Create Stripe Checkout Session
 * Called from client to initiate subscription purchase with 14-day trial
 */
export async function createCheckoutSession(
  data: z.infer<typeof createCheckoutSessionSchema>
) {
  const session = await requireRole(["owner"]);
  const validated = createCheckoutSessionSchema.parse(data);

  // Call the API route to create the session
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_APP_URL}/api/create-checkout-session`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ tier: validated.tier }),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    return { error: error.message || "Failed to create checkout session" };
  }

  const result = await response.json();
  return { success: true, data: result };
}

/**
 * Create Stripe Billing Portal Session
 * Allows users to manage subscriptions, payment methods, and view invoices
 */
export async function createPortalSession() {
  const session = await requireRole(["owner"]);
  const supabase = await createClient();
  const stripe = getStripeClient();

  // Get Stripe customer ID
  const { data: customer } = await (supabase
    .from("stripe_customers") as any)
    .select("stripe_customer_id")
    .eq("organization_id", session.user.organizationId)
    .single();

  if (!customer?.stripe_customer_id) {
    return { error: "No Stripe customer found. Please subscribe first." };
  }

  try {
    const portalSession = await stripe.billingPortal.sessions.create({
      customer: customer.stripe_customer_id,
      return_url: `${process.env.NEXT_PUBLIC_APP_URL}/${session.organization.slug}/settings`,
    });

    return { success: true, data: { url: portalSession.url } };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Failed to create portal session",
    };
  }
}

const upgradePlanSchema = z.object({
  tier: z.enum(["starter", "growth", "pro"]),
});

/**
 * Upgrade Subscription Plan
 * Immediately upgrades the subscription (prorated)
 */
export async function upgradePlan(data: z.infer<typeof upgradePlanSchema>) {
  const session = await requireRole(["owner"]);
  const validated = upgradePlanSchema.parse(data);
  const supabase = await createClient();
  const stripe = getStripeClient();

  // Get current subscription
  const { data: subData } = await (supabase
    .from("subscriptions") as any)
    .select("stripe_subscription_id")
    .eq("organization_id", session.user.organizationId)
    .eq("status", "active")
    .single();

  if (!subData?.stripe_subscription_id) {
    return { error: "No active subscription found" };
  }

  try {
    // Get the new price ID
    const priceIdMap = {
      starter: process.env.STRIPE_PRODUCT_STARTER!,
      growth: process.env.STRIPE_PRODUCT_GROWTH!,
      pro: process.env.STRIPE_PRODUCT_PRO!,
    };

    const newPriceId = priceIdMap[validated.tier];
    if (!newPriceId) {
      return { error: "Invalid tier or price ID not configured" };
    }

    // Get the subscription from Stripe
    const subscription = await stripe.subscriptions.retrieve(
      subData.stripe_subscription_id
    );

    // Update the subscription (Stripe handles proration automatically)
    await stripe.subscriptions.update(subData.stripe_subscription_id, {
      items: [
        {
          id: subscription.items.data[0].id,
          price: newPriceId,
        },
      ],
      proration_behavior: "create_prorations", // Create proration invoice
    });

    revalidatePath(`/${session.organization.slug}/settings`);
    return { success: true };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Failed to upgrade plan",
    };
  }
}

/**
 * Get Subscription Details
 * Fetches current subscription info from database
 */
export async function getSubscriptionDetails() {
  const session = await requireRole(["owner"]);
  const supabase = await createClient();

  const { data, error } = await (supabase
    .from("subscriptions") as any)
    .select("*")
    .eq("organization_id", session.user.organizationId)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  if (error) {
    return { error: error.message };
  }

  return { success: true, data };
}
