/**
 * Attendance Tracking Server Actions
 */

"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { XPEngine, parseOrgXPSettings } from "@/lib/xp-engine";
import type { ExperienceLevel } from "@/types";

/**
 * Award XP for class attendance
 */
async function awardAttendanceXP(
  supabase: any,
  userId: string,
  organizationId: string,
  classInstanceId: string,
  attendanceId: string
) {
  try {
    // Fetch class details
    const { data: classInstance } = await supabase
      .from("class_instances")
      .select(
        `
        id,
        classes (
          title,
          class_type,
          difficulty_level
        )
      `
      )
      .eq("id", classInstanceId)
      .single();

    if (!classInstance) return;

    // Fetch member profile and progress
    const { data: memberData } = await supabase
      .from("users")
      .select(
        `
        id,
        member_profiles (
          experience_level,
          current_streak_days,
          total_classes_attended
        ),
        member_progress (
          weekly_ring_progress
        )
      `
      )
      .eq("id", userId)
      .single();

    if (!memberData) return;

    // Fetch organization XP settings
    const { data: orgData } = await supabase
      .from("organizations")
      .select("settings")
      .eq("id", organizationId)
      .single();

    const orgSettings = parseOrgXPSettings(orgData?.settings || {});

    // Calculate XP
    const classData = classInstance.classes;
    const profile = memberData.member_profiles;
    const progress = memberData.member_progress;

    const xpAward = XPEngine.calculateClassXP({
      className: classData.title,
      classType: classData.class_type,
      tier: (classData.difficulty_level || profile?.experience_level || "beginner") as ExperienceLevel,
      orgSettings,
      currentStreak: profile?.current_streak_days || 0,
      weeklyRingProgress: progress?.weekly_ring_progress || {
        strike: 0,
        defense: 0,
        sparring: 0,
        conditioning: 0,
      },
      totalClasses: profile?.total_classes_attended || 0,
    });

    // Insert XP transaction (triggers will handle progress update)
    await supabase.from("xp_transactions").insert({
      organization_id: organizationId,
      member_id: userId,
      amount: xpAward.amount,
      reason: "class_attendance",
      related_type: "attendance",
      related_id: attendanceId,
      metadata: xpAward.metadata,
    });
  } catch (err) {
    // Log error but don't fail the check-in
    console.error("Error awarding XP for attendance:", err);
  }
}

