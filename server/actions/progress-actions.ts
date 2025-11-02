/**
 * Progress System Server Actions
 * XP awards, achievements, progress queries, and sparring approval
 */

"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAuth, requireRole } from "@/lib/auth/session";
import {
  awardXPSchema,
  type AwardXPInput,
  updateSparringApprovalSchema,
  type UpdateSparringApprovalInput,
  getMemberProgressSchema,
  getMemberAchievementsSchema,
  getXPTransactionsSchema,
  createAchievementSchema,
  type CreateAchievementInput,
  updateAchievementSchema,
  type UpdateAchievementInput,
  updateXPSettingsSchema,
  type UpdateXPSettingsInput,
} from "@/lib/validations/progress";
import { checkSparringEligibility } from "@/lib/sparring-eligibility";

// =============================================================================
// XP MANAGEMENT
// =============================================================================

/**
 * Award XP to a member (internal use + manual adjustments)
 */
export async function awardXP(input: AwardXPInput) {
  const session = await requireAuth();
  const supabase = await createClient();

  // Validate input
  const validated = awardXPSchema.parse(input);

  // For manual adjustments, require staff role
  if (validated.reason === "manual_adjustment") {
    await requireRole(["owner", "coach"]);
  }

  // Insert XP transaction (triggers will handle progress update)
  const { data, error } = await (supabase
    .from("xp_transactions") as any)
    .insert({
      organization_id: session.user.organizationId,
      member_id: validated.memberId,
      amount: validated.amount,
      reason: validated.reason,
      related_type: validated.relatedType,
      related_id: validated.relatedId,
      metadata: validated.metadata || {},
      created_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/progress`);
  return { success: true, data };
}

/**
 * Get member's progress (XP, level, rings, streak)
 */
export async function getMemberProgress(memberId?: string) {
  const session = await requireAuth();
  const supabase = await createClient();

  // If no memberId provided, use current user
  const targetMemberId = memberId || session.user.id;

  // Verify access (own profile or staff viewing member)
  if (targetMemberId !== session.user.id) {
    await requireRole(["owner", "coach"]);
  }

  // Fetch member progress
  const { data: progress, error: progressError } = await (supabase
    .from("member_progress") as any)
    .select("*")
    .eq("member_id", targetMemberId)
    .single();

  if (progressError) {
    return { error: progressError.message };
  }

  // Fetch member profile for streak info
  const { data: profile } = await (supabase
    .from("member_profiles") as any)
    .select("current_streak_days, total_classes_attended, total_workouts, total_sparring_sessions")
    .eq("user_id", targetMemberId)
    .single();

  return {
    success: true,
    data: {
      ...progress,
      streak_days: profile?.current_streak_days || 0,
      total_classes: profile?.total_classes_attended || 0,
      total_workouts: profile?.total_workouts || 0,
      total_sparring: profile?.total_sparring_sessions || 0,
    },
  };
}

/**
 * Get member's XP transaction history
 */
export async function getXPTransactions(memberId?: string, limit: number = 50) {
  const session = await requireAuth();
  const supabase = await createClient();

  const targetMemberId = memberId || session.user.id;

  // Verify access
  if (targetMemberId !== session.user.id) {
    await requireRole(["owner", "coach"]);
  }

  const { data, error } = await (supabase
    .from("xp_transactions") as any)
    .select("*")
    .eq("member_id", targetMemberId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    return { error: error.message };
  }

  return { success: true, data };
}

// =============================================================================
// ACHIEVEMENTS
// =============================================================================

/**
 * Get member's earned achievements
 */
export async function getMemberAchievements(memberId?: string) {
  const session = await requireAuth();
  const supabase = await createClient();

  const targetMemberId = memberId || session.user.id;

  // Verify access
  if (targetMemberId !== session.user.id) {
    await requireRole(["owner", "coach"]);
  }

  const { data, error } = await (supabase
    .from("member_achievements") as any)
    .select(
      `
      id,
      earned_at,
      achievements (
        id,
        name,
        description,
        icon,
        xp_reward
      )
    `
    )
    .eq("member_id", targetMemberId)
    .order("earned_at", { ascending: false });

  if (error) {
    return { error: error.message };
  }

  return { success: true, data };
}

/**
 * Get all achievements for organization
 */
export async function getOrganizationAchievements() {
  const session = await requireAuth();
  const supabase = await createClient();

  const { data, error } = await (supabase
    .from("achievements") as any)
    .select("*")
    .eq("organization_id", session.user.organizationId)
    .eq("is_active", true)
    .order("trigger_value", { ascending: true });

  if (error) {
    return { error: error.message };
  }

  return { success: true, data };
}

/**
 * Create new achievement (owner only)
 */
export async function createAchievement(input: CreateAchievementInput) {
  const session = await requireRole(["owner"]);
  const supabase = await createClient();

  const validated = createAchievementSchema.parse(input);

  const { data, error } = await (supabase
    .from("achievements") as any)
    .insert({
      organization_id: session.user.organizationId,
      name: validated.name,
      description: validated.description,
      icon: validated.icon,
      xp_reward: validated.xpReward,
      trigger_type: validated.triggerType,
      trigger_value: validated.triggerValue,
      is_active: validated.isActive,
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/settings/achievements`);
  return { success: true, data };
}

/**
 * Update achievement (owner only)
 */
export async function updateAchievement(input: UpdateAchievementInput) {
  const session = await requireRole(["owner"]);
  const supabase = await createClient();

  const validated = updateAchievementSchema.parse(input);
  const { achievementId, ...updates } = validated;

  const { data, error } = await (supabase
    .from("achievements") as any)
    .update(updates)
    .eq("id", achievementId)
    .eq("organization_id", session.user.organizationId)
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/settings/achievements`);
  return { success: true, data };
}

/**
 * Delete achievement (owner only)
 */
export async function deleteAchievement(achievementId: string) {
  const session = await requireRole(["owner"]);
  const supabase = await createClient();

  const { error } = await (supabase
    .from("achievements") as any)
    .delete()
    .eq("id", achievementId)
    .eq("organization_id", session.user.organizationId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/settings/achievements`);
  return { success: true };
}

