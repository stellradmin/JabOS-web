/**
 * Achievement Card Component
 * Displays individual achievements with locked/unlocked states
 */

"use client";

import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { format } from "date-fns";

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon?: string;
  xp_reward: number;
  trigger_type: string;
  trigger_value?: number;
}

interface AchievementCardProps {
  achievement: Achievement;
  earned?: boolean;
  earnedAt?: Date | string;
  progress?: number; // For achievements with numeric triggers (0-100)
  currentValue?: number; // Current progress value (e.g., 15 out of 25 classes)
  className?: string;
}

/**
 * Get default icon based on achievement type
 */
function getDefaultIcon(triggerType: string): string {
  switch (triggerType) {
    case "class_count":
      return "🎯";
    case "streak_days":
      return "🔥";
    case "sparring_count":
      return "🥊";
    case "level_reached":
      return "⭐";
    case "workout_count":
      return "💪";
    case "ring_completion":
      return "💎";
    default:
      return "🏆";
  }
}

/**
 * Format earned date
 */
function formatEarnedDate(date: Date | string): string {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  return format(dateObj, "MMM d, yyyy");
}

export function AchievementCard({
  achievement,
  earned = false,
  earnedAt,
  progress,
  currentValue,
  className,
}: AchievementCardProps) {
  const icon = achievement.icon || getDefaultIcon(achievement.trigger_type);
  const hasProgress = progress !== undefined && !earned;

  return (
    <Card
      className={cn(
        "relative overflow-hidden transition-all duration-300",
        earned
          ? "border-yellow-200 bg-gradient-to-br from-yellow-50 to-amber-50 shadow-sm hover:shadow-md"
          : "border-gray-200 bg-gray-50 opacity-75 grayscale hover:opacity-90",
        className
      )}
    >
      {/* Lock overlay for locked achievements */}
      {!earned && (
        <div className="absolute top-2 right-2 z-10">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-600 text-white shadow-sm">
            <span className="text-sm">🔒</span>
          </div>
        </div>
      )}

      {/* Earned badge */}
      {earned && earnedAt && (
        <div className="absolute top-2 right-2 z-10">
          <Badge variant="secondary" className="bg-green-600 text-white">
            ✓ Earned
          </Badge>
        </div>
      )}

      <CardHeader className="pb-3">
        <div className="flex items-start gap-3">
          {/* Icon */}
          <div
            className={cn(
              "flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full text-3xl shadow-sm",
              earned ? "bg-yellow-100 border-2 border-yellow-300" : "bg-gray-200 border-2 border-gray-300"
            )}
          >
            <span>{icon}</span>
          </div>

          {/* Title and description */}
          <div className="flex-1 min-w-0">
            <CardTitle className={cn("text-lg", earned ? "text-gray-900" : "text-gray-600")}>
              {achievement.name}
            </CardTitle>
            <CardDescription className={cn("mt-1 text-sm", earned ? "text-gray-700" : "text-gray-500")}>
              {achievement.description}
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Progress bar (for numeric achievements) */}
        {hasProgress && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-medium">
                {currentValue !== undefined && achievement.trigger_value
                  ? `${currentValue} / ${achievement.trigger_value}`
                  : `${progress}%`}
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        )}

        {/* XP Reward */}
        <div className="flex items-center justify-between rounded-lg bg-white/50 px-3 py-2 text-sm">
          <span className={cn("font-medium", earned ? "text-gray-700" : "text-gray-500")}>
            Reward
          </span>
          <Badge
            variant="outline"
            className={cn(
              "font-bold",
              earned ? "border-purple-300 bg-purple-50 text-purple-700" : "border-gray-300 text-gray-600"
            )}
          >
            +{achievement.xp_reward} XP
          </Badge>
        </div>

        {/* Earned date */}
        {earned && earnedAt && (
          <div className="flex items-center justify-center pt-2 text-xs text-muted-foreground">
            <span>Earned on {formatEarnedDate(earnedAt)}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/**
 * Achievement Grid (for displaying multiple achievements)
 */
export function AchievementGrid({
  achievements,
  earnedAchievements,
  className,
}: {
  achievements: Achievement[];
  earnedAchievements?: Array<{ achievement_id: string; earned_at: string }>;
  className?: string;
}) {
  // Create a map of earned achievements for quick lookup
  const earnedMap = new Map(
    earnedAchievements?.map((ea) => [ea.achievement_id, ea.earned_at]) || []
  );

  // Sort: earned first, then by XP reward
  const sortedAchievements = [...achievements].sort((a, b) => {
    const aEarned = earnedMap.has(a.id);
    const bEarned = earnedMap.has(b.id);

    if (aEarned && !bEarned) return -1;
    if (!aEarned && bEarned) return 1;
    return b.xp_reward - a.xp_reward;
  });

  return (
    <div className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {sortedAchievements.map((achievement) => {
        const earnedAt = earnedMap.get(achievement.id);
        return (
          <AchievementCard
            key={achievement.id}
            achievement={achievement}
            earned={!!earnedAt}
            earnedAt={earnedAt ? new Date(earnedAt) : undefined}
          />
        );
      })}
    </div>
  );
}

/**
 * Recent Achievements List (compact view)
 */
export function RecentAchievements({
  achievements,
  limit = 3,
  className,
}: {
  achievements: Array<{
    achievement: Achievement;
    earned_at: string;
  }>;
  limit?: number;
  className?: string;
}) {
  const recentAchievements = achievements.slice(0, limit);

  return (
    <div className={cn("space-y-3", className)}>
      {recentAchievements.map((item) => (
        <div
          key={item.achievement.id}
          className="flex items-center gap-3 rounded-lg border border-yellow-200 bg-gradient-to-r from-yellow-50 to-amber-50 p-3"
        >
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-yellow-100 border border-yellow-300 text-xl">
            <span>{item.achievement.icon || getDefaultIcon(item.achievement.trigger_type)}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-gray-900 truncate">{item.achievement.name}</p>
            <p className="text-xs text-muted-foreground">
              {formatEarnedDate(item.earned_at)} • +{item.achievement.xp_reward} XP
            </p>
          </div>
          <Badge variant="secondary" className="bg-green-600 text-white flex-shrink-0">
            ✓
          </Badge>
        </div>
      ))}
    </div>
  );
}
