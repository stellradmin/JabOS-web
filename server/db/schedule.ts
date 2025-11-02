import { createClient } from "@/lib/supabase/server";

interface GetScheduleOptions {
  daysAhead?: number;
}

export async function getSchedule(
  organizationId: string,
  options: GetScheduleOptions = {}
) {
  const daysAhead = options.daysAhead ?? 14;
  const supabase = await createClient();

  const start = new Date();
  const end = new Date();
  end.setDate(start.getDate() + daysAhead);

  const { data } = await supabase
    .from("class_instances")
    .select(
      `
      id,
      class_id,
      start_time,
      end_time,
      status,
      max_capacity,
      total_bookings,
      total_attended,
      classes (
        id,
        title,
        description,
        class_type,
        duration_minutes,
        max_capacity
      ),
      coach:users!class_instances_coach_id_fkey (
        id,
        full_name,
        email
      ),
      bookings (
        id,
        user_id,
        status
      )
    `
    )
    .eq("organization_id", organizationId)
    .gte("start_time", start.toISOString())
    .lte("start_time", end.toISOString())
    .order("start_time", { ascending: true });

  return data ?? [];
}
