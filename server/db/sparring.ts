import { createClient } from "@/lib/supabase/server";

export async function getSparringMatches(organizationId: string, limit = 25) {
  const supabase = await createClient();

  const { data } = await supabase
    .from("sparring_matches")
    .select(
      `
      id,
      status,
      scheduled_at,
      duration_minutes,
      rounds,
      round_duration_minutes,
      is_light_sparring,
      notes,
      member_1:users!sparring_matches_member_1_id_fkey (
        id,
        full_name,
        stance,
        role
      ),
      member_2:users!sparring_matches_member_2_id_fkey (
        id,
        full_name,
        stance,
        role
      ),
      class_instances (
        id,
        classes (
          title
        )
      )
    `
    )
    .eq("organization_id", organizationId)
    .order("scheduled_at", { ascending: true })
    .limit(limit);

  return data ?? [];
}
