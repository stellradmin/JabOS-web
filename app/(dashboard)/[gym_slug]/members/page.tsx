import { redirect } from "next/navigation";
import { UserPlus } from "lucide-react";
import { getSession } from "@/lib/auth/session";
import { getMembers } from "@/server/db/members";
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
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { MetricCard } from "@/components/ui/metric-card";
import { EmptyState } from "@/components/ui/empty-state";
import { InviteMemberDialog } from "@/components/members/invite-member-dialog";
import { LevelBadge } from "@/components/progress/level-badge";
import { formatDate, formatCurrency } from "@/lib/utils";

export default async function MembersPage({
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
    redirect(`/${session.organization.slug}/members`);
  }

  const members = await getMembers(session.organization.id);
  const canInviteMembers = session.user.role === "owner" || session.user.role === "coach";

  const totalMembers = members.length;
  const activeMembers = members.filter((member: any) => member.member_subscriptions?.[0]?.status === "active").length;
  const sparringReady = members.filter((member: any) => member.member_profiles?.looking_for_sparring).length;
  const activeRatio = totalMembers > 0 ? Math.round((activeMembers / totalMembers) * 100) : 0;
  const sparringRatio = totalMembers > 0 ? Math.round((sparringReady / totalMembers) * 100) : 0;

  const summaryCards = [
    {
      label: "Total members",
      value: totalMembers,
      trend: `${activeMembers} with active subscriptions`,
      trendTone: (activeRatio >= 70 ? "positive" : totalMembers === 0 ? "neutral" : "neutral") as "positive" | "neutral" | "negative",
    },
    {
      label: "Active subscriptions",
      value: activeMembers,
      trend: totalMembers
        ? `${activeRatio}% of roster is active`
        : "No members onboarded yet",
      trendTone: (activeRatio >= 70 ? "positive" : activeRatio <= 40 ? "negative" : "neutral") as "positive" | "neutral" | "negative",
    },
    {
      label: "Sparring ready",
      value: sparringReady,
      trend: totalMembers
        ? `${sparringRatio}% ready for matchups`
        : "Invite members to update sparring status",
      trendTone: (sparringReady > 0 ? "positive" : "neutral") as "positive" | "neutral" | "negative",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Roster"
        title="Members"
        description="View member details, plans, and engagement. Use this data to retain and coach more effectively."
        meta={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="neutral">Total: {totalMembers}</Badge>
            <Badge variant="neutral">Active: {activeMembers}</Badge>
            <Badge variant="neutral">
              Sparring ready: {sparringReady}
            </Badge>
          </div>
        }
        actions={
          canInviteMembers ? (
            <InviteMemberDialog gymSlug={gym_slug}>
              <Button>
                <UserPlus className="mr-2 h-4 w-4" />
                Invite Member
              </Button>
            </InviteMemberDialog>
          ) : undefined
        }
      />

      <section className="grid gap-4 sm:grid-cols-3">
        {summaryCards.map((metric) => (
          <MetricCard
            key={metric.label}
            label={metric.label}
            value={metric.value}
            trend={metric.trend}
            trendTone={metric.trendTone}
          />
        ))}
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Member directory</CardTitle>
          <CardDescription>
            Includes plan status, attendance counts, and progression metrics.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {members.length === 0 ? (
            <div className="py-12 text-center space-y-4">
              <EmptyState
                title="No members found"
                description="Invite your roster or import via the CSV template in settings."
              />
              {canInviteMembers && (
                <div className="flex justify-center">
                  <InviteMemberDialog gymSlug={gym_slug}>
                    <Button>
                      <UserPlus className="mr-2 h-4 w-4" />
                      Invite First Member
                    </Button>
                  </InviteMemberDialog>
                </div>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Attendance</TableHead>
                  <TableHead>Workouts</TableHead>
                  <TableHead>Last active</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {members.map((member: any) => {
                  const attendanceCount = member.attendance?.[0]?.count ?? 0;
                  const workoutCount = member.workout_logs?.[0]?.count ?? 0;
                  const subscription = member.member_subscriptions?.[0];
                  const profile = member.member_profiles;
                  const progress = member.member_progress;
                  const level = progress?.current_level || 1;
                  const totalXP = progress?.total_xp || 0;
                  return (
                    <TableRow key={member.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium text-zinc-900">
                            {member.full_name}
                          </span>
                          <span className="text-xs text-zinc-500">
                            {member.email}
                          </span>
                          <span className="text-xs text-zinc-500">
                            {profile?.experience_level
                              ? `${profile.experience_level} • ${profile.weight_class ?? "weight?"}`
                              : "Experience not set"}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {member.role === "member" && progress ? (
                          <div className="flex flex-col items-start gap-1">
                            <LevelBadge level={level} size="sm" />
                            <span className="text-xs text-muted-foreground">
                              {totalXP.toLocaleString()} XP
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="capitalize text-zinc-600">
                        {member.role}
                      </TableCell>
                      <TableCell className="text-sm text-zinc-600">
                        {subscription?.plan?.name ?? "No plan"}
                        {subscription?.plan?.price_cents != null ? (
                          <span className="ml-1 text-xs text-zinc-500">
                            ({formatCurrency(subscription.plan.price_cents)}/
                            {subscription.plan.billing_interval})
                          </span>
                        ) : null}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            subscription?.status === "active"
                              ? "success"
                              : subscription?.status === "past_due"
                              ? "warning"
                              : subscription?.status === "canceled"
                              ? "destructive"
                              : "secondary"
                          }
                          className="capitalize"
                        >
                          {subscription?.status ?? (member.is_active ? "active" : "inactive")}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-zinc-600">
                        {attendanceCount}
                        <span className="ml-1 text-xs text-zinc-500">
                          streak {profile?.current_streak_days ?? 0}d
                        </span>
                      </TableCell>
                      <TableCell className="text-sm text-zinc-600">
                        {workoutCount}
                      </TableCell>
                      <TableCell className="text-sm text-zinc-600">
                        {member.last_login_at
                          ? formatDate(member.last_login_at, "short")
                          : "—"}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
