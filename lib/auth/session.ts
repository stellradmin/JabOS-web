/**
 * Session Management Utilities
 */

import { createClient } from "@/lib/supabase/server";
import type {
  SubscriptionStatus,
  SubscriptionTier,
  UserRole,
  UserSession,
} from "@/types";

export async function getSession(): Promise<UserSession | null> {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  // Get user profile with organization
  const { data: userProfile, error: profileError } = await supabase
    .from("users")
    .select(
      `
      id,
      email,
      full_name,
      role,
      organization_id,
      organizations (
        id,
        name,
        slug,
        subscription_tier,
        subscription_status
      )
    `
    )
    .eq("id", user.id)
    .single();

  const profile = userProfile as any;
  if (profileError || !profile || !profile.organizations) {
    return null;
  }

  const org = Array.isArray(profile.organizations)
    ? profile.organizations[0]
    : profile.organizations;

  const role = profile.role as UserRole;
  const subscriptionTier = org.subscription_tier as SubscriptionTier;
  const subscriptionStatus = org.subscription_status as SubscriptionStatus;

  return {
    user: {
      id: profile.id,
      email: profile.email,
      fullName: profile.full_name || "",
      role,
      organizationId: profile.organization_id!,
    },
    organization: {
      id: org.id,
      name: org.name,
      slug: org.slug,
      subscriptionTier,
      subscriptionStatus,
    },
  };
}

export async function requireAuth(): Promise<UserSession> {
  const session = await getSession();

  if (!session) {
    throw new Error("Unauthorized");
  }

  return session;
}

export async function requireRole(
  allowedRoles: Array<"owner" | "coach" | "member">
): Promise<UserSession> {
  const session = await requireAuth();

  if (!allowedRoles.includes(session.user.role)) {
    throw new Error("Forbidden: Insufficient permissions");
  }

  return session;
}
