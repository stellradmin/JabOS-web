import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { getSession } from "@/lib/auth/session";

export default async function DashboardLayout({
  params,
  children,
}: {
  params: Promise<{ gym_slug: string }>;
  children: React.ReactNode;
}) {
  const { gym_slug } = await params;
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (session.organization.slug !== gym_slug) {
    redirect(`/${session.organization.slug}`);
  }

  return (
    <DashboardShell session={session} gymSlug={gym_slug}>
      {children}
    </DashboardShell>
  );
}
