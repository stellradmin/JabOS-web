/**
 * Sparring Match Server Actions
 */

"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAuth } from "@/lib/auth/session";
import { sendEmail } from "@/lib/email/client";
import { sparringRequestEmail } from "@/lib/email/templates";
import { logServerActionError } from "@/lib/logger";
import {
  createSparringMatchSchema,
  type CreateSparringMatchInput,
} from "@/lib/validations/workout";
import { XPEngine, parseOrgXPSettings } from "@/lib/xp-engine";

/**
 * Award XP for completed sparring match (to both members)
 */
async function awardSparringXP(
  supabase: any,
  organizationId: string,
  member1Id: string,
  member2Id: string,
  matchId: string,
  rounds: number,
  isLightSparring: boolean
) {
  try {
    // Fetch organization XP settings
    const { data: orgData } = await supabase
      .from("organizations")
      .select("settings")
      .eq("id", organizationId)
      .single();

    const orgSettings = parseOrgXPSettings(orgData?.settings || {});

    // Calculate XP for sparring
    const xpAward = XPEngine.calculateSparringXP({
      rounds,
      isLightSparring,
      orgSettings,
    });

    // Award XP to both members
    const xpTransactions = [
      {
        organization_id: organizationId,
        member_id: member1Id,
        amount: xpAward.amount,
        reason: "sparring_complete",
        related_type: "sparring" as const,
        related_id: matchId,
        metadata: xpAward.metadata,
      },
      {
        organization_id: organizationId,
        member_id: member2Id,
        amount: xpAward.amount,
        reason: "sparring_complete",
        related_type: "sparring" as const,
        related_id: matchId,
        metadata: xpAward.metadata,
      },
    ];

    await supabase.from("xp_transactions").insert(xpTransactions);

    // Check if this is first sparring session for each member and award achievement
    for (const memberId of [member1Id, member2Id]) {
      const { data: profile } = await supabase
        .from("member_profiles")
        .select("total_sparring_sessions")
        .eq("user_id", memberId)
        .single();

      // If this is their first sparring session (will be 1 after the trigger updates it)
      if (profile && profile.total_sparring_sessions === 1) {
        // Check if "First Spar" achievement exists and award it
        const { data: achievement } = await supabase
          .from("achievements")
          .select("id, xp_reward")
          .eq("organization_id", organizationId)
          .eq("trigger_type", "sparring_count")
          .eq("trigger_value", 1)
          .eq("is_active", true)
          .single();

        if (achievement) {
          // Check if member already has this achievement
          const { data: existingAchievement } = await supabase
            .from("member_achievements")
            .select("id")
            .eq("member_id", memberId)
            .eq("achievement_id", achievement.id)
            .single();

          if (!existingAchievement) {
            // Award the achievement
            await supabase.from("member_achievements").insert({
              member_id: memberId,
              organization_id: organizationId,
              achievement_id: achievement.id,
            });

            // Award bonus XP if configured
            if (achievement.xp_reward > 0) {
              await supabase.from("xp_transactions").insert({
                organization_id: organizationId,
                member_id: memberId,
                amount: achievement.xp_reward,
                reason: "first_sparring_match",
                related_type: "achievement",
                related_id: achievement.id,
                metadata: { achievement_name: "First Spar" },
              });
            }
          }
        }
      }
    }
  } catch (err) {
    // Log error but don't fail the sparring match completion
    console.error("Error awarding XP for sparring:", err);
  }
}

export async function proposeSparringMatch(data: CreateSparringMatchInput) {
  const session = await requireAuth();
  const validated = createSparringMatchSchema.parse(data);
  const supabase = await createClient();

  const { data: matchData, error } = await (supabase.from("sparring_matches") as any)
    .insert({
      organization_id: session.user.organizationId,
      member_1_id: session.user.id,
      member_2_id: validated.member2Id,
      scheduled_at: validated.scheduledAt,
      duration_minutes: validated.durationMinutes,
      rounds: validated.rounds,
      round_duration_minutes: validated.roundDurationMinutes,
      is_light_sparring: validated.isLightSparring,
      notes: validated.notes,
      status: "proposed",
      proposed_by: session.user.id,
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  // Fetch member_2 details for notification
  const { data: member2, error: member2Error } = await (supabase.from("users") as any)
    .select(
      `
      id,
      email,
      full_name,
      member_profiles (
        experience_level,
        weight_class
      )
    `
    )
    .eq("id", validated.member2Id)
    .single();

  if (!member2Error && member2) {
    // Get requester's profile details
    const { data: requesterProfile } = await (supabase.from("member_profiles") as any)
      .select("experience_level, weight_class")
      .eq("user_id", session.user.id)
      .single();

    // Send sparring request notification
    try {
      await sendEmail({
        to: member2.email,
        subject: `New Sparring Request from ${session.user.fullName}`,
        html: sparringRequestEmail({
          recipientName: member2.full_name,
          requesterName: session.user.fullName,
          requesterExperience:
            requesterProfile?.experience_level || "Not specified",
          requesterWeightClass:
            requesterProfile?.weight_class || "Not specified",
          preferredDate: validated.scheduledAt
            ? new Date(validated.scheduledAt).toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })
            : "To be determined",
          notes: validated.notes || "",
          viewUrl: `${process.env.NEXT_PUBLIC_APP_URL}/${session.organization.slug}/sparring`,
          gymName: session.organization.name,
        }),
      });
    } catch (emailError) {
      // Log error but don't fail the entire operation
      logServerActionError(emailError, "proposeSparringMatch:sendNotification", session.user.id, {
        member2Id: validated.member2Id,
        organizationId: session.user.organizationId,
      });
    }
  }

  revalidatePath(`/${session.organization.slug}/sparring`);
  return { success: true, data: matchData };
}

