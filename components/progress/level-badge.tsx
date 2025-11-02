/**
 * Level Badge Component
 * Displays member's current level with tier-based coloring
 */

import { cn } from "@/lib/utils";

interface LevelBadgeProps {
  level: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  className?: string;
}

/**
 * Get badge color based on level tier
 * Bronze (1-10), Silver (11-25), Gold (26-50)
 */
function getLevelTierColor(level: number): string {
  if (level >= 26) {
    return "bg-gradient-to-br from-yellow-400 to-yellow-600 text-yellow-950";
  }
  if (level >= 11) {
    return "bg-gradient-to-br from-slate-300 to-slate-500 text-slate-900";
  }
  return "bg-gradient-to-br from-amber-500 to-amber-700 text-amber-950";
}

/**
 * Get size classes
 */
function getSizeClasses(size: "sm" | "md" | "lg"): {
  badge: string;
  text: string;
} {
  switch (size) {
    case "sm":
      return {
        badge: "h-6 min-w-[1.5rem] px-1.5",
        text: "text-xs font-semibold",
      };
    case "lg":
      return {
        badge: "h-10 min-w-[2.5rem] px-3",
        text: "text-lg font-bold",
      };
    default: // md
      return {
        badge: "h-8 min-w-[2rem] px-2",
        text: "text-sm font-bold",
      };
  }
}

export function LevelBadge({
  level,
  size = "md",
  showLabel = false,
  className,
}: LevelBadgeProps) {
  const tierColor = getLevelTierColor(level);
  const sizeClasses = getSizeClasses(size);

  return (
    <div
      className={cn(
        "inline-flex items-center justify-center rounded-full shadow-sm border-2 border-white/20",
        tierColor,
        sizeClasses.badge,
        className
      )}
      title={`Level ${level}`}
    >
      <span className={cn("leading-none", sizeClasses.text)}>
        {showLabel ? `Lv ${level}` : level}
      </span>
    </div>
  );
}

/**
 * Level Badge with Label (convenience component)
 */
export function LevelBadgeWithLabel({
  level,
  size = "md",
  className,
}: Omit<LevelBadgeProps, "showLabel">) {
  return <LevelBadge level={level} size={size} showLabel className={className} />;
}

/**
 * Get tier name for display
 */
export function getLevelTierName(level: number): string {
  if (level >= 26) return "Gold";
  if (level >= 11) return "Silver";
  return "Bronze";
}

/**
 * Level Badge with Tier Label
 */
export function LevelBadgeWithTier({
  level,
  size = "md",
  className,
}: Omit<LevelBadgeProps, "showLabel">) {
  const tierName = getLevelTierName(level);

  return (
    <div className={cn("inline-flex items-center gap-2", className)}>
      <LevelBadge level={level} size={size} />
      <span className="text-sm text-muted-foreground">{tierName} Tier</span>
    </div>
  );
}
