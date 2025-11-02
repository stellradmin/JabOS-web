import { createClient } from "@/lib/supabase/server";

export async function getRecentWorkouts(organizationId: string, limit = 25) {
  const supabase = await createClient();

  const { data } = await supabase
    .from("workout_logs")
    .select(
      `
      id,
      workout_type,
      duration_minutes,
      rounds,
      intensity_level,
      rating,
      logged_at,
      notes,
      timer_presets (
        id,
        name
      ),
      users (
        id,
        full_name,
        email
      ),
      class_instances (
        id,
        classes (
          title
        ),
        start_time
      )
    `
    )
    .eq("organization_id", organizationId)
    .order("logged_at", { ascending: false })
    .limit(limit);

  return data ?? [];
}
