import { createClient } from "@/lib/supabase/server";

export async function getTimerPresets(organizationId: string) {
  const supabase = await createClient();

  const { data } = await supabase
    .from("timer_presets")
    .select(
      `
      id,
      name,
      description,
      rounds,
      round_duration_seconds,
      rest_duration_seconds,
      warning_seconds,
      is_default,
      is_public,
      created_at
    `
    )
    .eq("organization_id", organizationId)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: false });

  return data ?? [];
}
