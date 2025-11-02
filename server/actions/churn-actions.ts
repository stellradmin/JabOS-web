/**
 * Churn Rescue Server Actions
 * Automated member retention and engagement tracking
 */

"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { sendEmail } from "@/lib/email/client";
import { logServerActionError } from "@/lib/logger";

/**
 * Calculate risk scores for all members in organization
 * Called manually or via cron job
 */
export async function calculateRiskScores() {
  const session = await requireRole(["owner", "coach"]);
  const supabase = await createClient();

  try {
    // Fetch organization churn settings
    const { data: orgData } = await supabase
      .from("organizations")
      .select("settings")
      .eq("id", session.user.organizationId)
      .single();

    const churnSettings = orgData?.settings?.churn || {
      risk_threshold_days: 7,
      high_risk_days: 14,
      medium_risk_days: 7,
    };

    // Get all active members with their last activity
    const { data: members } = await supabase.from("member_profiles")
      .select(
        `
        user_id,
        total_workouts,
        total_classes_attended,
        total_sparring_sessions,
        current_streak_days,
        last_activity_date,
        created_at,
        users (
          email,
          full_name
        )
      `
      )
      .eq("organization_id", session.user.organizationId);

    if (!members) {
      return { error: "Failed to fetch members" };
    }

    let updatedCount = 0;
    let highRiskCount = 0;

    for (const member of members) {
      const daysSinceLastActivity = member.last_activity_date
        ? Math.floor(
            (Date.now() - new Date(member.last_activity_date).getTime()) /
              (1000 * 60 * 60 * 24)
          )
        : 999;

      // Calculate engagement score (0-100)
      const daysSinceMemberJoined = Math.floor(
        (Date.now() - new Date(member.created_at).getTime()) /
          (1000 * 60 * 60 * 24)
      );
      const expectedVisits = Math.max(1, Math.floor(daysSinceMemberJoined / 7)); // Expect ~1 visit per week
      const actualVisits =
        (member.total_workouts || 0) +
        (member.total_classes_attended || 0) +
        (member.total_sparring_sessions || 0);
      const engagementScore = Math.min(
        100,
        Math.floor((actualVisits / expectedVisits) * 100)
      );

      // Calculate attendance drop rate (compare last 30 days vs previous 30 days)
      const { data: recentAttendance } = await supabase
        .from("attendance")
        .select("checked_in_at")
        .eq("member_id", member.user_id)
        .gte(
          "checked_in_at",
          new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
        );

      const { data: previousAttendance } = await supabase
        .from("attendance")
        .select("checked_in_at")
        .eq("member_id", member.user_id)
        .gte(
          "checked_in_at",
          new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString()
        )
        .lt(
          "checked_in_at",
          new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
        );

      const recentCount = recentAttendance?.length || 0;
      const previousCount = previousAttendance?.length || 0;
      const attendanceDropRate =
        previousCount > 0
          ? ((previousCount - recentCount) / previousCount) * 100
          : 0;

      // Calculate overall risk score (0-100)
      let riskScore = 0;

      // Days inactive (max 40 points)
      if (daysSinceLastActivity >= churnSettings.high_risk_days) {
        riskScore += 40;
      } else if (daysSinceLastActivity >= churnSettings.medium_risk_days) {
        riskScore += 25;
      } else if (daysSinceLastActivity >= churnSettings.risk_threshold_days) {
        riskScore += 15;
      }

      // Attendance drop (max 30 points)
      if (attendanceDropRate > 50) {
        riskScore += 30;
      } else if (attendanceDropRate > 25) {
        riskScore += 20;
      } else if (attendanceDropRate > 0) {
        riskScore += 10;
      }

      // Low engagement (max 30 points)
      if (engagementScore < 30) {
        riskScore += 30;
      } else if (engagementScore < 50) {
        riskScore += 20;
      } else if (engagementScore < 70) {
        riskScore += 10;
      }

      // Determine risk band
      let riskBand: "low" | "medium" | "high";
      if (riskScore >= 70) {
        riskBand = "high";
        highRiskCount++;
      } else if (riskScore >= 40) {
        riskBand = "medium";
      } else {
        riskBand = "low";
      }

      // Calculate expected next visit based on average frequency
      const avgDaysBetweenVisits =
        actualVisits > 1 ? daysSinceMemberJoined / actualVisits : 7;
      const nextExpectedVisit = new Date(
        new Date(member.last_activity_date || Date.now()).getTime() +
          avgDaysBetweenVisits * 24 * 60 * 60 * 1000
      );

      // Upsert risk score
      await supabase.from("member_risk_scores").upsert(
        {
          member_id: member.user_id,
          organization_id: session.user.organizationId,
          calculated_date: new Date().toISOString().split('T')[0], // DATE format YYYY-MM-DD
          risk_score: riskScore,
          risk_band: riskBand,
          contributing_factors: [],
          days_since_last_activity: daysSinceLastActivity,
          attendance_drop_rate: attendanceDropRate,
          engagement_score: engagementScore,
          next_expected_visit: nextExpectedVisit.toISOString(),
          calculated_at: new Date().toISOString(),
        },
        { onConflict: "member_id,calculated_date" }
      );

      updatedCount++;
    }

    revalidatePath(`/${session.organization.slug}/churn`);
    return {
      success: true,
      data: { updated: updatedCount, highRiskCount },
    };
  } catch (error) {
    logServerActionError(error, "calculateRiskScores", session.user.id, {
      organizationId: session.user.organizationId,
    });
    return { error: "Failed to calculate risk scores" };
  }
}

