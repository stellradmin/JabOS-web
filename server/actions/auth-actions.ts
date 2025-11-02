/**
 * Authentication Server Actions
 */

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createOrganization } from "./organization-actions";
import {
  loginSchema,
  signupSchema,
  magicLinkSchema,
  resetPasswordSchema,
  updatePasswordSchema,
  type LoginInput,
  type SignupInput,
  type MagicLinkInput,
  type ResetPasswordInput,
  type UpdatePasswordInput,
} from "@/lib/validations/auth";

export async function login(data: LoginInput) {
  const validated = loginSchema.parse(data);
  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email: validated.email,
    password: validated.password,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  redirect("/");
}

export async function signup(data: SignupInput) {
  const validated = signupSchema.parse(data);
  const supabase = await createClient();

  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: validated.email,
    password: validated.password,
    options: {
      data: {
        full_name: validated.fullName,
      },
    },
  });

  if (authError) {
    return { error: authError.message };
  }

  // If organization name provided, create organization
  if (validated.organizationName && authData.user) {
    const orgResult = await createOrganization(
      {
        name: validated.organizationName,
        email: validated.email,
      },
      authData.user.id
    );

    if (orgResult.error) {
      // Cleanup: delete the auth user if organization creation failed
      await supabase.auth.admin.deleteUser(authData.user.id);
      return { error: orgResult.error };
    }

    // Update user's metadata with organization info
    const orgData = orgResult.data as any;
    await supabase.auth.updateUser({
      data: {
        full_name: validated.fullName,
        organization_id: orgData?.id,
        organization_slug: orgData?.slug,
      },
    });

    revalidatePath("/", "layout");

    // Redirect to the new organization's dashboard
    if (orgData?.slug) {
      redirect(`/${orgData.slug}`);
    }
  }

  revalidatePath("/", "layout");
  return { success: true };
}

export async function sendMagicLink(data: MagicLinkInput) {
  const validated = magicLinkSchema.parse(data);
  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithOtp({
    email: validated.email,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}

export async function requestPasswordReset(data: ResetPasswordInput) {
  const validated = resetPasswordSchema.parse(data);
  const supabase = await createClient();

  const { error } = await supabase.auth.resetPasswordForEmail(validated.email, {
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/update-password`,
  });

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}

export async function updatePassword(data: UpdatePasswordInput) {
  const validated = updatePasswordSchema.parse(data);
  const supabase = await createClient();

  const { error } = await supabase.auth.updateUser({
    password: validated.password,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  return { success: true };
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
