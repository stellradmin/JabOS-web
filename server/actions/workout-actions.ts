/**
 * Workout and Timer Preset Server Actions
 */

"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAuth, requireRole } from "@/lib/auth/session";
import {
  createWorkoutLogSchema,
  createTimerPresetSchema,
  type CreateWorkoutLogInput,
  type CreateTimerPresetInput,
} from "@/lib/validations/workout";
import { XPEngine, parseOrgXPSettings } from "@/lib/xp-engine";

/**
 * Award XP for workout log
 */
async function awardWorkoutXP(
  supabase: any,
  userId: string,
  organizationId: string,
  workoutType: string,
  durationMinutes: number,
  intensityLevel: string | undefined,
  workoutId: string
) {
  try {
    // Fetch organization XP settings
    const { data: orgData } = await supabase
      .from("organizations")
      .select("settings")
      .eq("id", organizationId)
      .single();

    const orgSettings = parseOrgXPSettings(orgData?.settings || {});

    // Calculate XP for workout
    const xpAward = XPEngine.calculateWorkoutXP({
      workoutType,
      durationMinutes,
      intensityLevel,
      orgSettings,
    });

    // Insert XP transaction (triggers will handle progress update)
    await supabase.from("xp_transactions").insert({
      organization_id: organizationId,
      member_id: userId,
      amount: xpAward.amount,
      reason: "workout_log",
      related_type: "workout",
      related_id: workoutId,
      metadata: xpAward.metadata,
    });
  } catch (err) {
    // Log error but don't fail the workout log creation
    console.error("Error awarding XP for workout:", err);
  }
}

export async function createWorkoutLog(data: CreateWorkoutLogInput) {
  const session = await requireAuth();
  const validated = createWorkoutLogSchema.parse(data);
  const supabase = await createClient();

  const { data: workoutData, error } = await (supabase.from("workout_logs") as any)
    .insert({
      user_id: session.user.id,
      organization_id: session.user.organizationId,
      workout_type: validated.workoutType,
      duration_minutes: validated.durationMinutes,
      rounds: validated.rounds,
      timer_preset_id: validated.timerPresetId,
      class_instance_id: validated.classInstanceId,
      notes: validated.notes,
      rating: validated.rating,
      intensity_level: validated.intensityLevel,
      logged_at: validated.loggedAt || new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  // Award XP for workout
  await awardWorkoutXP(
    supabase,
    session.user.id,
    session.user.organizationId,
    validated.workoutType,
    validated.durationMinutes,
    validated.intensityLevel,
    workoutData.id
  );

  revalidatePath(`/${session.organization.slug}/workouts`);
  revalidatePath(`/${session.organization.slug}/progress`);
  return { success: true, data: workoutData };
}

export async function updateWorkoutLog(
  workoutId: string,
  data: Partial<CreateWorkoutLogInput>
) {
  const session = await requireAuth();
  const supabase = await createClient();

  const { error } = await (supabase.from("workout_logs") as any)
    .update({
      workout_type: data.workoutType,
      duration_minutes: data.durationMinutes,
      rounds: data.rounds,
      notes: data.notes,
      rating: data.rating,
      intensity_level: data.intensityLevel,
    })
    .eq("id", workoutId)
    .eq("user_id", session.user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/workouts`);
  return { success: true };
}

export async function deleteWorkoutLog(workoutId: string) {
  const session = await requireAuth();
  const supabase = await createClient();

  const { error } = await (supabase.from("workout_logs") as any)
    .delete()
    .eq("id", workoutId)
    .eq("user_id", session.user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/workouts`);
  return { success: true };
}

export async function getWorkoutHistory(userId?: string, limit: number = 30) {
  const session = await requireAuth();
  const supabase = await createClient();

  const targetUserId = userId || session.user.id;

  // Members can only view their own workouts
  if (session.user.role === "member" && targetUserId !== session.user.id) {
    return { error: "Unauthorized" };
  }

  const { data, error } = await (supabase.from("workout_logs") as any)
    .select(
      `
      id,
      workout_type,
      duration_minutes,
      rounds,
      rating,
      notes,
      intensity_level,
      logged_at,
      class_instances (
        id,
        classes (
          title
        )
      )
    `
    )
    .eq("user_id", targetUserId)
    .order("logged_at", { ascending: false })
    .limit(limit);

  if (error) {
    return { error: error.message };
  }

  return { success: true, data };
}

// Timer Preset Actions

export async function createTimerPreset(data: CreateTimerPresetInput) {
  const session = await requireAuth();
  const validated = createTimerPresetSchema.parse(data);
  const supabase = await createClient();

  // If setting as default, unset other defaults
  if (validated.isDefault) {
    await (supabase.from("timer_presets") as any)
      .update({ is_default: false })
      .eq("organization_id", session.user.organizationId)
      .eq("is_default", true);
  }

  const { data: presetData, error } = await (supabase.from("timer_presets") as any)
    .insert({
      organization_id: session.user.organizationId,
      name: validated.name,
      description: validated.description,
      rounds: validated.rounds,
      round_duration_seconds: validated.roundDurationSeconds,
      rest_duration_seconds: validated.restDurationSeconds,
      warning_seconds: validated.warningSeconds,
      is_default: validated.isDefault,
      is_public: validated.isPublic,
      created_by: session.user.id,
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/timer`);
  return { success: true, data: presetData };
}

export async function updateTimerPreset(
  presetId: string,
  data: Partial<CreateTimerPresetInput>
) {
  const session = await requireAuth();
  const supabase = await createClient();

  // If setting as default, unset other defaults
  if (data.isDefault) {
    await (supabase.from("timer_presets") as any)
      .update({ is_default: false })
      .eq("organization_id", session.user.organizationId)
      .eq("is_default", true);
  }

  const { error } = await (supabase.from("timer_presets") as any)
    .update({
      name: data.name,
      description: data.description,
      rounds: data.rounds,
      round_duration_seconds: data.roundDurationSeconds,
      rest_duration_seconds: data.restDurationSeconds,
      warning_seconds: data.warningSeconds,
      is_default: data.isDefault,
      is_public: data.isPublic,
    })
    .eq("id", presetId)
    .eq("organization_id", session.user.organizationId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/timer`);
  return { success: true };
}

export async function deleteTimerPreset(presetId: string) {
  const session = await requireAuth();
  const supabase = await createClient();

  const { error } = await (supabase.from("timer_presets") as any)
    .delete()
    .eq("id", presetId)
    .eq("organization_id", session.user.organizationId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/timer`);
  return { success: true };
}

export async function setDefaultTimerPreset(presetId: string) {
  const session = await requireRole(["owner", "coach"]);
  const supabase = await createClient();

  // Unset all defaults
  await (supabase.from("timer_presets") as any)
    .update({ is_default: false })
    .eq("organization_id", session.user.organizationId);

  // Set new default
  const { error } = await (supabase.from("timer_presets") as any)
    .update({ is_default: true })
    .eq("id", presetId)
    .eq("organization_id", session.user.organizationId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/timer`);
  return { success: true };
}

export async function getTimerPresets() {
  const session = await requireAuth();
  const supabase = await createClient();

  const { data, error } = await (supabase.from("timer_presets") as any)
    .select("*")
    .eq("organization_id", session.user.organizationId)
    .or(`is_public.eq.true,created_by.eq.${session.user.id}`)
    .order("is_default", { ascending: false })
    .order("name");

  if (error) {
    return { error: error.message };
  }

  return { success: true, data };
}
