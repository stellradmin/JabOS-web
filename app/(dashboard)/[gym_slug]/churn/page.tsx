/**
 * Churn Rescue Dashboard
 * Manage at-risk members and interventions
 */

import { Suspense } from "react";
import { requireRole } from "@/lib/auth/session";
import {
  getAtRiskMembers,
  calculateRiskScores,
  getChurnAnalytics,
} from "@/server/actions/churn-actions";
import { ChurnDashboardClient } from "@/components/churn/churn-dashboard-client";
import { EnhancedStatsCards } from "@/components/churn/enhanced-stats-cards";
import { NudgeQueueManager } from "@/components/churn/nudge-queue-manager";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = {
  title: "Churn Rescue | JabOS",
  description: "Manage at-risk members and retention interventions",
};

async function ChurnStats() {
  const analytics = await getChurnAnalytics();

  if (!analytics.success || !analytics.data) {
    return null;
  }

  return <EnhancedStatsCards analytics={analytics.data} />;
}

async function AtRiskMembersList({
  searchParams,
}: {
  searchParams: { filter?: string };
}) {
  const filter = searchParams.filter as "low" | "medium" | "high" | undefined;
  const result = await getAtRiskMembers(filter);

  if (!result.success || !result.data) {
    return (
      <Card className="p-6">
        <div className="text-center py-8 text-muted-foreground">
          No at-risk members found
        </div>
      </Card>
    );
  }

  return <ChurnDashboardClient initialMembers={result.data} filter={filter} />;
}

export default async function ChurnRescuePage({
  searchParams,
}: {
  searchParams: { filter?: string };
}) {
  // Require owner or coach role
  await requireRole(["owner", "coach"]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Churn Rescue</h1>
          <p className="text-muted-foreground">
            Identify and engage at-risk members before they churn
          </p>
        </div>
        <form action={calculateRiskScores}>
          <Button type="submit">Recalculate Risk Scores</Button>
        </form>
      </div>

      {/* Stats Cards */}
      <Suspense
        fallback={
          <div className="grid gap-4 md:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <Card key={i} className="p-4">
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-8 w-16 mb-1" />
                <Skeleton className="h-3 w-32" />
              </Card>
            ))}
          </div>
        }
      >
        <ChurnStats />
      </Suspense>

      {/* At-Risk Members Table */}
      <Suspense
        fallback={
          <Card className="p-6">
            <Skeleton className="h-8 w-48 mb-4" />
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          </Card>
        }
      >
        <AtRiskMembersList searchParams={searchParams} />
      </Suspense>

      {/* Nudge Queue */}
      <Suspense
        fallback={
          <Card className="p-6">
            <Skeleton className="h-8 w-32 mb-4" />
            <div className="space-y-2">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          </Card>
        }
      >
        <NudgeQueueManager />
      </Suspense>
    </div>
  );
}
