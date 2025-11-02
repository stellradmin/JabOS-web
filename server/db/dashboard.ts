import { createClient } from "@/lib/supabase/server";

export async function getDashboardOverview(organizationId: string) {
  const supabase = await createClient();

  const now = new Date().toISOString();

  const [{ data: metricsData }, { data: classData }, { data: memberData }, { data: announcementData }] =
    await Promise.all([
      supabase
        .from("gym_metrics")
        .select("*")
        .eq("organization_id", organizationId)
        .order("date", { ascending: false })
        .limit(1),
      supabase
        .from("class_instances")
        .select(
          `
          id,
          start_time,
          end_time,
          status,
          max_capacity,
          total_bookings,
          classes (
            id,
            title,
            class_type,
            max_capacity
          ),
          coach:users!class_instances_coach_id_fkey (
            id,
            full_name
          )
        `
        )
        .eq("organization_id", organizationId)
        .gte("start_time", now)
        .order("start_time", { ascending: true })
        .limit(5),
      supabase
        .from("users")
        .select(
          `
          id,
          full_name,
          email,
          role,
          created_at,
          member_profiles (
            experience_level,
            weight_class,
            stance,
            current_streak_days
          ),
          member_subscriptions (
            status,
            current_period_end
          )
        `
        )
        .eq("organization_id", organizationId)
        .order("created_at", { ascending: false })
        .limit(5),
      supabase
        .from("announcements")
        .select("id, title, priority, published_at, is_pinned")
        .eq("organization_id", organizationId)
        .eq("is_draft", false)
        .order("is_pinned", { ascending: false })
        .order("published_at", { ascending: false })
        .limit(3),
    ]);

  const latestMetrics = metricsData?.[0] ?? null;

  return {
    metrics: latestMetrics,
    upcomingClasses: classData ?? [],
    newMembers: memberData ?? [],
    announcements: announcementData ?? [],
  };
}
