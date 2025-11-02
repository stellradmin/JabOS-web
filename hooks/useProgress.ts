/**
 * useProgress Hook
 * React Query hook for fetching member progress data (XP, level, rings, streak)
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getMemberProgress,
  getXPTransactions,
  getMemberAchievements,
  getOrganizationAchievements,
  getSparringEligibility,
} from "@/server/actions/progress-actions";
import { progressKeys } from "@/lib/query-keys";

/**
 * Fetch member's progress (XP, level, rings, streak)
 */
export function useProgress(memberId?: string) {
  return useQuery({
    queryKey: progressKeys.detail(memberId || "me"),
    queryFn: async () => {
      const result = await getMemberProgress(memberId);
      if (!result.success || !result.data) {
        throw new Error(result.error || "Failed to fetch progress");
      }
      return result.data;
    },
    staleTime: 30 * 1000, // 30 seconds
    gcTime: 5 * 60 * 1000, // 5 minutes (formerly cacheTime)
  });
}

/**
 * Fetch XP transaction history
 */
export function useXPTransactions(memberId?: string, limit: number = 50) {
  return useQuery({
    queryKey: progressKeys.transactions(memberId || "me", limit),
    queryFn: async () => {
      const result = await getXPTransactions(memberId, limit);
      if (!result.success || !result.data) {
        throw new Error(result.error || "Failed to fetch XP transactions");
      }
      return result.data;
    },
    staleTime: 10 * 1000, // 10 seconds (recent activity)
    gcTime: 5 * 60 * 1000,
  });
}

/**
 * Fetch member's earned achievements
 */
export function useMemberAchievements(memberId?: string) {
  return useQuery({
    queryKey: progressKeys.memberAchievements(memberId || "me"),
    queryFn: async () => {
      const result = await getMemberAchievements(memberId);
      if (!result.success || !result.data) {
        throw new Error(result.error || "Failed to fetch achievements");
      }
      return result.data;
    },
    staleTime: 60 * 1000, // 1 minute
    gcTime: 10 * 60 * 1000,
  });
}

/**
 * Fetch all available achievements for the organization
 */
export function useOrganizationAchievements() {
  return useQuery({
    queryKey: progressKeys.orgAchievements(),
    queryFn: async () => {
      const result = await getOrganizationAchievements();
      if (!result.success || !result.data) {
        throw new Error(result.error || "Failed to fetch organization achievements");
      }
      return result.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes (achievements rarely change)
    gcTime: 30 * 60 * 1000,
  });
}

/**
 * Fetch sparring eligibility status
 */
export function useSparringEligibility(memberId?: string) {
  return useQuery({
    queryKey: progressKeys.sparringEligibility(memberId || "me"),
    queryFn: async () => {
      const result = await getSparringEligibility(memberId);
      if (!result.success || !result.data) {
        throw new Error(result.error || "Failed to check sparring eligibility");
      }
      return result.data;
    },
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
  });
}

/**
 * Calculate XP progress to next level
 */
export function useXPProgress(memberId?: string) {
  const { data: progress } = useProgress(memberId);

  if (!progress) {
    return {
      percentage: 0,
      current: 0,
      needed: 100,
      remaining: 100,
    };
  }

  const currentLevelThreshold = progress.xp_for_next_level -
    (progress.xp_for_next_level - progress.total_xp);
  const xpInCurrentLevel = progress.total_xp - currentLevelThreshold;
  const xpNeededForLevel = progress.xp_for_next_level - currentLevelThreshold;

  const percentage = Math.min(100, Math.floor((xpInCurrentLevel / xpNeededForLevel) * 100));
  const remaining = progress.xp_for_next_level - progress.total_xp;

  return {
    percentage,
    current: xpInCurrentLevel,
    needed: xpNeededForLevel,
    remaining: Math.max(0, remaining),
  };
}

/**
 * Get progress data for all rings
 */
export function useRingProgress(memberId?: string) {
  const { data: progress } = useProgress(memberId);

  if (!progress || !progress.weekly_ring_progress) {
    return {
      strike: 0,
      defense: 0,
      sparring: 0,
      conditioning: 0,
    };
  }

  return progress.weekly_ring_progress;
}
