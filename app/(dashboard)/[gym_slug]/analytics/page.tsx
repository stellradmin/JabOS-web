import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { getAnalyticsSnapshots } from "@/server/db/analytics";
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
import { PageHeader } from "@/components/ui/page-header";
import { MetricCard, type MetricCardProps } from "@/components/ui/metric-card";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function AnalyticsPage({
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
    redirect(`/${session.organization.slug}/analytics`);
  }

  const snapshots = await getAnalyticsSnapshots(session.organization.id, 30);
  const latest = snapshots.length > 0 ? snapshots[0] : null;
  const previous = snapshots.length > 1 ? snapshots[1] : null;

  // Type assertion for analytics data
  type AnalyticsSnapshot = {
    revenue_cents?: number | null;
    total_members?: number | null;
    retention_rate_30d?: number | null;
    [key: string]: any;
  };

  const latestTyped = latest as AnalyticsSnapshot | null;
  const previousTyped = previous as AnalyticsSnapshot | null;

  const revenueChange = (latestTyped?.revenue_cents ?? 0) - (previousTyped?.revenue_cents ?? 0);

  const memberChange = (latestTyped?.total_members ?? 0) - (previousTyped?.total_members ?? 0);

  const retentionChange =
    latestTyped?.retention_rate_30d != null && previousTyped?.retention_rate_30d != null
      ? (latestTyped.retention_rate_30d ?? 0) - (previousTyped.retention_rate_30d ?? 0)
      : null;

  type SummaryMetric = Pick<
    MetricCardProps,
    "label" | "value" | "trend" | "trendTone" | "hint"
  >;

  const summaryCards: SummaryMetric[] = latestTyped
    ? [
        {
          label: "Monthly revenue",
          value: formatCurrency(latestTyped.revenue_cents ?? 0),
          trend:
            previous && revenueChange !== 0
              ? `${revenueChange > 0 ? "+" : "-"}${formatCurrency(Math.abs(revenueChange))} vs prior snapshot`
              : "No change vs prior snapshot",
          trendTone:
            revenueChange > 0 ? "positive" : revenueChange < 0 ? "negative" : "neutral",
        },
        {
          label: "Total members",
          value: latestTyped.total_members,
          trend:
            previous && memberChange !== 0
              ? `${memberChange > 0 ? "+" : ""}${memberChange} vs previous snapshot`
              : "No change vs previous snapshot",
          trendTone:
            memberChange > 0 ? "positive" : memberChange < 0 ? "negative" : "neutral",
        },
        {
          label: "30d retention",
          value:
            latestTyped.retention_rate_30d != null ? `${latestTyped.retention_rate_30d}%` : "—",
          hint: `60d ${latestTyped.retention_rate_60d ?? "—"}% • 90d ${
            latestTyped.retention_rate_90d ?? "—"
          }%`,
          trend:
            retentionChange != null
              ? `${retentionChange > 0 ? "+" : ""}${retentionChange}% vs prior`
              : "No previous retention data",
          trendTone:
            retentionChange != null
              ? retentionChange > 0
                ? "positive"
                : retentionChange < 0
                ? "negative"
                : "neutral"
              : "neutral",
        },
        {
          label: "Avg. class utilization",
          value:
            latestTyped.avg_capacity_utilization != null
              ? `${latestTyped.avg_capacity_utilization}%`
              : "—",
          trend: `${latestTyped.total_classes} classes • ${latestTyped.total_bookings} bookings`,
          trendTone:
            latestTyped.avg_capacity_utilization != null
              ? latestTyped.avg_capacity_utilization >= 75
                ? "positive"
                : latestTyped.avg_capacity_utilization <= 40
                ? "negative"
                : "neutral"
              : "neutral",
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Insights"
        title="Analytics"
        description="Track growth, utilization, and retention. Metrics update daily from gym activity."
        meta={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="neutral">Window: 30 days</Badge>
            {latestTyped ? (
              <Badge variant="neutral">
                Latest snapshot: {formatDate(latestTyped.date, "short")}
              </Badge>
            ) : null}
          </div>
        }
      />

      {latestTyped ? (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((metric) => (
            <MetricCard
              key={metric.label}
              label={metric.label}
              value={metric.value}
              trend={metric.trend}
              trendTone={metric.trendTone}
              hint={metric.hint}
            />
          ))}
        </section>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Daily performance snapshots</CardTitle>
          <CardDescription>Last 30 days of core metrics.</CardDescription>
        </CardHeader>
        <CardContent>
          {snapshots.length === 0 ? (
            <EmptyState
              title="No analytics data yet"
              description="Metrics appear once members attend classes and log workouts."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Members</TableHead>
                  <TableHead>Attendance</TableHead>
                  <TableHead>Revenue</TableHead>
                  <TableHead>Retention (30d)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {snapshots.map((snapshot: AnalyticsSnapshot) => (
                  <TableRow key={snapshot.id}>
                    <TableCell className="text-sm text-zinc-600">
                      {formatDate(snapshot.date, "short")}
                    </TableCell>
                    <TableCell className="text-sm text-zinc-600">
                      {snapshot.total_members} total • {snapshot.active_members} active
                    </TableCell>
                    <TableCell className="text-sm text-zinc-600">
                      {snapshot.total_attendance} attended / {snapshot.total_classes} classes
                    </TableCell>
                    <TableCell className="text-sm text-zinc-600">
                      {formatCurrency(snapshot.revenue_cents ?? 0)}
                    </TableCell>
                    <TableCell className="text-sm text-zinc-600">
                      {snapshot.retention_rate_30d ?? "—"}%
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
