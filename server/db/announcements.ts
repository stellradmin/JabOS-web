import { createClient } from "@/lib/supabase/server";

export async function getAnnouncements(organizationId: string) {
  const supabase = await createClient();

  const { data } = await supabase
    .from("announcements")
    .select(
      `
      id,
      title,
      content,
      priority,
      is_pinned,
      is_draft,
      target_audience,
      published_at,
      expires_at,
      author:users!announcements_author_id_fkey (
        id,
        full_name
      )
    `
    )
    .eq("organization_id", organizationId)
    .order("is_pinned", { ascending: false })
    .order("published_at", { ascending: false });

  return data ?? [];
}
