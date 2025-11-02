/**
 * Progress Components Index
 * Centralized exports for all progress/gamification components
 */

// Core progress display components
export { Rings, RingsCompact } from "./rings";
export { LevelBadge } from "./level-badge";
export { StreakIndicator } from "./streak-indicator";

// Achievement components
export {
  AchievementCard,
  AchievementGrid,
  RecentAchievements,
} from "./achievement-card";

// Milestone & unlock components
export { NextUnlockCard, NextUnlocksList } from "./next-unlock-card";

// Activity feed components
export {
  XPTransactionFeed,
  XPTransactionFeedCompact,
} from "./xp-transaction-feed";

// Notification/toast functions
export {
  showAchievementNotification,
  showXPNotification,
  showLevelUpNotification,
  showStreakMilestoneNotification,
} from "./achievement-notification";

// React Query hooks (re-exported for convenience)
export {
  useProgress,
  useXPTransactions,
  useMemberAchievements,
  useOrganizationAchievements,
  useXPProgress,
  useRingProgress,
  useSparringEligibility,
} from "@/hooks/useProgress";
