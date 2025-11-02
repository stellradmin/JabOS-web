import { createClient } from "@/lib/supabase/server";

export async function getOrganizationSettings(organizationId: string) {
  const supabase = await createClient();

  const [{ data: organizationData }, { data: plansData }] = await Promise.all([
    supabase
      .from("organizations")
      .select(
        `
        id,
        name,
        slug,
        email,
        phone,
        address,
        city,
        state,
        zip_code,
        country,
        subscription_tier,
        subscription_status,
        trial_ends_at,
        settings,
        created_at,
        timezone
      `
      )
      .eq("id", organizationId)
      .single(),
    supabase
      .from("membership_plans")
      .select(
        `
        id,
        name,
        description,
        price_cents,
        billing_interval,
        class_credits,
        allows_sparring,
        allows_open_gym,
        priority_booking,
        is_active,
        is_featured
      `
      )
      .eq("organization_id", organizationId)
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false }),
  ]);

  return {
    organization: organizationData ?? null,
    plans: plansData ?? [],
  };
}
