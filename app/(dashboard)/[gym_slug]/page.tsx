import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth/session";
import { getDashboardOverview } from "@/server/db/dashboard";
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
import { MetricCard } from "@/components/ui/metric-card";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { formatCurrency, formatDate } from "@/lib/utils";
import { getMemberProgress, getXPTransactions } from "@/server/actions/progress-actions";
import { getChurnAnalytics } from "@/server/actions/churn-actions";
import { Rings } from "@/components/progress/rings";
import { XPTransactionFeedCompact } from "@/components/progress/xp-transaction-feed";
import { LevelBadge } from "@/components/progress/level-badge";
import { StreakIndicator } from "@/components/progress/streak-indicator";
import { ArrowRight, AlertTriangle } from "lucide-react";

export default async function DashboardOverviewPage({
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
    redirect(`/${session.organization.slug}`);
  }

  const overview = await getDashboardOverview(session.organization.id);

  // Fetch progress data for members
  const isMember = session.user.role === "member";
  const isOwnerOrCoach = session.user.role === "owner" || session.user.role === "coach";
  let memberProgress = null;
  let memberTransactions = null;
  let churnData = null;

  if (isMember) {
    const [progressResult, transactionsResult] = await Promise.all([
      getMemberProgress(),
      getXPTransactions(undefined, 5),
    ]);

    if (progressResult.success) {
      memberProgress = progressResult.data;
    }
    if (transactionsResult.success) {
      memberTransactions = transactionsResult.data;
    }
  }

  // Fetch churn analytics for owners and coaches
  if (isOwnerOrCoach) {
    const churnResult = await getChurnAnalytics();
    if (churnResult.success) {
      churnData = churnResult.data;
    }
  }

  const metrics = overview.metrics as any;
  const retention = metrics?.retention_rate_30d ?? null;
  const utilization = metrics?.avg_capacity_utilization ?? null;
  const newRevenue = metrics?.new_revenue_cents ?? 0;
  const retentionTone =
    retention == null
      ? "neutral"
      : retention >= 70
      ? "positive"
      : retention <= 40
      ? "negative"
      : "neutral";
  const utilizationTone =
    utilization == null
      ? "neutral"
      : utilization >= 75
      ? "positive"
      : utilization <= 40
      ? "negative"
      : "neutral";

  const metricsCards = [
    {
      label: "Monthly recurring revenue",
      value: metrics ? formatCurrency(metrics.revenue_cents ?? 0) : "$0",
      trend: newRevenue
        ? `+${formatCurrency(newRevenue)} new this month`
        : "No new revenue logged yet",
      trendTone: (newRevenue ? "positive" : "neutral") as "positive" | "neutral" | "negative",
    },
    {
      label: "Active members",
      value: metrics?.active_members ?? 0,
      trend:
        retention != null
          ? `${retention}% 30d retention`
          : "Retention data not available",
      trendTone: retentionTone as "positive" | "neutral" | "negative",
    },
    {
      label: "Avg. class utilization",
      value: utilization != null ? `${utilization}%` : "—",
      trend:
        metrics?.total_classes != null
          ? `${metrics.total_classes} classes tracked`
          : "No classes tracked",
      trendTone: utilizationTone as "positive" | "neutral" | "negative",
    },
    {
      label: "Workouts logged (30d)",
      value: metrics?.total_workouts_logged ?? 0,
      trend:
        metrics?.total_sparring_sessions != null
          ? `${metrics.total_sparring_sessions} sparring sessions tracked`
          : "No sparring data",
      trendTone: (metrics?.total_sparring_sessions ? "positive" : "neutral") as "positive" | "neutral" | "negative",
    },
  ];

  const welcomeName =
    session.user.email?.split("@")[0] ?? session.user.email ?? "coach";

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Overview"
        title={`Welcome back, ${welcomeName}`}
        description="Here’s what’s happening across your classes, members, and revenue today."
        meta={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="neutral">
              Active members: {metrics?.active_members ?? 0}
            </Badge>
            <Badge variant="neutral">
              Utilization: {utilization != null ? `${utilization}%` : "—"}
            </Badge>
            <Badge variant="neutral">
              Retention: {retention != null ? `${retention}%` : "—"}
            </Badge>
          </div>
        }
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metricsCards.map((metric) => (
          <MetricCard
            key={metric.label}
            label={metric.label}
            value={metric.value}
            trend={metric.trend}
            trendTone={metric.trendTone}
          />
        ))}
      </section>

      {/* Churn Alert for Owners/Coaches */}
      {isOwnerOrCoach && churnData && churnData.totalAtRisk > 0 && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                </div>
                <div>
                  <CardTitle className="text-lg">At-Risk Members Alert</CardTitle>
                  <CardDescription>
                    {churnData.totalAtRisk} member{churnData.totalAtRisk === 1 ? "" : "s"} may be at risk of churning
                  </CardDescription>
                </div>
              </div>
              <Link href={`/${gym_slug}/churn`}>
                <Button variant="destructive" size="sm">
                  View Churn Rescue <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg border border-destructive/20 bg-white p-4">
                <div className="flex items-center gap-2 mb-1">
                  <div className="h-2 w-2 rounded-full bg-destructive" />
                  <p className="text-xs font-medium text-muted-foreground">High Risk</p>
                </div>
                <p className="text-2xl font-bold text-destructive">
                  {churnData.riskDistribution.high}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Need immediate attention
                </p>
              </div>
              <div className="rounded-lg border border-yellow-500/20 bg-white p-4">
                <div className="flex items-center gap-2 mb-1">
                  <div className="h-2 w-2 rounded-full bg-yellow-500" />
                  <p className="text-xs font-medium text-muted-foreground">Medium Risk</p>
                </div>
                <p className="text-2xl font-bold text-yellow-600">
                  {churnData.riskDistribution.medium}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Monitor closely
                </p>
              </div>
              <div className="rounded-lg border border-border bg-white p-4">
                <div className="flex items-center gap-2 mb-1">
                  <div className="h-2 w-2 rounded-full bg-muted-foreground" />
                  <p className="text-xs font-medium text-muted-foreground">Churn Rate</p>
                </div>
                <p className="text-2xl font-bold">
                  {churnData.churnRate}%
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  30+ days inactive
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Member Progress Widget */}
      {isMember && memberProgress && (
        <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          {/* Rings Widget */}
          <Rings
            ringProgress={{
              strike: Math.min(100, memberProgress.current_week_strike_xp || 0),
              defense: Math.min(100, memberProgress.current_week_defense_xp || 0),
              sparring: Math.min(100, memberProgress.current_week_sparring_xp || 0),
              conditioning: Math.min(100, memberProgress.current_week_conditioning_xp || 0),
            }}
            streakDays={memberProgress.streak_days || 0}
            level={memberProgress.current_level || 1}
            size="sm"
          />

          {/* Recent Activity & Progress Link */}
          <div className="space-y-4">
            {/* Stats Card */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Your Progress</CardTitle>
                  <Link href={`/${gym_slug}/progress`}>
                    <Button variant="ghost" size="sm">
                      View All <ArrowRight className="ml-1 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-lg bg-gradient-to-br from-purple-50 to-indigo-50 p-3">
                    <p className="text-xs text-muted-foreground">Total XP</p>
                    <p className="text-2xl font-bold text-purple-700">
                      {(memberProgress.total_xp || 0).toLocaleString()}
                    </p>
                    <div className="mt-1 flex items-center gap-1">
                      <LevelBadge level={memberProgress.current_level || 1} size="sm" />
                      <span className="text-xs text-muted-foreground">Level {memberProgress.current_level || 1}</span>
                    </div>
                  </div>
                  <div className="rounded-lg bg-gradient-to-br from-orange-50 to-red-50 p-3">
                    <p className="text-xs text-muted-foreground">Streak</p>
                    <p className="text-2xl font-bold text-orange-700">
                      {memberProgress.streak_days || 0}
                      <span className="text-sm font-normal text-muted-foreground ml-1">days</span>
                    </p>
                    {(memberProgress.streak_days || 0) > 0 && (
                      <div className="mt-1">
                        <StreakIndicator
                          streakDays={memberProgress.streak_days || 0}
                          size="sm"
                          animated
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Recent XP Activity */}
                {memberTransactions && memberTransactions.length > 0 && (
                  <div className="pt-2 border-t">
                    <p className="text-xs font-semibold text-muted-foreground mb-2">Recent Activity</p>
                    <div className="space-y-2">
                      {memberTransactions.slice(0, 3).map((transaction: any) => (
                        <div
                          key={transaction.id}
                          className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-sm">
                              {transaction.reason === "class_attendance" ? "🎓" :
                               transaction.reason === "workout_log" ? "💪" :
                               transaction.reason === "sparring_complete" ? "🥊" :
                               transaction.reason === "streak_bonus" ? "🔥" : "✨"}
                            </span>
                            <span className="text-xs text-gray-600 truncate">
                              {transaction.reason.replace(/_/g, " ")}
                            </span>
                          </div>
                          <Badge
                            variant={transaction.amount > 0 ? "default" : "destructive"}
                            className="font-bold text-xs"
                          >
                            +{transaction.amount} XP
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </section>
      )}

      <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Upcoming classes</CardTitle>
            <CardDescription>
              Keep classes capped and waitlists moving. Next five sessions shown.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {overview.upcomingClasses.length === 0 ? (
              <EmptyState
                tone="warm"
                title="No upcoming classes"
                description="Create a class template to populate your calendar."
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Class</TableHead>
                    <TableHead>Coach</TableHead>
                    <TableHead>Start</TableHead>
                    <TableHead>Capacity</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {overview.upcomingClasses.map((session: any) => {
                    const capacity = session.max_capacity ?? session.classes?.max_capacity;
                    const booked = session.total_bookings ?? 0;
                    const fill = capacity ? Math.min(100, Math.round((booked / capacity) * 100)) : 0;
                    return (
                      <TableRow key={session.id}>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-medium text-zinc-900">
                              {session.classes?.title ?? "Class"}
                            </span>
                            <span className="text-xs capitalize text-zinc-500">
                              {session.classes?.class_type?.replace("_", " ")}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-zinc-600">
                          {session.coach?.full_name ?? "Unassigned"}
                        </TableCell>
                        <TableCell className="text-sm text-zinc-600">
                          {formatDate(session.start_time, "long")}
                        </TableCell>
                        <TableCell>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-xs text-zinc-500">
                              <span>{booked} booked</span>
                              <span>{capacity ?? "—"} spots</span>
                            </div>
                            <Progress value={fill} />
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Latest members</CardTitle>
            <CardDescription>Recent joins and their current streaks.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {overview.newMembers.length === 0 ? (
              <EmptyState
                title="No recent signups"
                description="Invite prospects or launch a trial campaign to fill your roster."
              />
            ) : (
              overview.newMembers.map((member: any) => (
                <div
                  key={member.id}
                  className="flex items-start justify-between rounded-xl border border-[hsl(var(--border))]/70 bg-white/70 p-4 shadow-sm"
                >
                  <div>
                    <p className="font-medium text-zinc-900">{member.full_name}</p>
                    <p className="text-xs text-zinc-500">{member.email}</p>
                    <p className="mt-1 text-xs capitalize text-zinc-600">
                      {member.member_profiles?.experience_level
                        ? `${member.member_profiles.experience_level} • ${member.member_profiles.stance ?? "stance?"}`
                        : "Experience not set"}
                    </p>
                  </div>
                  <div className="text-right text-xs text-zinc-500">
                    <p className="capitalize">{member.role}</p>
                    <p>
                      Streak:{" "}
                      <span className="font-semibold text-zinc-900">
                        {member.member_profiles?.current_streak_days ?? 0}d
                      </span>
                    </p>
                    {member.member_subscriptions?.[0]?.status ? (
                      <p className="mt-1">
                        <Badge variant="secondary" className="capitalize">
                          {member.member_subscriptions[0].status}
                        </Badge>
                      </p>
                    ) : null}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Announcements</CardTitle>
            <CardDescription>
              Highlighted updates and pinned posts for your members.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {overview.announcements.length === 0 ? (
              <EmptyState
                title="No announcements yet"
                description="Share schedule changes, promotions, or fight nights to keep members in the loop."
              />
            ) : (
              overview.announcements.map((announcement: any) => (
                <div
                  key={announcement.id}
                  className="rounded-xl border border-[hsl(var(--border))]/70 bg-white/70 p-4 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-zinc-900">{announcement.title}</p>
                    <Badge
                      variant={
                        announcement.priority === "urgent"
                          ? "destructive"
                          : announcement.priority === "high"
                          ? "warning"
                          : "secondary"
                      }
                    >
                      {announcement.priority}
                    </Badge>
                  </div>
                  <p className="mt-2 text-xs text-zinc-500">
                    Published {formatDate(announcement.published_at ?? new Date().toISOString())}
                  </p>
                  {announcement.is_pinned ? (
                    <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-orange-600">
                      Pinned
                    </p>
                  ) : null}
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Action items</CardTitle>
            <CardDescription>Stay ahead with automated reminders.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-zinc-600">
            <div className="flex items-start gap-3 rounded-xl border border-[hsl(var(--border))]/70 bg-white/70 p-4 shadow-sm">
              <Badge variant="secondary" className="mt-1">
                Billing
              </Badge>
              <div>
                <p className="font-medium text-zinc-900">
                  Review failed payments &amp; expired cards
                </p>
                <p className="text-xs text-zinc-500">
                  Use the billing console to retry payments and notify members.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-[hsl(var(--border))]/70 bg-white/70 p-4 shadow-sm">
              <Badge variant="secondary" className="mt-1">
                Coaching
              </Badge>
              <div>
                <p className="font-medium text-zinc-900">
                  Assign coaches for open sparring sessions
                </p>
                <p className="text-xs text-zinc-500">
                  Check the sparring board to confirm upcoming matchups.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-[hsl(var(--border))]/70 bg-white/70 p-4 shadow-sm">
              <Badge variant="secondary" className="mt-1">
                Growth
              </Badge>
              <div>
                <p className="font-medium text-zinc-900">
                  Launch a trial campaign for next month
                </p>
                <p className="text-xs text-zinc-500">
                  Automate welcome journeys with built-in email sequences.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
