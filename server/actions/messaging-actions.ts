/**
 * Messaging and Announcements Server Actions
 */

"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAuth, requireRole } from "@/lib/auth/session";
import { z } from "zod";

// Validation schemas
const sendMessageSchema = z.object({
  recipientId: z.string().uuid(),
  content: z.string().min(1).max(5000),
});

const createAnnouncementSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(1),
  targetAudience: z.enum(["all", "members", "coaches", "specific"]).default("all"),
  expiresAt: z.string().datetime().optional(),
  isPinned: z.boolean().default(false),
  priority: z.enum(["low", "normal", "high", "urgent"]).default("normal"),
});

// Message Actions

export async function sendMessage(data: z.infer<typeof sendMessageSchema>) {
  const session = await requireAuth();
  const validated = sendMessageSchema.parse(data);
  const supabase = await createClient();

  const { data: messageData, error } = await (supabase.from("messages") as any)
    .insert({
      organization_id: session.user.organizationId,
      sender_id: session.user.id,
      recipient_id: validated.recipientId,
      content: validated.content,
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/messages`);
  return { success: true, data: messageData };
}

export async function markMessageRead(messageId: string) {
  const session = await requireAuth();
  const supabase = await createClient();

  const { error } = await (supabase.from("messages") as any)
    .update({
      read_at: new Date().toISOString(),
    })
    .eq("id", messageId)
    .eq("recipient_id", session.user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/messages`);
  return { success: true };
}

export async function deleteMessage(messageId: string) {
  const session = await requireAuth();
  const supabase = await createClient();

  // Soft delete: mark as deleted by sender or recipient
  const { error } = await (supabase.from("messages") as any)
    .update({
      deleted_by_sender: true,
    })
    .eq("id", messageId)
    .eq("sender_id", session.user.id);

  if (error) {
    const { error: recipientError } = await (supabase.from("messages") as any)
      .update({
        deleted_by_recipient: true,
      })
      .eq("id", messageId)
      .eq("recipient_id", session.user.id);

    if (recipientError) {
      return { error: "Failed to delete message" };
    }
  }

  revalidatePath(`/${session.organization.slug}/messages`);
  return { success: true };
}

export async function getConversation(otherUserId: string, limit: number = 50) {
  const session = await requireAuth();
  const supabase = await createClient();

  const { data, error } = await (supabase.from("messages") as any)
    .select(
      `
      *,
      sender:users!messages_sender_id_fkey (
        id,
        full_name,
        avatar_url
      ),
      recipient:users!messages_recipient_id_fkey (
        id,
        full_name,
        avatar_url
      )
    `
    )
    .eq("organization_id", session.user.organizationId)
    .or(
      `and(sender_id.eq.${session.user.id},recipient_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},recipient_id.eq.${session.user.id})`
    )
    .order("created_at", { ascending: true })
    .limit(limit);

  if (error) {
    return { error: error.message };
  }

  return { success: true, data };
}

export async function getUnreadCount() {
  const session = await requireAuth();
  const supabase = await createClient();

  const { count, error } = await (supabase.from("messages") as any)
    .select("*", { count: "exact", head: true })
    .eq("recipient_id", session.user.id)
    .is("read_at", null)
    .eq("deleted_by_recipient", false);

  if (error) {
    return { error: error.message };
  }

  return { success: true, count: count || 0 };
}

// Announcement Actions

export async function createAnnouncement(
  data: z.infer<typeof createAnnouncementSchema>
) {
  const session = await requireRole(["owner", "coach"]);
  const validated = createAnnouncementSchema.parse(data);
  const supabase = await createClient();

  const { data: announcementData, error } = await (supabase.from("announcements") as any)
    .insert({
      organization_id: session.user.organizationId,
      author_id: session.user.id,
      title: validated.title,
      content: validated.content,
      target_audience: validated.targetAudience,
      expires_at: validated.expiresAt,
      is_pinned: validated.isPinned,
      priority: validated.priority,
      is_draft: false,
      published_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/announcements`);
  return { success: true, data: announcementData };
}

export async function updateAnnouncement(
  announcementId: string,
  data: Partial<z.infer<typeof createAnnouncementSchema>>
) {
  const session = await requireRole(["owner", "coach"]);
  const supabase = await createClient();

  const { error } = await (supabase.from("announcements") as any)
    .update({
      title: data.title,
      content: data.content,
      target_audience: data.targetAudience,
      expires_at: data.expiresAt,
      is_pinned: data.isPinned,
      priority: data.priority,
    })
    .eq("id", announcementId)
    .eq("organization_id", session.user.organizationId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/announcements`);
  return { success: true };
}

export async function deleteAnnouncement(announcementId: string) {
  const session = await requireRole(["owner", "coach"]);
  const supabase = await createClient();

  const { error } = await (supabase.from("announcements") as any)
    .delete()
    .eq("id", announcementId)
    .eq("organization_id", session.user.organizationId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/announcements`);
  return { success: true };
}

export async function pinAnnouncement(announcementId: string, pinned: boolean) {
  const session = await requireRole(["owner", "coach"]);
  const supabase = await createClient();

  const { error } = await (supabase.from("announcements") as any)
    .update({ is_pinned: pinned })
    .eq("id", announcementId)
    .eq("organization_id", session.user.organizationId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/announcements`);
  return { success: true };
}

export async function getAnnouncements(limit: number = 20) {
  const session = await requireAuth();
  const supabase = await createClient();

  const { data, error } = await (supabase.from("announcements") as any)
    .select(
      `
      *,
      author:users (
        id,
        full_name,
        avatar_url
      )
    `
    )
    .eq("organization_id", session.user.organizationId)
    .eq("is_draft", false)
    .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
    .order("is_pinned", { ascending: false })
    .order("published_at", { ascending: false })
    .limit(limit);

  if (error) {
    return { error: error.message };
  }

  return { success: true, data };
}
