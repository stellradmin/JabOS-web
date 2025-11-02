/**
 * Next Unlock Card Component
 * Shows what the member is working towards next
 */

"use client";

import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

interface NextUnlockCardProps {
  type: "level" | "achievement" | "sparring";
  currentValue: number;
  targetValue: number;
  reward: string;
  title?: string;
  description?: string;
  estimatedTime?: string; // e.g., "3 more classes" or "2 weeks"
  className?: string;
}

/**
 * Get icon based on unlock type
 */
function getUnlockIcon(type: string): string {
  switch (type) {
    case "level":
      return "⭐";
    case "achievement":
      return "🏆";
    case "sparring":
      return "🥊";
    default:
      return "🎯";
  }
}

/**
 * Get default title based on type
 */
function getDefaultTitle(type: string, targetValue: number): string {
  switch (type) {
    case "level":
      return `Level ${targetValue}`;
    case "achievement":
      return "Next Achievement";
    case "sparring":
      return "Sparring Unlock";
    default:
      return "Next Milestone";
  }
}

export function NextUnlockCard({
  type,
  currentValue,
  targetValue,
  reward,
  title,
  description,
  estimatedTime,
  className,
}: NextUnlockCardProps) {
  const progress = Math.min(100, Math.floor((currentValue / targetValue) * 100));
  const remaining = Math.max(0, targetValue - currentValue);
  const icon = getUnlockIcon(type);
  const displayTitle = title || getDefaultTitle(type, targetValue);

  return (
    <Card className={cn("border-purple-200 bg-gradient-to-br from-purple-50 to-indigo-50", className)}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 border-2 border-purple-300 text-2xl">
              <span>{icon}</span>
            </div>
            <div>
              <CardTitle className="text-lg">Coming Next</CardTitle>
              <CardDescription className="text-sm">{displayTitle}</CardDescription>
            </div>
          </div>
          <Badge variant="outline" className="border-purple-300 bg-purple-100 text-purple-700 font-bold">
            {reward}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-gray-700">Progress</span>
            <span className="font-bold text-purple-700">
              {currentValue} / {targetValue}
            </span>
          </div>
          <Progress value={progress} className="h-3" />
        </div>

        {/* Remaining */}
        <div className="flex items-center justify-between rounded-lg bg-white/70 px-4 py-3">
          <div>
            <p className="text-sm font-medium text-gray-700">
              {remaining} {type === "level" ? "XP" : "more"} to unlock
            </p>
            {estimatedTime && (
              <p className="text-xs text-muted-foreground mt-0.5">{estimatedTime}</p>
            )}
          </div>
          <div className="text-2xl">{progress}%</div>
        </div>

        {/* Description */}
        {description && (
          <p className="text-sm text-muted-foreground border-t border-purple-100 pt-3">
            {description}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

/**
 * Multiple Next Unlocks (compact list)
 */
export function NextUnlocksList({
  unlocks,
  className,
}: {
  unlocks: Array<NextUnlockCardProps>;
  className?: string;
}) {
  return (
    <div className={cn("space-y-3", className)}>
      {unlocks.map((unlock, index) => (
        <NextUnlockCard key={index} {...unlock} />
      ))}
    </div>
  );
}
