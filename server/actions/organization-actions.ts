/**
 * Organization Management Server Actions
 */

"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { requireRole } from "@/lib/auth/session";
import { logServerActionError } from "@/lib/logger";
import { slugify } from "@/lib/utils";
import { z } from "zod";

// Validation schemas
const createOrganizationSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zipCode: z.string().optional(),
});

const updateOrganizationSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zipCode: z.string().optional(),
  timezone: z.string().optional(),
});

export async function createOrganization(
  data: z.infer<typeof createOrganizationSchema>,
  userId: string
) {
  const validated = createOrganizationSchema.parse(data);
  const supabase = createServiceClient();

  // Generate unique slug
  let slug = slugify(validated.name);
  let counter = 0;

  // Check for uniqueness
  while (true) {
    const testSlug = counter === 0 ? slug : `${slug}-${counter}`;
    const { data: existing } = await (supabase
      .from("organizations") as any)
      .select("id")
      .eq("slug", testSlug)
      .single();

    if (!existing) {
      slug = testSlug;
      break;
    }
    counter++;
  }

  // Create organization
  const { data: org, error: orgError } = await (supabase.from("organizations") as any)
    .insert({
      name: validated.name,
      slug,
      email: validated.email,
      phone: validated.phone,
      address: validated.address,
      city: validated.city,
      state: validated.state,
      zip_code: validated.zipCode,
      subscription_status: "trialing",
      subscription_tier: "starter",
      trial_ends_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 days
    })
    .select()
    .single();

  if (orgError) {
    logServerActionError(orgError, "createOrganization", userId, {
      organizationName: validated.name,
    });
    return { error: "Failed to create organization" };
  }

  // Create user profile as owner
  const { error: userError } = await (supabase.from("users") as any)
    .insert({
      id: userId,
      organization_id: org.id,
      role: "owner",
      email: validated.email || "",
      full_name: "",
      is_active: true,
    });

  if (userError) {
    logServerActionError(userError, "createOrganization:createUserProfile", userId, {
      organizationId: org.id,
    });
    // Cleanup: delete organization
    await (supabase.from("organizations") as any).delete().eq("id", org.id);
    return { error: "Failed to create user profile" };
  }

  // Create default timer presets
  const defaultPresets = [
    {
      organization_id: org.id,
      name: "Classic Boxing Rounds",
      description: "Traditional 3-minute rounds",
      rounds: 12,
      round_duration_seconds: 180,
      rest_duration_seconds: 60,
      warning_seconds: 10,
      is_default: true,
      is_public: true,
    },
    {
      organization_id: org.id,
      name: "Beginner Friendly",
      description: "Shorter rounds for beginners",
      rounds: 8,
      round_duration_seconds: 120,
      rest_duration_seconds: 60,
      warning_seconds: 10,
      is_public: true,
    },
    {
      organization_id: org.id,
      name: "HIIT Conditioning",
      description: "High-intensity interval training",
      rounds: 10,
      round_duration_seconds: 60,
      rest_duration_seconds: 30,
      warning_seconds: 5,
      is_public: true,
    },
  ];

  await (supabase.from("timer_presets") as any).insert(defaultPresets);

  return { success: true, data: org };
}

export async function updateOrganization(
  data: z.infer<typeof updateOrganizationSchema>
) {
  const session = await requireRole(["owner"]);
  const validated = updateOrganizationSchema.parse(data);
  const supabase = await createClient();

  const { error } = await (supabase.from("organizations") as any)
    .update({
      name: validated.name,
      email: validated.email,
      phone: validated.phone,
      address: validated.address,
      city: validated.city,
      state: validated.state,
      zip_code: validated.zipCode,
      timezone: validated.timezone,
    })
    .eq("id", session.user.organizationId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/settings`);
  return { success: true };
}

export async function uploadOrganizationLogo(formData: FormData) {
  const session = await requireRole(["owner"]);
  const supabase = await createClient();

  const file = formData.get("logo") as File;
  if (!file) {
    return { error: "No file provided" };
  }

  // Validate file
  if (file.size > 2 * 1024 * 1024) {
    return { error: "File size must be less than 2MB" };
  }

  if (!file.type.startsWith("image/")) {
    return { error: "File must be an image" };
  }

  // Upload to storage
  const fileExt = file.name.split(".").pop();
  const fileName = `${session.user.organizationId}/logo.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from("user-uploads")
    .upload(fileName, file, {
      upsert: true,
      cacheControl: "3600",
    });

  if (uploadError) {
    return { error: "Failed to upload logo" };
  }

  // Get public URL
  const {
    data: { publicUrl },
  } = supabase.storage.from("user-uploads").getPublicUrl(fileName);

  // Update organization
  const { error: updateError } = await (supabase.from("organizations") as any)
    .update({ logo_url: publicUrl })
    .eq("id", session.user.organizationId);

  if (updateError) {
    return { error: "Failed to update organization" };
  }

  revalidatePath(`/${session.organization.slug}/settings`);
  return { success: true, url: publicUrl };
}

export async function getOrganizationSettings() {
  const session = await requireRole(["owner"]);
  const supabase = await createClient();

  const { data, error } = await (supabase.from("organizations") as any)
    .select("*")
    .eq("id", session.user.organizationId)
    .single();

  if (error) {
    return { error: error.message };
  }

  return { success: true, data };
}

export async function updateOrganizationSettings(settings: Record<string, unknown>) {
  const session = await requireRole(["owner"]);
  const supabase = await createClient();

  const { error } = await (supabase.from("organizations") as any)
    .update({ settings })
    .eq("id", session.user.organizationId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/settings`);
  return { success: true };
}