export async function checkInMember(
  userId: string,
  classInstanceId?: string,
  method: string = "manual"
) {
  const session = await requireRole(["owner", "coach"]);
  const supabase = await createClient();

  const { data, error } = await (supabase
    .from("attendance") as any)
    .insert({
      user_id: userId,
      organization_id: session.user.organizationId,
      class_instance_id: classInstanceId,
      check_in_time: new Date().toISOString(),
      method,
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  // If this is for a class, update booking status
  if (classInstanceId) {
    await (supabase
      .from("bookings") as any)
      .update({
        status: "attended",
        checked_in_at: new Date().toISOString(),
      })
      .eq("user_id", userId)
      .eq("class_instance_id", classInstanceId)
      .eq("status", "confirmed");

    // Award XP for class attendance
    await awardAttendanceXP(
      supabase,
      userId,
      session.user.organizationId,
      classInstanceId,
      data.id
    );
  }

  revalidatePath(`/${session.organization.slug}/attendance`);
  revalidatePath(`/${session.organization.slug}/progress`);
  return { success: true, data };
}

export async function checkOutMember(attendanceId: string) {
  const session = await requireRole(["owner", "coach"]);
  const supabase = await createClient();

  const { error } = await (supabase
    .from("attendance") as any)
    .update({
      check_out_time: new Date().toISOString(),
    })
    .eq("id", attendanceId)
    .eq("organization_id", session.user.organizationId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/attendance`);
  return { success: true };
}

export async function bulkCheckIn(
  userIds: string[],
  classInstanceId?: string,
  method: string = "manual"
) {
  const session = await requireRole(["owner", "coach"]);
  const supabase = await createClient();

  const attendanceRecords = userIds.map((userId) => ({
    user_id: userId,
    organization_id: session.user.organizationId,
    class_instance_id: classInstanceId,
    check_in_time: new Date().toISOString(),
    method,
  }));

  const { data: insertedAttendance, error } = await (supabase
    .from("attendance") as any)
    .insert(attendanceRecords)
    .select();

  if (error) {
    return { error: error.message };
  }

  // Update booking statuses if for a class
  if (classInstanceId) {
    await (supabase
      .from("bookings") as any)
      .update({
        status: "attended",
        checked_in_at: new Date().toISOString(),
      })
      .in("user_id", userIds)
      .eq("class_instance_id", classInstanceId)
      .eq("status", "confirmed");

    // Award XP for each member
    if (insertedAttendance && Array.isArray(insertedAttendance)) {
      await Promise.all(
        insertedAttendance.map((attendance: any) =>
          awardAttendanceXP(
            supabase,
            attendance.user_id,
            session.user.organizationId,
            classInstanceId,
            attendance.id
          )
        )
      );
    }
  }

  revalidatePath(`/${session.organization.slug}/attendance`);
  revalidatePath(`/${session.organization.slug}/progress`);
  return { success: true };
}

export async function getAttendanceHistory(
  userId: string,
  limit: number = 30
) {
  const session = await requireRole(["owner", "coach", "member"]);
  const supabase = await createClient();

  // Members can only view their own history
  if (session.user.role === "member" && userId !== session.user.id) {
    return { error: "Unauthorized" };
  }

  const { data, error } = await supabase
    .from("attendance")
    .select(
      `
      id,
      check_in_time,
      check_out_time,
      method,
      class_instances (
        id,
        classes (
          title,
          class_type
        )
      )
    `
    )
    .eq("user_id", userId)
    .order("check_in_time", { ascending: false })
    .limit(limit);

  if (error) {
    return { error: error.message };
  }

  return { success: true, data };
}

export async function markAttendanceFromBooking(classInstanceId: string) {
  const session = await requireRole(["owner", "coach"]);
  const supabase = await createClient();

  // Get all confirmed bookings for this class
  const { data: bookings, error: bookingsError } = await (supabase
    .from("bookings") as any)
    .select("user_id")
    .eq("class_instance_id", classInstanceId)
    .eq("status", "confirmed");

  if (bookingsError || !bookings) {
    return { error: "Failed to fetch bookings" };
  }

  // Create attendance records
  const attendanceRecords = bookings.map((booking: any) => ({
    user_id: booking.user_id,
    organization_id: session.user.organizationId,
    class_instance_id: classInstanceId,
    check_in_time: new Date().toISOString(),
    method: "manual",
  }));

  const { data: insertedAttendance, error: attendanceError } = await (supabase
    .from("attendance") as any)
    .insert(attendanceRecords)
    .select();

  if (attendanceError) {
    return { error: attendanceError.message };
  }

  // Update all bookings to attended
  await (supabase
    .from("bookings") as any)
    .update({
      status: "attended",
      checked_in_at: new Date().toISOString(),
    })
    .eq("class_instance_id", classInstanceId)
    .eq("status", "confirmed");

  // Award XP for each member
  if (insertedAttendance && Array.isArray(insertedAttendance)) {
    await Promise.all(
      insertedAttendance.map((attendance: any) =>
        awardAttendanceXP(
          supabase,
          attendance.user_id,
          session.user.organizationId,
          classInstanceId,
          attendance.id
        )
      )
    );
  }

  revalidatePath(`/${session.organization.slug}/attendance`);
  revalidatePath(`/${session.organization.slug}/progress`);
  return { success: true };
}

export async function getActiveCheckIns() {
  const session = await requireRole(["owner", "coach"]);
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("attendance")
    .select(
      `
      id,
      check_in_time,
      users (
        id,
        full_name,
        avatar_url
      )
    `
    )
    .eq("organization_id", session.user.organizationId)
    .is("check_out_time", null)
    .order("check_in_time", { ascending: false });

  if (error) {
    return { error: error.message };
  }

  return { success: true, data };
}