/**
 * Get at-risk members with optional filtering
 */
export async function getAtRiskMembers(riskBand?: "low" | "medium" | "high") {
  const session = await requireRole(["owner", "coach"]);
  const supabase = await createClient();

  let query = supabase.from("member_risk_scores")
    .select(
      `
      *,
      users (
        id,
        email,
        full_name,
        avatar_url,
        member_profiles (
          experience_level,
          weight_class,
          total_classes_attended,
          total_sparring_sessions,
          current_streak_days
        )
      )
    `
    )
    .eq("organization_id", session.user.organizationId)
    .order("risk_score", { ascending: false });

  if (riskBand) {
    query = query.eq("risk_band", riskBand);
  }

  const { data, error } = await query;

  if (error) {
    return { error: error.message };
  }

  return { success: true, data };
}

/**
 * Create intervention for at-risk member
 */
export async function createIntervention(
  memberId: string,
  interventionType: "automated_nudge" | "coach_message" | "phone_call" | "email" | "in_person_conversation",
  message: string,
  scheduledFor?: string
) {
  const session = await requireRole(["owner", "coach"]);
  const supabase = await createClient();

  const { data: intervention, error } = await supabase
    .from("churn_interventions")
    .insert({
      organization_id: session.user.organizationId,
      member_id: memberId,
      intervention_type: interventionType,
      message,
      scheduled_for: scheduledFor || new Date().toISOString(),
      status: scheduledFor ? "pending" : "pending",
      triggered_by: session.user.id,
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  // If immediate (not scheduled), queue the nudge
  if (!scheduledFor) {
    await queueNudge(memberId, interventionType, message, intervention.id);
  }

  revalidatePath(`/${session.organization.slug}/churn`);
  return { success: true, data: intervention };
}

/**
 * Queue nudge for delivery
 */
async function queueNudge(
  memberId: string,
  nudgeType: string,
  messageContent: string,
  interventionId?: string
) {
  const supabase = await createClient();

  // Fetch member details
  const { data: member } = await supabase.from("users")
    .select("email, full_name, member_profiles (organization_id)")
    .eq("id", memberId)
    .single();

  if (!member) return;

  await supabase.from("nudge_queue").insert({
    organization_id: member.member_profiles.organization_id,
    member_id: memberId,
    nudge_type: nudgeType,
    message_body: messageContent,
    template_id: 'custom', // Default template ID for manual nudges
    scheduled_for: new Date().toISOString(),
    scheduled_send_at: new Date().toISOString(),
    status: "scheduled",
    intervention_id: interventionId,
  });

  // If email nudge, send immediately
  if (nudgeType === "email") {
    try {
      await sendEmail({
        to: member.email,
        subject: "We Miss You at the Gym!",
        html: messageContent,
      });

      // Mark as sent
      await supabase.from("nudge_queue")
        .update({
          status: "sent",
          sent_at: new Date().toISOString(),
        })
        .eq("member_id", memberId)
        .eq("nudge_type", nudgeType)
        .eq("status", "scheduled");
    } catch (error) {
      console.error("Failed to send nudge email:", error);
      // Mark as failed
      await supabase.from("nudge_queue")
        .update({
          status: "failed",
        })
        .eq("member_id", memberId)
        .eq("nudge_type", nudgeType)
        .eq("status", "scheduled");
    }
  }
}

/**
 * Get nudge queue
 */
export async function getNudgeQueue(status?: "scheduled" | "sent" | "canceled" | "failed") {
  const session = await requireRole(["owner", "coach"]);
  const supabase = await createClient();

  let query = supabase.from("nudge_queue")
    .select(
      `
      *,
      users (
        id,
        email,
        full_name,
        avatar_url
      )
    `
    )
    .eq("organization_id", session.user.organizationId)
    .order("scheduled_for", { ascending: true });

  if (status) {
    query = query.eq("status", status);
  }

  const { data, error } = await query;

  if (error) {
    return { error: error.message };
  }

  return { success: true, data };
}

/**
 * Get intervention history for member
 */
export async function getInterventionHistory(memberId: string) {
  const session = await requireRole(["owner", "coach"]);
  const supabase = await createClient();

  const { data, error } = await supabase.from("churn_interventions")
    .select("*")
    .eq("member_id", memberId)
    .eq("organization_id", session.user.organizationId)
    .order("created_at", { ascending: false });

  if (error) {
    return { error: error.message };
  }

  return { success: true, data };
}

/**
 * Mark member as safe (override risk score)
 */
export async function markMemberSafe(memberId: string, notes?: string) {
  const session = await requireRole(["owner", "coach"]);
  const supabase = await createClient();

  const { error } = await supabase.from("member_risk_scores")
    .update({
      risk_band: "low",
      risk_score: 0,
      notes,
    })
    .eq("member_id", memberId)
    .eq("organization_id", session.user.organizationId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/churn`);
  return { success: true };
}

/**
 * Get churn analytics for dashboard
 */
export async function getChurnAnalytics() {
  const session = await requireRole(["owner", "coach"]);
  const supabase = await createClient();

  // Get risk distribution
  const { data: riskDistribution } = await supabase
    .from("member_risk_scores")
    .select("risk_band")
    .eq("organization_id", session.user.organizationId);

  const distribution = {
    high: riskDistribution?.filter((r) => r.risk_band === "high").length ||
      0,
    medium:
      riskDistribution?.filter((r) => r.risk_band === "medium").length ||
      0,
    low: riskDistribution?.filter((r) => r.risk_band === "low").length ||
      0,
  };

  // Get interventions this week
  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const { data: interventionsThisWeek } = await supabase
    .from("churn_interventions")
    .select("id, status")
    .eq("organization_id", session.user.organizationId)
    .gte("created_at", oneWeekAgo.toISOString());

  // Calculate churn rate (members who haven't visited in 30+ days / total members)
  const { data: totalMembers } = await supabase
    .from("member_profiles")
    .select("user_id")
    .eq("organization_id", session.user.organizationId);

  const { data: inactiveMembers } = await supabase
    .from("member_risk_scores")
    .select("member_id")
    .eq("organization_id", session.user.organizationId)
    .gte("days_since_last_activity", 30);

  const churnRate =
    totalMembers && inactiveMembers
      ? (inactiveMembers.length / totalMembers.length) * 100
      : 0;

  return {
    success: true,
    data: {
      riskDistribution: distribution,
      interventionsThisWeek: interventionsThisWeek?.length || 0,
      churnRate: Math.round(churnRate * 10) / 10, // Round to 1 decimal
      totalAtRisk: distribution.high + distribution.medium,
    },
  };
}
