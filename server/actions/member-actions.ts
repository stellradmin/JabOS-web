/**
 * Member Management Server Actions
 */

"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { requireAuth, requireRole } from "@/lib/auth/session";
import { sendEmail } from "@/lib/email/client";
import { welcomeEmail } from "@/lib/email/templates";
import { logServerActionError } from "@/lib/logger";
import { z } from "zod";

const inviteMemberSchema = z.object({
  email: z.string().email(),
  fullName: z.string().min(2),
  role: z.enum(["coach", "member"]).default("member"),
});

const updateMemberProfileSchema = z.object({
  fullName: z.string().min(2).optional(),
  phone: z.string().optional(),
  dateOfBirth: z.string().optional(),
  experienceLevel: z.enum(["beginner", "intermediate", "advanced", "pro"]).optional(),
  weightClass: z.string().optional(),
  stance: z.enum(["orthodox", "southpaw", "switch"]).optional(),
  emergencyContactName: z.string().optional(),
  emergencyContactPhone: z.string().optional(),
  bio: z.string().optional(),
  goals: z.string().optional(),
  lookingForSparring: z.boolean().optional(),
});

export async function inviteMember(data: z.infer<typeof inviteMemberSchema>) {
  const session = await requireRole(["owner", "coach"]);
  const validated = inviteMemberSchema.parse(data);
  const supabase = createServiceClient();

  // Check if user already exists
  const { data: existingUser } = await supabase
    .from("users")
    .select("id")
    .eq("email", validated.email)
    .eq("organization_id", session.user.organizationId)
    .single();

  if (existingUser) {
    return { error: "User already exists in this organization" };
  }

  // Create auth user (invitation)
  const { data: authData, error: authError } = await supabase.auth.admin.inviteUserByEmail(
    validated.email,
    {
      data: {
        full_name: validated.fullName,
        organization_id: session.user.organizationId,
        role: validated.role,
      },
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/${session.organization.slug}`,
    }
  );

  if (authError) {
    return { error: authError.message };
  }

  // Send welcome email
  try {
    await sendEmail({
      to: validated.email,
      subject: `Welcome to ${session.organization.name}`,
      html: welcomeEmail({
        userName: validated.fullName,
        organizationName: session.organization.name,
        loginUrl: `${process.env.NEXT_PUBLIC_APP_URL}/login`,
      }),
    });
  } catch (emailError) {
    logServerActionError(emailError, "inviteMember:sendWelcomeEmail", session.user.id, {
      recipientEmail: validated.email,
      organizationId: session.user.organizationId,
    });
    // Don't fail the action if email fails
  }

  revalidatePath(`/${session.organization.slug}/members`);
  return { success: true, data: authData.user };
}

export async function updateMemberProfile(
  userId: string,
  data: z.infer<typeof updateMemberProfileSchema>
) {
  const session = await requireAuth();
  const validated = updateMemberProfileSchema.parse(data);
  const supabase = await createClient();

  // Check permission: owner/coach can edit anyone, members can edit themselves
  if (session.user.role === "member" && userId !== session.user.id) {
    return { error: "Unauthorized" };
  }

  // Update user table
  const { error: userError } = await (supabase
    .from("users") as any)
    .update({
      full_name: validated.fullName,
      phone: validated.phone,
    })
    .eq("id", userId)
    .eq("organization_id", session.user.organizationId);

  if (userError) {
    return { error: userError.message };
  }

  // Update member profile
  const { error: profileError } = await (supabase
    .from("member_profiles") as any)
    .upsert({
      user_id: userId,
      organization_id: session.user.organizationId,
      date_of_birth: validated.dateOfBirth,
      experience_level: validated.experienceLevel,
      weight_class: validated.weightClass,
      stance: validated.stance,
      emergency_contact_name: validated.emergencyContactName,
      emergency_contact_phone: validated.emergencyContactPhone,
      bio: validated.bio,
      goals: validated.goals,
      looking_for_sparring: validated.lookingForSparring,
    });

  if (profileError) {
    return { error: profileError.message };
  }

  revalidatePath(`/${session.organization.slug}/members`);
  return { success: true };
}

export async function updateMemberRole(userId: string, role: "coach" | "member") {
  const session = await requireRole(["owner"]);
  const supabase = await createClient();

  const { error } = await (supabase
    .from("users") as any)
    .update({ role })
    .eq("id", userId)
    .eq("organization_id", session.user.organizationId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/members`);
  return { success: true };
}

export async function deactivateMember(userId: string) {
  const session = await requireRole(["owner"]);
  const supabase = await createClient();

  const { error } = await (supabase
    .from("users") as any)
    .update({ is_active: false })
    .eq("id", userId)
    .eq("organization_id", session.user.organizationId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/members`);
  return { success: true };
}

export async function reactivateMember(userId: string) {
  const session = await requireRole(["owner"]);
  const supabase = await createClient();

  const { error } = await (supabase
    .from("users") as any)
    .update({ is_active: true })
    .eq("id", userId)
    .eq("organization_id", session.user.organizationId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/${session.organization.slug}/members`);
  return { success: true };
}

export async function uploadMemberAvatar(userId: string, formData: FormData) {
  const session = await requireAuth();
  const supabase = await createClient();

  // Check permission
  if (session.user.role === "member" && userId !== session.user.id) {
    return { error: "Unauthorized" };
  }

  const file = formData.get("avatar") as File;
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
  const fileName = `${userId}/avatar.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from("user-uploads")
    .upload(fileName, file, {
      upsert: true,
      cacheControl: "3600",
    });

  if (uploadError) {
    return { error: "Failed to upload avatar" };
  }

  // Get public URL
  const {
    data: { publicUrl },
  } = supabase.storage.from("user-uploads").getPublicUrl(fileName);

  // Update user
  const { error: updateError } = await (supabase
    .from("users") as any)
    .update({ avatar_url: publicUrl })
    .eq("id", userId);

  if (updateError) {
    return { error: "Failed to update profile" };
  }

  revalidatePath(`/${session.organization.slug}/members`);
  return { success: true, url: publicUrl };
}

export async function getMemberProfile(userId: string) {
  const session = await requireAuth();
  const supabase = await createClient();

  const { data, error } = await (supabase
    .from("users") as any)
    .select(
      `
      *,
      member_profiles (*),
      member_subscriptions (
        *,
        membership_plans (*)
      )
    `
    )
    .eq("id", userId)
    .eq("organization_id", session.user.organizationId)
    .single();

  if (error) {
    return { error: error.message };
  }

  return { success: true, data };
}

const bulkImportMemberSchema = z.object({
  email: z.string().email(),
  fullName: z.string().min(2),
  role: z.enum(["coach", "member"]).default("member"),
  phone: z.string().optional(),
});

export async function bulkImportMembers(
  members: z.infer<typeof bulkImportMemberSchema>[]
) {
  const session = await requireRole(["owner", "coach"]);
  const supabase = createServiceClient();

  const results = {
    success: [] as Array<{ email: string; fullName: string }>,
    errors: [] as Array<{ email: string; error: string }>,
  };

  for (const member of members) {
    try {
      // Validate individual member data
      const validated = bulkImportMemberSchema.parse(member);

      // Check if user already exists
      const { data: existingUser } = await supabase
        .from("users")
        .select("id")
        .eq("email", validated.email)
        .eq("organization_id", session.user.organizationId)
        .single();

      if (existingUser) {
        results.errors.push({
          email: validated.email,
          error: "User already exists in this organization",
        });
        continue;
      }

      // Create auth user (invitation)
      const { data: authData, error: authError } =
        await supabase.auth.admin.inviteUserByEmail(validated.email, {
          data: {
            full_name: validated.fullName,
            organization_id: session.user.organizationId,
            role: validated.role,
          },
          redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/${session.organization.slug}`,
        });

      if (authError) {
        results.errors.push({
          email: validated.email,
          error: authError.message,
        });
        continue;
      }

      // Send welcome email (don't fail import if email fails)
      try {
        await sendEmail({
          to: validated.email,
          subject: `Welcome to ${session.organization.name}`,
          html: welcomeEmail({
            userName: validated.fullName,
            organizationName: session.organization.name,
            loginUrl: `${process.env.NEXT_PUBLIC_APP_URL}/login`,
          }),
        });
      } catch (emailError) {
        logServerActionError(
          emailError,
          "bulkImportMembers:sendWelcomeEmail",
          session.user.id,
          { recipientEmail: validated.email }
        );
      }

      results.success.push({
        email: validated.email,
        fullName: validated.fullName,
      });
    } catch (error) {
      results.errors.push({
        email: member.email || "unknown",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  revalidatePath(`/${session.organization.slug}/members`);
  return {
    success: true,
    data: results,
  };
}
