/**
 * Stripe Checkout Session Creation API
 *
 * Creates a Stripe Checkout session for JabOS platform subscriptions.
 * All plans include a 14-day free trial.
 */

import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getStripeClient } from "@/lib/stripe/client";
import { createClient } from "@/lib/supabase/server";

const PRICE_IDS = {
  starter: process.env.STRIPE_PRODUCT_STARTER!,
  growth: process.env.STRIPE_PRODUCT_GROWTH!,
  pro: process.env.STRIPE_PRODUCT_PRO!,
};

export async function POST(req: NextRequest) {
  try {
    // Authenticate user
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Only owners can manage subscriptions
    if (session.user.role !== "owner") {
      return NextResponse.json(
        { error: "Only organization owners can manage subscriptions" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { tier } = body;

    if (!tier || !["starter", "growth", "pro"].includes(tier)) {
      return NextResponse.json(
        { error: "Invalid tier. Must be starter, growth, or pro" },
        { status: 400 }
      );
    }

    const priceId = PRICE_IDS[tier as keyof typeof PRICE_IDS];
    if (!priceId) {
      return NextResponse.json(
        { error: `Price ID not configured for tier: ${tier}` },
        { status: 500 }
      );
    }

    const stripe = getStripeClient();
    const supabase = await createClient();

    // Get or create Stripe customer
    let customerId: string;

    const { data: existingCustomer } = await (supabase
      .from("stripe_customers") as any)
      .select("stripe_customer_id")
      .eq("organization_id", session.user.organizationId)
      .single();

    if (existingCustomer?.stripe_customer_id) {
      customerId = existingCustomer.stripe_customer_id;
    } else {
      // Create new Stripe customer
      const customer = await stripe.customers.create({
        email: session.user.email,
        metadata: {
          organization_id: session.user.organizationId,
          organization_name: session.organization.name,
        },
      });

      customerId = customer.id;

      // Store customer in database
      await (supabase
        .from("stripe_customers") as any)
        .insert({
          organization_id: session.user.organizationId,
          stripe_customer_id: customerId,
        });
    }

    // Create Stripe Checkout session with 14-day free trial
    const checkoutSession = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      subscription_data: {
        trial_period_days: 14, // 14-day free trial
        metadata: {
          organization_id: session.user.organizationId,
          tier,
        },
      },
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/${session.organization.slug}/settings?checkout=success`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/${session.organization.slug}/settings?checkout=cancelled`,
      metadata: {
        organization_id: session.user.organizationId,
        tier,
      },
    });

    return NextResponse.json({
      sessionId: checkoutSession.id,
      url: checkoutSession.url,
    });
  } catch (error) {
    console.error("Checkout session creation error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to create checkout session",
      },
      { status: 500 }
    );
  }
}
