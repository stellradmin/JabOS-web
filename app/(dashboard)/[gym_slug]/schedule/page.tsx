import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { getSession } from "@/lib/auth/session";
import { getSchedule } from "@/server/db/schedule";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { ClassFormDialog } from "@/components/classes/class-form-dialog";
import { ScheduleView } from "@/components/schedule/schedule-view";

export default async function SchedulePage({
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
    redirect(`/${session.organization.slug}/schedule`);
  }

  const classInstances = await getSchedule(session.organization.id);
  const upcomingCount = classInstances.length;
  const canCreateClass = session.user.role === "owner" || session.user.role === "coach";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operations"
        title="Class schedule"
        description="Manage the next two weeks of your gym. Filter, track capacity, and prep coaches."
        meta={
          <Badge variant="neutral">Sessions scheduled: {upcomingCount}</Badge>
        }
        actions={
          canCreateClass ? (
            <ClassFormDialog gymSlug={gym_slug}>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Create Class
              </Button>
            </ClassFormDialog>
          ) : undefined
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Upcoming classes (14 days)</CardTitle>
          <CardDescription>
            {canCreateClass
              ? "Edit class templates to update recurring sessions or create ad-hoc events."
              : "Browse and book classes for the next two weeks."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {classInstances.length === 0 ? (
            <EmptyState
              title="No classes scheduled"
              description={
                canCreateClass
                  ? "Create a template or add a one-off session to populate the next two weeks."
                  : "No classes are scheduled yet. Check back soon!"
              }
            />
          ) : (
            <ScheduleView
              classInstances={classInstances}
              currentUserId={session.user.id}
              userRole={session.user.role}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
