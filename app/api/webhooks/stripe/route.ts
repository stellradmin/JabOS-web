/**
 * Stripe Webhook Handler
 * Processes Stripe events (subscriptions, payments, etc.)
 */

import { headers } from "next/headers";
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getStripeClient } from "@/lib/stripe/client";
import { createServiceClient } from "@/lib/supabase/service";
import { sendEmail } from "@/lib/email/client";
import { paymentFailedEmail } from "@/lib/email/templates";
import { logApiError, logger } from "@/lib/logger";
import { env } from "@/lib/env";

const stripe = getStripeClient();
const supabase = createServiceClient();

export async function POST(request: Request) {
  const body = await request.text();
  const headersList = await headers();
  const signature = headersList.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "Missing stripe-signature header" },
      { status: 400 }
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    logApiError(err, "/api/webhooks/stripe", {
      message: "Webhook signature verification failed",
    });
    return NextResponse.json(
      { error: "Invalid signature" },
      { status: 400 }
    );
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
        await handleCheckoutSessionCompleted(event.data.object as Stripe.Checkout.Session);
        break;

      case "customer.subscription.created":
      case "customer.subscription.updated":
        await handleSubscriptionUpdate(event.data.object as Stripe.Subscription);
        break;

      case "customer.subscription.deleted":
        await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;

      case "invoice.payment_succeeded":
        await handleInvoicePaymentSucceeded(event.data.object as Stripe.Invoice);
        break;

      case "invoice.payment_failed":
        await handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);
        break;

      default:
        logger.info(`Unhandled Stripe event type`, { eventType: event.type });
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    logApiError(error, "/api/webhooks/stripe", {
      message: "Error processing webhook",
      eventType: event.type,
    });
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}

async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
  const organizationId = session.metadata?.organizationId;
  if (!organizationId) return;

  // Update organization with Stripe customer ID
  await (supabase
    .from("organizations") as any)
    .update({
      stripe_customer_id: session.customer as string,
    })
    .eq("id", organizationId);

  // Create stripe_customers record
  await (supabase.from("stripe_customers") as any).upsert({
    organization_id: organizationId,
    stripe_customer_id: session.customer as string,
  });
}

async function handleSubscriptionUpdate(subscription: Stripe.Subscription) {
  const organizationId = subscription.metadata?.organizationId;
  if (!organizationId) return;

  const tier = subscription.metadata?.tier || "starter";

  // Update subscription in database
  const sub = subscription as any;
  await (supabase.from("subscriptions") as any).upsert({
    organization_id: organizationId,
    stripe_subscription_id: subscription.id,
    stripe_customer_id: subscription.customer as string,
    tier,
    status: subscription.status,
    amount_cents: subscription.items.data[0]?.price.unit_amount || 0,
    currency: subscription.currency,
    interval: subscription.items.data[0]?.price.recurring?.interval || "month",
    current_period_start: new Date(sub.current_period_start * 1000).toISOString(),
    current_period_end: new Date(sub.current_period_end * 1000).toISOString(),
    trial_start: sub.trial_start
      ? new Date(sub.trial_start * 1000).toISOString()
      : null,
    trial_end: sub.trial_end
      ? new Date(sub.trial_end * 1000).toISOString()
      : null,
    canceled_at: sub.canceled_at
      ? new Date(sub.canceled_at * 1000).toISOString()
      : null,
  });

  // Update organization status
  await (supabase
    .from("organizations") as any)
    .update({
      subscription_tier: tier,
      subscription_status: subscription.status,
      stripe_subscription_id: subscription.id,
    })
    .eq("id", organizationId);
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const organizationId = subscription.metadata?.organizationId;
  if (!organizationId) return;

  // Update subscription status
  await (supabase
    .from("subscriptions") as any)
    .update({
      status: "canceled",
      ended_at: new Date().toISOString(),
    })
    .eq("stripe_subscription_id", subscription.id);

  // Update organization
  await (supabase
    .from("organizations") as any)
    .update({
      subscription_status: "canceled",
    })
    .eq("id", organizationId);
}

async function handleInvoicePaymentSucceeded(invoice: Stripe.Invoice) {
  const organizationId = invoice.metadata?.organizationId;
  if (!organizationId) return;

  // Record successful invoice
  await (supabase.from("invoices") as any).upsert({
    organization_id: organizationId,
    stripe_invoice_id: invoice.id,
    stripe_customer_id: invoice.customer as string,
    amount_due: invoice.amount_due,
    amount_paid: invoice.amount_paid,
    currency: invoice.currency,
    status: invoice.status,
    invoice_date: new Date(invoice.created * 1000).toISOString(),
    due_date: invoice.due_date ? new Date(invoice.due_date * 1000).toISOString() : null,
    paid_at: new Date().toISOString(),
    invoice_pdf: invoice.invoice_pdf,
    hosted_invoice_url: invoice.hosted_invoice_url,
  });
}

async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
  const organizationId = invoice.metadata?.organizationId;
  if (!organizationId) return;

  // Mark organization as past_due
  await (supabase
    .from("organizations") as any)
    .update({
      subscription_status: "past_due",
    })
    .eq("id", organizationId);

  // Fetch organization and owner details
  const { data: org } = await (supabase
    .from("organizations") as any)
    .select("name, email")
    .eq("id", organizationId)
    .single();

  const { data: owner } = await (supabase
    .from("users") as any)
    .select("email, full_name")
    .eq("organization_id", organizationId)
    .eq("role", "owner")
    .single();

  if (!org || !owner) return;

  // Get payment method details for the email
  const paymentMethod = invoice.default_payment_method
    ? await stripe.paymentMethods.retrieve(invoice.default_payment_method as string)
    : null;

  // Calculate next retry date (Stripe typically retries 3-4 times over 2-3 weeks)
  const nextRetryDate = new Date();
  nextRetryDate.setDate(nextRetryDate.getDate() + 3);

  try {
    await sendEmail({
      to: owner.email,
      subject: `Payment Failed for ${org.name}`,
      html: paymentFailedEmail({
        ownerName: owner.full_name,
        gymName: org.name,
        amount: `$${(invoice.amount_due / 100).toFixed(2)}`,
        invoiceUrl: invoice.hosted_invoice_url || `${env.NEXT_PUBLIC_APP_URL}/settings/billing`,
        lastFour: paymentMethod?.card?.last4 || "****",
        nextRetry: nextRetryDate.toLocaleDateString("en-US", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
      }),
    });
  } catch (emailError) {
    // Log error but don't fail the webhook processing
    logApiError(emailError, "/api/webhooks/stripe", {
      message: "Failed to send payment failure email",
      organizationId,
      ownerEmail: owner.email,
    });
  }
}
