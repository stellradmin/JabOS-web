import { createClient } from "@/lib/supabase/server";

export async function getRecentMessages(organizationId: string, limit = 25) {
  const supabase = await createClient();

  const { data } = await supabase
    .from("messages")
    .select(
      `
      id,
      content,
      created_at,
      read_at,
      sender:users!messages_sender_id_fkey (
        id,
        full_name,
        role
      ),
      recipient:users!messages_recipient_id_fkey (
        id,
        full_name,
        role
      )
    `
    )
    .eq("organization_id", organizationId)
    .order("created_at", { ascending: false })
    .limit(limit);

  return data ?? [];
}
