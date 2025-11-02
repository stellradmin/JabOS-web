import { createClient } from "@/lib/supabase/server";

export async function getAnalyticsSnapshots(
  organizationId: string,
  limit = 30
) {
  const supabase = await createClient();

  const { data } = await supabase
    .from("gym_metrics")
    .select(
      `
      id,
      date,
      total_members,
      active_members,
      new_members,
      churned_members,
      total_classes,
      total_bookings,
      total_attendance,
      avg_capacity_utilization,
      revenue_cents,
      new_revenue_cents,
      retention_rate_30d,
      retention_rate_60d,
      retention_rate_90d
    `
    )
    .eq("organization_id", organizationId)
    .order("date", { ascending: false })
    .limit(limit);

  return data ?? [];
}
