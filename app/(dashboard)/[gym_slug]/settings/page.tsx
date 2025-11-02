import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { getOrganizationSettings } from "@/server/db/settings";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { formatCurrency } from "@/lib/utils";

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ gym_slug: string }>;
}) {
  const { gym_slug } = await params;
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (session.organization.slug !== gym_slug) {
    redirect(`/${session.organization.slug}/settings`);
  }

  const { organization, plans } = await getOrganizationSettings(
    session.organization.id
  ) as any;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration"
        title="Settings"
        description="Manage gym details, membership plans, and JabOS subscription status."
        meta={
          <Badge variant="neutral" className="capitalize">
            {session.organization.subscriptionTier} plan
          </Badge>
        }
      />

      {organization ? (
        <Card>
          <CardHeader>
            <CardTitle>Organization profile</CardTitle>
            <CardDescription>
              These details power invoices, member emails, and timezone-specific schedules.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2 text-sm text-zinc-600">
              <p className="text-xs uppercase tracking-wide text-zinc-500">Gym name</p>
              <p className="font-medium text-zinc-900">{organization.name}</p>
            </div>
            <div className="space-y-2 text-sm text-zinc-600">
              <p className="text-xs uppercase tracking-wide text-zinc-500">Slug</p>
              <p className="font-medium text-zinc-900">{organization.slug}</p>
            </div>
            <div className="space-y-2 text-sm text-zinc-600">
              <p className="text-xs uppercase tracking-wide text-zinc-500">Contact email</p>
              <p className="font-medium text-zinc-900">{organization.email ?? "—"}</p>
            </div>
            <div className="space-y-2 text-sm text-zinc-600">
              <p className="text-xs uppercase tracking-wide text-zinc-500">Phone</p>
              <p className="font-medium text-zinc-900">{organization.phone ?? "—"}</p>
            </div>
            <div className="space-y-2 text-sm text-zinc-600">
              <p className="text-xs uppercase tracking-wide text-zinc-500">Address</p>
              <p className="font-medium text-zinc-900">
                {organization.address ? (
                  <>
                    {organization.address}
                    <br />
                    {organization.city}, {organization.state} {organization.zip_code}
                    <br />
                    {organization.country}
                  </>
                ) : (
                  "—"
                )}
              </p>
            </div>
            <div className="space-y-2 text-sm text-zinc-600">
              <p className="text-xs uppercase tracking-wide text-zinc-500">Timezone</p>
              <p className="font-medium text-zinc-900">{organization.timezone}</p>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>JabOS subscription</CardTitle>
          <CardDescription>
            Subscription tier determines access to advanced analytics, automations, and support.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-4 text-sm text-zinc-600">
          <Badge className="capitalize">
            {session.organization.subscriptionTier}
          </Badge>
          <Badge variant="secondary" className="capitalize">
            {session.organization.subscriptionStatus}
          </Badge>
          {organization?.trial_ends_at ? (
            <span>
              Trial ends on {new Date(organization.trial_ends_at).toLocaleDateString()}
            </span>
          ) : null}
          <span>
            Need changes? Email <a href="mailto:billing@jabos.app" className="text-orange-600">billing@jabos.app</a>
          </span>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Membership plans</CardTitle>
          <CardDescription>
            Plans sync with Stripe products. Update benefits and pricing in the billing console.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {plans.length === 0 ? (
            <EmptyState
              className="md:col-span-2 xl:col-span-3"
              title="No membership plans created"
              description="Add plans to start selling subscriptions."
            />
          ) : (
            plans.map((plan: any) => (
              <Card key={plan.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{plan.name}</CardTitle>
                    <Badge variant={plan.is_active ? "success" : "secondary"}>
                      {plan.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <CardDescription>
                    {plan.description ?? "Update this description to help members choose."}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-zinc-600">
                  <p className="text-lg font-semibold text-zinc-900">
                    {formatCurrency(plan.price_cents)} / {plan.billing_interval}
                  </p>
                  <p>
                    {plan.class_credits ? `${plan.class_credits} class credits` : "Unlimited classes"}
                  </p>
                  <p>
                    Sparring: {plan.allows_sparring ? "Allowed" : "Restricted"}
                  </p>
                  <p>
                    Open gym: {plan.allows_open_gym ? "Included" : "Not included"}
                  </p>
                  <p>
                    Priority booking: {plan.priority_booking ? "Yes" : "No"}
                  </p>
                </CardContent>
              </Card>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