export async function acceptSparringMatch(matchId: string) {
  const session = await requireAuth();
  const supabase = await createClient();

  const { error } = await (supabase.from("sparring_matches") as any)
    .update({
      status: "confirmed",
      confirmed_at: new Date().toISOString(),
    })
    .eq("id", matchId)
    .or(`member_1_id.eq.${session.user.id},member_2_id.eq.${session.user.id}`);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/sparring`);
  return { success: true };
}

export async function declineSparringMatch(matchId: string, reason?: string) {
  const session = await requireAuth();
  const supabase = await createClient();

  const { error } = await (supabase.from("sparring_matches") as any)
    .update({
      status: "canceled",
      canceled_at: new Date().toISOString(),
      cancellation_reason: reason,
    })
    .eq("id", matchId)
    .or(`member_1_id.eq.${session.user.id},member_2_id.eq.${session.user.id}`);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/sparring`);
  return { success: true };
}

export async function completeSparringMatch(
  matchId: string,
  feedback: string
) {
  const session = await requireAuth();
  const supabase = await createClient();

  // Get the match to determine which feedback field to update
  const { data: match, error: fetchError } = await (supabase.from("sparring_matches") as any)
    .select("member_1_id, member_2_id, rounds, is_light_sparring")
    .eq("id", matchId)
    .single();

  if (fetchError || !match) {
    return { error: "Match not found" };
  }

  const updateData: {
    status?: string;
    completed_at?: string;
    member_1_feedback?: string;
    member_2_feedback?: string;
  } = {
    status: "completed",
    completed_at: new Date().toISOString(),
  };

  if (match.member_1_id === session.user.id) {
    updateData.member_1_feedback = feedback;
  } else {
    updateData.member_2_feedback = feedback;
  }

  const { error } = await (supabase.from("sparring_matches") as any)
    .update(updateData)
    .eq("id", matchId);

  if (error) {
    return { error: error.message };
  }

  // Award XP to both members
  await awardSparringXP(
    supabase,
    session.user.organizationId,
    match.member_1_id,
    match.member_2_id,
    matchId,
    match.rounds || 3, // Default to 3 rounds if not specified
    match.is_light_sparring || false
  );

  revalidatePath(`/${session.organization.slug}/sparring`);
  revalidatePath(`/${session.organization.slug}/progress`);
  return { success: true };
}

export async function cancelSparringMatch(matchId: string, reason: string) {
  const session = await requireAuth();
  const supabase = await createClient();

  const { error } = await (supabase.from("sparring_matches") as any)
    .update({
      status: "canceled",
      canceled_at: new Date().toISOString(),
      cancellation_reason: reason,
    })
    .eq("id", matchId)
    .or(`member_1_id.eq.${session.user.id},member_2_id.eq.${session.user.id}`);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/sparring`);
  return { success: true };
}

export async function getSparringMatches(status?: string) {
  const session = await requireAuth();
  const supabase = await createClient();

  let query = (supabase
    .from("sparring_matches") as any)
    .select(
      `
      *,
      member_1:users!sparring_matches_member_1_id_fkey (
        id,
        full_name,
        avatar_url,
        member_profiles (
          experience_level,
          weight_class
        )
      ),
      member_2:users!sparring_matches_member_2_id_fkey (
        id,
        full_name,
        avatar_url,
        member_profiles (
          experience_level,
          weight_class
        )
      )
    `
    )
    .eq("organization_id", session.user.organizationId)
    .or(`member_1_id.eq.${session.user.id},member_2_id.eq.${session.user.id}`);

  if (status) {
    query = query.eq("status", status);
  }

  const { data, error } = await query.order("scheduled_at", {
    ascending: false,
  });

  if (error) {
    return { error: error.message };
  }

  return { success: true, data };
}

export async function getAvailableSparringPartners(
  experienceLevel?: string,
  weightClass?: string
) {
  const session = await requireAuth();
  const supabase = await createClient();

  let query = (supabase
    .from("member_profiles") as any)
    .select(
      `
      *,
      users (
        id,
        full_name,
        avatar_url,
        role
      )
    `
    )
    .eq("organization_id", session.user.organizationId)
    .eq("looking_for_sparring", true)
    .neq("user_id", session.user.id); // Exclude self

  if (experienceLevel) {
    query = query.eq("experience_level", experienceLevel);
  }

  if (weightClass) {
    query = query.eq("weight_class", weightClass);
  }

  const { data, error } = await query;

  if (error) {
    return { error: error.message };
  }

  return { success: true, data };
}