// =============================================================================
// SPARRING APPROVAL
// =============================================================================

/**
 * Check sparring eligibility for a member
 */
export async function getSparringEligibility(memberId?: string) {
  const session = await requireAuth();

  const targetMemberId = memberId || session.user.id;

  // Verify access
  if (targetMemberId !== session.user.id) {
    await requireRole(["owner", "coach"]);
  }

  const result = await checkSparringEligibility(targetMemberId);

  return { success: true, data: result };
}

/**
 * Request sparring approval (member action)
 */
export async function requestSparringApproval(reason?: string) {
  const session = await requireAuth();
  const supabase = await createClient();

  // Check if already approved
  const { data: profile } = await (supabase
    .from("member_profiles") as any)
    .select("sparring_eligible")
    .eq("user_id", session.user.id)
    .single();

  if (profile?.sparring_eligible) {
    return { error: "You are already approved for sparring" };
  }

  // Create notification for coaches (implementation depends on notification system)
  // For now, we'll just log the request in metadata

  // Update profile to show request was made
  const { error } = await (supabase
    .from("member_profiles") as any)
    .update({
      sparring_approval_notes: reason || "Member requested sparring approval",
    })
    .eq("user_id", session.user.id);

  if (error) {
    return { error: error.message };
  }

  // TODO: Send notification to coaches

  revalidatePath(`/${session.organization.slug}/progress`);
  return { success: true, message: "Sparring approval request sent to coaches" };
}

/**
 * Approve or deny sparring for a member (coach action)
 */
export async function updateSparringApproval(input: UpdateSparringApprovalInput) {
  const session = await requireRole(["owner", "coach"]);
  const supabase = await createClient();

  const validated = updateSparringApprovalSchema.parse(input);

  // Update member profile
  const { error } = await (supabase
    .from("member_profiles") as any)
    .update({
      sparring_eligible: validated.approved,
      sparring_approved_by: validated.approved ? session.user.id : null,
      sparring_approved_at: validated.approved ? new Date().toISOString() : null,
      sparring_approval_notes: validated.notes || null,
    })
    .eq("user_id", validated.memberId)
    .eq("organization_id", session.user.organizationId);

  if (error) {
    return { error: error.message };
  }

  // TODO: Send notification to member

  revalidatePath(`/${session.organization.slug}/members`);
  revalidatePath(`/${session.organization.slug}/members/${validated.memberId}`);
  return {
    success: true,
    message: validated.approved
      ? "Member approved for sparring"
      : "Sparring approval revoked",
  };
}

// =============================================================================
// XP SETTINGS MANAGEMENT
// =============================================================================

/**
 * Get organization XP settings
 */
export async function getXPSettings() {
  const session = await requireAuth();
  const supabase = await createClient();

  const { data, error } = await (supabase
    .from("organizations") as any)
    .select("settings")
    .eq("id", session.user.organizationId)
    .single();

  if (error) {
    return { error: error.message };
  }

  return { success: true, data: data.settings?.xp_settings || null };
}

/**
 * Update XP settings (owner only)
 */
export async function updateXPSettings(input: UpdateXPSettingsInput) {
  const session = await requireRole(["owner"]);
  const supabase = await createClient();

  const validated = updateXPSettingsSchema.parse(input);

  // Get current settings
  const { data: org } = await (supabase
    .from("organizations") as any)
    .select("settings")
    .eq("id", session.user.organizationId)
    .single();

  // Merge new XP settings
  const updatedSettings = {
    ...(org?.settings || {}),
    xp_settings: validated.settings,
  };

  const { error } = await (supabase
    .from("organizations") as any)
    .update({ settings: updatedSettings })
    .eq("id", session.user.organizationId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/settings`);
  return { success: true, message: "XP settings updated successfully" };
}

// =============================================================================
// LEADERBOARD
// =============================================================================

/**
 * Get organization leaderboard
 */
export async function getLeaderboard(
  category: "xp" | "level" | "streak" | "classes" = "xp",
  limit: number = 10
) {
  const session = await requireAuth();
  const supabase = await createClient();

  let orderColumn = "total_xp";
  let selectQuery = `
    member_progress!inner (
      total_xp,
      current_level
    ),
    member_profiles (
      current_streak_days,
      total_classes_attended
    )
  `;

  // Build query based on category
  const { data, error } = await (supabase
    .from("users") as any)
    .select(
      `
      id,
      email,
      ${selectQuery}
    `
    )
    .eq("organization_id", session.user.organizationId)
    .eq("role", "member")
    .order(
      category === "xp" ? "member_progress.total_xp" :
      category === "level" ? "member_progress.current_level" :
      category === "streak" ? "member_profiles.current_streak_days" :
      "member_profiles.total_classes_attended",
      { ascending: false }
    )
    .limit(limit);

  if (error) {
    return { error: error.message };
  }

  return { success: true, data };
}
