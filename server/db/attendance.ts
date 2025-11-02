import { createClient } from "@/lib/supabase/server";

export async function getRecentAttendance(organizationId: string, limit = 25) {
  const supabase = await createClient();

  const { data } = await supabase
    .from("attendance")
    .select(
      `
      id,
      check_in_time,
      check_out_time,
      method,
      location,
      users (
        id,
        full_name,
        email,
        role
      ),
      class_instances (
        id,
        start_time,
        classes (
          title
        )
      )
    `
    )
    .eq("organization_id", organizationId)
    .order("check_in_time", { ascending: false })
    .limit(limit);

  return data ?? [];
}
