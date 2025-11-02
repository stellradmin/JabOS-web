/**
 * XP Transaction Feed Component
 * Displays recent XP activity with icons and descriptions
 */

"use client";

import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDistanceToNow } from "date-fns";

interface XPTransaction {
  id: string;
  amount: number;
  reason: string;
  metadata?: Record<string, any>;
  created_at: string;
}

interface XPTransactionFeedProps {
  transactions: XPTransaction[];
  limit?: number;
  showHeader?: boolean;
  maxHeight?: string;
  className?: string;
}

/**
 * Get icon based on transaction reason
 */
function getReasonIcon(reason: string): string {
  switch (reason) {
    case "class_attendance":
      return "🎓";
    case "workout_log":
      return "💪";
    case "sparring_complete":
      return "🥊";
    case "streak_bonus":
      return "🔥";
    case "milestone_10_classes":
    case "milestone_25_classes":
    case "milestone_50_classes":
    case "milestone_100_classes":
      return "🎯";
    case "first_sparring_match":
      return "🥇";
    case "level_up":
      return "⭐";
    case "manual_adjustment":
      return "✏️";
    default:
      return "✨";
  }
}

/**
 * Get human-readable reason description
 */
function getReasonDescription(reason: string, metadata?: Record<string, any>): string {
  switch (reason) {
    case "class_attendance":
      return metadata?.class_name
        ? `Attended ${metadata.class_name}`
        : "Class attendance";
    case "workout_log":
      return metadata?.workout_type
        ? `Logged ${metadata.workout_type} workout`
        : "Workout logged";
    case "sparring_complete":
      return metadata?.rounds
        ? `Completed ${metadata.rounds}-round sparring`
        : "Sparring completed";
    case "streak_bonus":
      return metadata?.streak_days
        ? `${metadata.streak_days}-day streak bonus`
        : "Streak bonus";
    case "milestone_10_classes":
      return "🎉 10 Classes Milestone";
    case "milestone_25_classes":
      return "🎉 25 Classes Milestone";
    case "milestone_50_classes":
      return "🎉 50 Classes Milestone";
    case "milestone_100_classes":
      return "🎉 100 Classes Milestone";
    case "first_sparring_match":
      return "🎉 First Sparring Match";
    case "level_up":
      return "⭐ Level Up!";
    case "manual_adjustment":
      return "Manual XP adjustment";
    default:
      return "XP earned";
  }
}

/**
 * Format time ago
 */
function formatTimeAgo(dateString: string): string {
  try {
    return formatDistanceToNow(new Date(dateString), { addSuffix: true });
  } catch {
    return "Recently";
  }
}

/**
 * Single transaction row
 */
function TransactionRow({ transaction }: { transaction: XPTransaction }) {
  const icon = getReasonIcon(transaction.reason);
  const description = getReasonDescription(transaction.reason, transaction.metadata);
  const isPositive = transaction.amount > 0;
  const isMilestone = transaction.reason.includes("milestone") || transaction.reason === "first_sparring_match";

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg p-3 transition-colors hover:bg-gray-50",
        isMilestone && "bg-gradient-to-r from-yellow-50 to-amber-50 border border-yellow-200"
      )}
    >
      {/* Icon */}
      <div
        className={cn(
          "flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-xl",
          isMilestone
            ? "bg-yellow-100 border-2 border-yellow-300"
            : "bg-gray-100 border-2 border-gray-200"
        )}
      >
        <span>{icon}</span>
      </div>

      {/* Description */}
      <div className="flex-1 min-w-0">
        <p className={cn("font-medium text-sm truncate", isMilestone && "text-gray-900")}>
          {description}
        </p>
        <p className="text-xs text-muted-foreground">{formatTimeAgo(transaction.created_at)}</p>
      </div>

      {/* XP Amount */}
      <Badge
        variant={isPositive ? "default" : "destructive"}
        className={cn(
          "font-bold flex-shrink-0",
          isPositive && "bg-green-600 hover:bg-green-700",
          isMilestone && "bg-purple-600 hover:bg-purple-700"
        )}
      >
        {isPositive ? "+" : ""}
        {transaction.amount} XP
      </Badge>
    </div>
  );
}

export function XPTransactionFeed({
  transactions,
  limit,
  showHeader = true,
  maxHeight = "400px",
  className,
}: XPTransactionFeedProps) {
  const displayedTransactions = limit ? transactions.slice(0, limit) : transactions;

  // Calculate total XP in feed
  const totalXP = displayedTransactions.reduce((sum, t) => sum + t.amount, 0);

  return (
    <Card className={className}>
      {showHeader && (
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Recent Activity</CardTitle>
              <CardDescription>Your latest XP gains</CardDescription>
            </div>
            <Badge variant="outline" className="font-bold">
              +{totalXP} XP
            </Badge>
          </div>
        </CardHeader>
      )}

      <CardContent className={cn(!showHeader && "pt-6")}>
        {displayedTransactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="text-4xl mb-2">📊</div>
            <p className="text-sm text-muted-foreground">
              No recent activity yet.
              <br />
              Start training to earn XP!
            </p>
          </div>
        ) : (
          <ScrollArea style={{ maxHeight }} className="pr-4">
            <div className="space-y-2">
              {displayedTransactions.map((transaction) => (
                <TransactionRow key={transaction.id} transaction={transaction} />
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}

/**
 * Compact XP Feed (for dashboard widget)
 */
export function XPTransactionFeedCompact({
  transactions,
  limit = 5,
  className,
}: {
  transactions: XPTransaction[];
  limit?: number;
  className?: string;
}) {
  return (
    <XPTransactionFeed
      transactions={transactions}
      limit={limit}
      showHeader={false}
      maxHeight="300px"
      className={className}
    />
  );
}
