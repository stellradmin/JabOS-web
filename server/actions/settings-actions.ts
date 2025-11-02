/**
 * Settings Management Server Actions
 */

"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAuth, requireRole } from "@/lib/auth/session";
import { z } from "zod";

const updateProfileSchema = z.object({
  fullName: z.string().min(2).optional(),
  phone: z.string().optional(),
});

const updateNotificationSettingsSchema = z.object({
  emailNotifications: z.boolean(),
  classReminders: z.boolean(),
  sparringRequests: z.boolean(),
  announcements: z.boolean(),
  messages: z.boolean(),
});

const membershipPlanSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  priceCents: z.number().int().min(0),
  billingInterval: z.enum(["monthly", "quarterly", "annual", "lifetime"]),
  classCredits: z.number().int().min(0).nullable().optional(),
  allowsSparring: z.boolean().default(true),
  allowsOpenGym: z.boolean().default(true),
  priorityBooking: z.boolean().default(false),
  stripePriceId: z.string().optional(),
  stripeProductId: z.string().optional(),
  isFeatured: z.boolean().default(false),
});

export async function updateProfile(data: z.infer<typeof updateProfileSchema>) {
  const session = await requireAuth();
  const validated = updateProfileSchema.parse(data);
  const supabase = await createClient();

  const { error } = await (supabase.from("users") as any)
    .update({
      full_name: validated.fullName,
      phone: validated.phone,
    })
    .eq("id", session.user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/settings`);
  return { success: true };
}

export async function updateNotificationSettings(
  data: z.infer<typeof updateNotificationSettingsSchema>
) {
  const session = await requireAuth();
  const validated = updateNotificationSettingsSchema.parse(data);
  const supabase = await createClient();

  // Fetch current settings
  const { data: userData, error: fetchError } = await (supabase.from("users") as any)
    .select("settings")
    .eq("id", session.user.id)
    .single();

  if (fetchError) {
    return { error: fetchError.message };
  }

  // Merge notification settings with existing settings
  const currentSettings = (userData?.settings as Record<string, any>) || {};
  const updatedSettings = {
    ...currentSettings,
    notifications: {
      email_notifications: validated.emailNotifications,
      class_reminders: validated.classReminders,
      sparring_requests: validated.sparringRequests,
      announcements: validated.announcements,
      messages: validated.messages,
    },
  };

  // Update user settings
  const { error } = await (supabase.from("users") as any)
    .update({
      settings: updatedSettings,
    })
    .eq("id", session.user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/settings`);
  return { success: true };
}

// Membership Plan Management (Owner only)

export async function createMembershipPlan(
  data: z.infer<typeof membershipPlanSchema>
) {
  const session = await requireRole(["owner"]);
  const validated = membershipPlanSchema.parse(data);
  const supabase = await createClient();

  const { data: planData, error } = await (supabase.from("membership_plans") as any)
    .insert({
      organization_id: session.user.organizationId,
      name: validated.name,
      description: validated.description,
      price_cents: validated.priceCents,
      billing_interval: validated.billingInterval,
      class_credits: validated.classCredits,
      allows_sparring: validated.allowsSparring,
      allows_open_gym: validated.allowsOpenGym,
      priority_booking: validated.priorityBooking,
      stripe_price_id: validated.stripePriceId,
      stripe_product_id: validated.stripeProductId,
      is_featured: validated.isFeatured,
      is_active: true,
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/settings`);
  return { success: true, data: planData };
}

export async function updateMembershipPlan(
  planId: string,
  data: Partial<z.infer<typeof membershipPlanSchema>>
) {
  const session = await requireRole(["owner"]);
  const supabase = await createClient();

  const { error } = await (supabase.from("membership_plans") as any)
    .update({
      name: data.name,
      description: data.description,
      price_cents: data.priceCents,
      billing_interval: data.billingInterval,
      class_credits: data.classCredits,
      allows_sparring: data.allowsSparring,
      allows_open_gym: data.allowsOpenGym,
      priority_booking: data.priorityBooking,
      stripe_price_id: data.stripePriceId,
      stripe_product_id: data.stripeProductId,
      is_featured: data.isFeatured,
    })
    .eq("id", planId)
    .eq("organization_id", session.user.organizationId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/settings`);
  return { success: true };
}

export async function archiveMembershipPlan(planId: string) {
  const session = await requireRole(["owner"]);
  const supabase = await createClient();

  const { error } = await (supabase.from("membership_plans") as any)
    .update({ is_active: false })
    .eq("id", planId)
    .eq("organization_id", session.user.organizationId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/settings`);
  return { success: true };
}

export async function getMembershipPlans() {
  const session = await requireAuth();
  const supabase = await createClient();

  const { data, error } = await (supabase.from("membership_plans") as any)
    .select("*")
    .eq("organization_id", session.user.organizationId)
    .order("price_cents");

  if (error) {
    return { error: error.message };
  }

  return { success: true, data };
}

export async function getOrganizationStats() {
  const session = await requireRole(["owner", "coach"]);
  const supabase = await createClient();

  // Get various stats
  const [
    { count: totalMembers },
    { count: activeMembers },
    { count: upcomingClasses },
    { count: todayAttendance },
  ] = await Promise.all([
    (supabase
      .from("users") as any)
      .select("*", { count: "exact", head: true })
      .eq("organization_id", session.user.organizationId)
      .eq("role", "member"),
    (supabase
      .from("users") as any)
      .select("*", { count: "exact", head: true })
      .eq("organization_id", session.user.organizationId)
      .eq("role", "member")
      .eq("is_active", true),
    (supabase
      .from("class_instances") as any)
      .select("*", { count: "exact", head: true })
      .eq("organization_id", session.user.organizationId)
      .gte("start_time", new Date().toISOString())
      .eq("status", "scheduled"),
    (supabase
      .from("attendance") as any)
      .select("*", { count: "exact", head: true })
      .eq("organization_id", session.user.organizationId)
      .gte("check_in_time", new Date().toISOString().split("T")[0]),
  ]);

  return {
    success: true,
    data: {
      totalMembers: totalMembers || 0,
      activeMembers: activeMembers || 0,
      upcomingClasses: upcomingClasses || 0,
      todayAttendance: todayAttendance || 0,
    },
  };
}
