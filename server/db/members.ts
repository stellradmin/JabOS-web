import { createClient } from "@/lib/supabase/server";

export async function getMembers(organizationId: string) {
  const supabase = await createClient();

  const { data } = await supabase
    .from("users")
    .select(
      `
      id,
      full_name,
      email,
      role,
      is_active,
      created_at,
      last_login_at,
      member_profiles (
        experience_level,
        weight_class,
        stance,
        current_streak_days,
        looking_for_sparring
      ),
      member_subscriptions (
        status,
        current_period_end,
        plan:membership_plans(name, price_cents, billing_interval)
      ),
      member_progress (
        total_xp,
        current_level
      ),
      attendance:attendance(count),
      workout_logs:workout_logs(count)
    `
    )
    .eq("organization_id", organizationId)
    .order("role", { ascending: true })
    .order("full_name", { ascending: true });

  return data ?? [];
}
