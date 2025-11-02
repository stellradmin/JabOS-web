import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { getRecentWorkouts } from "@/server/db/workouts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate } from "@/lib/utils";

const intensityColors: Record<string, "secondary" | "warning" | "destructive" | "success"> = {
  light: "secondary",
  moderate: "success",
  vigorous: "warning",
};

export default async function WorkoutsPage({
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
    redirect(`/${session.organization.slug}/workouts`);
  }

  const workouts = await getRecentWorkouts(session.organization.id);
  const workoutCount = workouts.length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Performance"
        title="Workouts"
        description="Log performance, spot trends, and keep your fighters accountable."
        meta={<Badge variant="neutral">Logs captured: {workoutCount}</Badge>}
      />

      <Card>
        <CardHeader>
          <CardTitle>Recent workout logs</CardTitle>
          <CardDescription>Latest 25 workouts across your gym.</CardDescription>
        </CardHeader>
        <CardContent>
          {workouts.length === 0 ? (
            <EmptyState
              title="No workouts logged yet"
              description="Encourage members to track their rounds from the member portal."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member</TableHead>
                  <TableHead>Workout</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Rounds</TableHead>
                  <TableHead>Intensity</TableHead>
                  <TableHead>Logged</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {workouts.map((workout: any) => (
                  <TableRow key={workout.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium text-zinc-900">
                          {workout.users?.full_name}
                        </span>
                        <span className="text-xs text-zinc-500">
                          {workout.users?.email}
                        </span>
                        {workout.class_instances?.classes?.title ? (
                          <span className="text-xs text-zinc-500">
                            Class: {workout.class_instances.classes.title}
                          </span>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell className="capitalize text-zinc-600">
                      {workout.workout_type.replace("_", " ")}
                      {workout.timer_presets?.name ? (
                        <span className="ml-1 text-xs text-zinc-500">
                          • {workout.timer_presets.name}
                        </span>
                      ) : null}
                    </TableCell>
                    <TableCell className="text-sm text-zinc-600">
                      {workout.duration_minutes} mins
                    </TableCell>
                    <TableCell className="text-sm text-zinc-600">
                      {workout.rounds ?? "—"}
                    </TableCell>
                    <TableCell>
                      {workout.intensity_level ? (
                        <Badge
                          variant={intensityColors[workout.intensity_level] ?? "secondary"}
                          className="capitalize"
                        >
                          {workout.intensity_level}
                        </Badge>
                      ) : (
                        <span className="text-sm text-zinc-500">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-zinc-600">
                      {formatDate(workout.logged_at, "long")}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
