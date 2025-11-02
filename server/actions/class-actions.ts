/**
 * Class and Booking Server Actions
 */

"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import {
  createClassSchema,
  createClassInstanceSchema,
  createBookingSchema,
  type CreateClassInput,
  type CreateClassInstanceInput,
  type CreateBookingInput,
} from "@/lib/validations/class";

export async function createClass(data: CreateClassInput) {
  const session = await requireRole(["owner", "coach"]);
  const validated = createClassSchema.parse(data);
  const supabase = await createClient();

  const { data: classData, error } = await (supabase
    .from("classes") as any)
    .insert({
      organization_id: session.user.organizationId,
      title: validated.title,
      description: validated.description,
      class_type: validated.classType,
      coach_id: validated.coachId || session.user.id,
      max_capacity: validated.maxCapacity,
      duration_minutes: validated.durationMinutes,
      is_recurring: validated.isRecurring,
      recurrence_rule: validated.recurrenceRule,
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/schedule`);
  return { success: true, data: classData };
}

export async function createClassInstance(data: CreateClassInstanceInput) {
  const session = await requireRole(["owner", "coach"]);
  const validated = createClassInstanceSchema.parse(data);
  const supabase = await createClient();

  const { data: instanceData, error } = await (supabase
    .from("class_instances") as any)
    .insert({
      class_id: validated.classId,
      organization_id: session.user.organizationId,
      start_time: validated.startTime,
      end_time: validated.endTime,
      coach_id: validated.coachId,
      max_capacity: validated.maxCapacity,
      notes: validated.notes,
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/schedule`);
  return { success: true, data: instanceData };
}

export async function bookClass(data: CreateBookingInput) {
  const session = await requireRole(["owner", "coach", "member"]);
  const validated = createBookingSchema.parse(data);
  const supabase = await createClient();

  // Check capacity
  const hasCapacity = await (supabase as any).rpc("has_available_capacity", {
    p_class_instance_id: validated.classInstanceId,
  });

  if (!hasCapacity.data) {
    // Add to waitlist instead
    const { error: waitlistError } = await ((supabase.from("bookings") as any) as any).insert({
      class_instance_id: validated.classInstanceId,
      user_id: validated.userId || session.user.id,
      organization_id: session.user.organizationId,
      status: "waitlist",
    });

    if (waitlistError) {
      return { error: waitlistError.message };
    }

    return { success: true, waitlisted: true };
  }

  // Create confirmed booking
  const { data: bookingData, error } = await (supabase
    .from("bookings") as any)
    .insert({
      class_instance_id: validated.classInstanceId,
      user_id: validated.userId || session.user.id,
      organization_id: session.user.organizationId,
      status: "confirmed",
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/schedule`);
  return { success: true, data: bookingData };
}

export async function cancelBooking(bookingId: string, reason?: string) {
  const session = await requireRole(["owner", "coach", "member"]);
  const supabase = await createClient();

  const { error } = await (supabase
    .from("bookings") as any)
    .update({
      status: "canceled",
      canceled_at: new Date().toISOString(),
      cancellation_reason: reason,
    })
    .eq("id", bookingId)
    .eq("user_id", session.user.id); // Can only cancel own booking

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/schedule`);
  return { success: true };
}

export async function updateClass(classId: string, data: Partial<CreateClassInput>) {
  const session = await requireRole(["owner", "coach"]);
  const supabase = await createClient();

  const { error } = await (supabase
    .from("classes") as any)
    .update({
      title: data.title,
      description: data.description,
      class_type: data.classType,
      coach_id: data.coachId,
      max_capacity: data.maxCapacity,
      duration_minutes: data.durationMinutes,
      is_recurring: data.isRecurring,
      recurrence_rule: data.recurrenceRule,
    })
    .eq("id", classId)
    .eq("organization_id", session.user.organizationId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/schedule`);
  return { success: true };
}

export async function deleteClass(classId: string) {
  const session = await requireRole(["owner"]);
  const supabase = await createClient();

  const { error } = await (supabase
    .from("classes") as any)
    .update({ is_active: false })
    .eq("id", classId)
    .eq("organization_id", session.user.organizationId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/schedule`);
  return { success: true };
}

export async function updateClassInstance(
  instanceId: string,
  data: Partial<CreateClassInstanceInput>
) {
  const session = await requireRole(["owner", "coach"]);
  const supabase = await createClient();

  const { error } = await (supabase
    .from("class_instances") as any)
    .update({
      start_time: data.startTime,
      end_time: data.endTime,
      coach_id: data.coachId,
      max_capacity: data.maxCapacity,
      notes: data.notes,
    })
    .eq("id", instanceId)
    .eq("organization_id", session.user.organizationId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/schedule`);
  return { success: true };
}

export async function cancelClassInstance(instanceId: string, reason: string) {
  const session = await requireRole(["owner", "coach"]);
  const supabase = await createClient();

  const { error } = await (supabase
    .from("class_instances") as any)
    .update({
      status: "canceled",
      canceled_at: new Date().toISOString(),
      canceled_reason: reason,
    })
    .eq("id", instanceId)
    .eq("organization_id", session.user.organizationId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/schedule`);
  return { success: true };
}

export async function getClassRoster(instanceId: string) {
  const session = await requireRole(["owner", "coach"]);
  const supabase = await createClient();

  const { data, error } = await (supabase
    .from("bookings") as any)
    .select(
      `
      id,
      status,
      checked_in_at,
      users (
        id,
        full_name,
        email,
        avatar_url,
        member_profiles (
          experience_level,
          weight_class
        )
      )
    `
    )
    .eq("class_instance_id", instanceId)
    .in("status", ["confirmed", "waitlist", "attended", "no_show"])
    .order("status")
    .order("created_at");

  if (error) {
    return { error: error.message };
  }

  return { success: true, data };
}

export async function moveBookingFromWaitlist(bookingId: string) {
  const session = await requireRole(["owner", "coach"]);
  const supabase = await createClient();

  const { error } = await (supabase
    .from("bookings") as any)
    .update({
      status: "confirmed",
      waitlist_position: null,
    })
    .eq("id", bookingId)
    .eq("status", "waitlist");

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/schedule`);
  return { success: true };
}

const generateRecurringClassesSchema = z.object({
  classId: z.string().uuid(),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  daysOfWeek: z
    .array(z.number().min(0).max(6))
    .min(1, "Select at least one day"),
  timeSlot: z.string().regex(/^\d{2}:\d{2}$/), // HH:MM format
  duration: z.number().min(15).max(480), // 15 minutes to 8 hours
});

export async function generateRecurringClasses(
  data: z.infer<typeof generateRecurringClassesSchema>
) {
  const session = await requireRole(["owner", "coach"]);
  const validated = generateRecurringClassesSchema.parse(data);
  const supabase = await createClient();

  // Fetch the class template
  const { data: classTemplate, error: classError } = await (supabase
    .from("classes") as any)
    .select("*")
    .eq("id", validated.classId)
    .eq("organization_id", session.user.organizationId)
    .single();

  if (classError || !classTemplate) {
    return { error: "Class not found" };
  }

  const instances = [];
  const start = new Date(validated.startDate);
  const end = new Date(validated.endDate);

  // Generate instances for each date in the range
  for (
    let date = new Date(start);
    date <= end;
    date.setDate(date.getDate() + 1)
  ) {
    // Check if this day of the week is selected (0 = Sunday, 6 = Saturday)
    const dayOfWeek = date.getDay();
    if (!validated.daysOfWeek.includes(dayOfWeek)) {
      continue;
    }

    // Create scheduledAt datetime with the specified time
    const [hours, minutes] = validated.timeSlot.split(":").map(Number);
    const scheduledAt = new Date(date);
    scheduledAt.setHours(hours, minutes, 0, 0);

    instances.push({
      class_id: validated.classId,
      organization_id: session.user.organizationId,
      instructor_id: classTemplate.default_instructor_id || session.user.id,
      scheduled_at: scheduledAt.toISOString(),
      duration: validated.duration,
      max_capacity: classTemplate.max_capacity,
      status: "scheduled",
    });
  }

  if (instances.length === 0) {
    return { error: "No instances generated. Check your date range and day selection." };
  }

  // Bulk insert class instances
  const { data: insertedInstances, error: insertError } = await (supabase
    .from("class_instances") as any)
    .insert(instances)
    .select();

  if (insertError) {
    return { error: insertError.message };
  }

  revalidatePath(`/${session.organization.slug}/schedule`);
  return {
    success: true,
    data: {
      count: insertedInstances.length,
      instances: insertedInstances,
    },
  };
}
