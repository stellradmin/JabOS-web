import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { getSparringMatches } from "@/server/db/sparring";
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

const statusVariants: Record<string, "secondary" | "success" | "warning" | "destructive"> = {
  proposed: "secondary",
  confirmed: "success",
  completed: "secondary",
  canceled: "destructive",
};

export default async function SparringPage({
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
    redirect(`/${session.organization.slug}/sparring`);
  }

  const matches = await getSparringMatches(session.organization.id);
  const matchCount = matches.length;
  const activeMatches = matches.filter((match: any) => match.status === "proposed" || match.status === "confirmed").length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Matchmaking"
        title="Sparring board"
        description="Match fighters, assign coaches, and capture feedback for every round."
        meta={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="neutral">Logged: {matchCount}</Badge>
            <Badge variant="neutral">Active: {activeMatches}</Badge>
          </div>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Upcoming &amp; recent matches</CardTitle>
          <CardDescription>
            25 most recent sparring sessions. Track status and matchup details.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {matches.length === 0 ? (
            <EmptyState
              title="No sparring sessions scheduled"
              description="Use the matchmaker to propose new rounds."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Matchup</TableHead>
                  <TableHead>Schedule</TableHead>
                  <TableHead>Details</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {matches.map((match: any) => (
                  <TableRow key={match.id}>
                    <TableCell>
                      <div className="flex flex-col gap-1 text-sm text-zinc-600">
                        <div>
                          <span className="font-medium text-zinc-900">
                            {match.member_1?.full_name}
                          </span>{" "}
                          vs{" "}
                          <span className="font-medium text-zinc-900">
                            {match.member_2?.full_name}
                          </span>
                        </div>
                        <div className="text-xs text-zinc-500">
                          {match.member_1?.stance ?? "—"} • {match.member_2?.stance ?? "—"}
                        </div>
                        {match.class_instances?.classes?.title ? (
                          <div className="text-xs text-zinc-500">
                            During class: {match.class_instances.classes.title}
                          </div>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-zinc-600">
                      {match.scheduled_at
                        ? formatDate(match.scheduled_at, "long")
                        : "To be scheduled"}
                    </TableCell>
                    <TableCell className="text-sm text-zinc-600">
                      <div className="flex flex-col gap-1 text-xs text-zinc-500">
                        <span>{match.rounds ?? 3} rounds • {match.round_duration_minutes ?? 3} min</span>
                        <span>
                          Duration {match.duration_minutes ?? (match.rounds ?? 3) * (match.round_duration_minutes ?? 3)} mins
                        </span>
                        <span>
                          {match.is_light_sparring ? "Light/technical" : "Full contact"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={statusVariants[match.status] ?? "secondary"}
                        className="capitalize"
                      >
                        {match.status}
                      </Badge>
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
