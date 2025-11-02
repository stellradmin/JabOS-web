/**
 * Streak Indicator Component
 * Displays consecutive training days with flame icon and animations
 */

import { cn } from "@/lib/utils";

interface StreakIndicatorProps {
  streakDays: number;
  showLabel?: boolean;
  animated?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * Get flame color intensity based on streak length
 */
function getStreakColor(days: number): string {
  if (days >= 90) return "text-red-600"; // 90+ days: intense red
  if (days >= 30) return "text-orange-500"; // 30+ days: orange
  if (days >= 7) return "text-yellow-500"; // 7+ days: yellow
  if (days >= 3) return "text-amber-400"; // 3+ days: light amber
  return "text-gray-400"; // < 3 days: muted
}

/**
 * Get size classes
 */
function getSizeClasses(size: "sm" | "md" | "lg"): {
  icon: string;
  text: string;
} {
  switch (size) {
    case "sm":
      return {
        icon: "text-base",
        text: "text-xs font-semibold",
      };
    case "lg":
      return {
        icon: "text-3xl",
        text: "text-xl font-bold",
      };
    default: // md
      return {
        icon: "text-2xl",
        text: "text-base font-bold",
      };
  }
}

export function StreakIndicator({
  streakDays,
  showLabel = false,
  animated = true,
  size = "md",
  className,
}: StreakIndicatorProps) {
  const flameColor = getStreakColor(streakDays);
  const sizeClasses = getSizeClasses(size);

  // Show animation for streaks >= 7 days
  const shouldAnimate = animated && streakDays >= 7;

  return (
    <div
      className={cn("inline-flex items-center gap-1.5", className)}
      title={`${streakDays}-day training streak`}
    >
      <span
        className={cn(
          "leading-none transition-colors duration-300",
          flameColor,
          sizeClasses.icon,
          shouldAnimate && "animate-pulse"
        )}
        aria-label="Streak flame"
      >
        🔥
      </span>
      <span
        className={cn(
          "leading-none tabular-nums",
          flameColor,
          sizeClasses.text
        )}
      >
        {streakDays}
        {showLabel && <span className="ml-1 text-muted-foreground">days</span>}
      </span>
    </div>
  );
}

/**
 * Streak Indicator with full label
 */
export function StreakIndicatorWithLabel({
  streakDays,
  size = "md",
  animated = true,
  className,
}: Omit<StreakIndicatorProps, "showLabel">) {
  return (
    <StreakIndicator
      streakDays={streakDays}
      showLabel
      animated={animated}
      size={size}
      className={className}
    />
  );
}

/**
 * Streak message helper (for tooltips/descriptions)
 */
export function getStreakMessage(days: number): string {
  if (days === 0) return "Start your training streak today!";
  if (days === 1) return "1-day streak! Keep it going!";
  if (days >= 90) return `${days}-day streak! Legendary dedication! 🏆`;
  if (days >= 30) return `${days}-day streak! You're unstoppable! 💪`;
  if (days >= 7) return `${days}-day streak! You're on fire! 🔥`;
  return `${days}-day streak! Keep going!`;
}

/**
 * Streak Card (for dashboard display)
 */
export function StreakCard({
  streakDays,
  className,
}: {
  streakDays: number;
  className?: string;
}) {
  const message = getStreakMessage(streakDays);

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg border bg-card p-4 shadow-sm",
        className
      )}
    >
      <StreakIndicator streakDays={streakDays} size="lg" animated />
      <div className="flex-1">
        <p className="text-sm font-medium text-muted-foreground">Current Streak</p>
        <p className="text-xs text-muted-foreground mt-0.5">{message}</p>
      </div>
    </div>
  );
}
