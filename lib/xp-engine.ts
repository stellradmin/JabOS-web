/**
 * XP Calculation Engine
 * Handles all XP calculations, bonuses, and milestone detection
 */

import { ExperienceLevel } from "@/types";

// =============================================================================
// TYPES
// =============================================================================

export interface OrgXPSettings {
  enabled: boolean;
  ring_categories: {
    strike: string[];
    defense: string[];
    sparring: string[];
    conditioning: string[];
  };
  tier_weights: {
    beginner: number;
    intermediate: number;
    advanced: number;
    pro: number;
  };
  streak_multipliers: {
    [key: string]: number; // e.g., "7": 1.25, "30": 1.5
  };
  milestone_classes: number[];
  level_thresholds: number[];
  ring_completion_target: number;
  variety_bonus_xp: number;
}

export interface MemberProgress {
  total_xp: number;
  current_level: number;
  xp_for_next_level: number;
  last_activity_date: string | null;
  weekly_ring_progress: {
    strike: number;
    defense: number;
    sparring: number;
    conditioning: number;
  };
  week_start_date: string | null;
}

export interface XPAward {
  amount: number;
  reason: string;
  breakdown: {
    base: number;
    variety_bonus?: number;
    streak_bonus?: number;
    milestone_bonus?: number;
  };
  metadata: {
    ring_type?: string;
    class_name?: string;
    tier?: string;
    streak_days?: number;
    milestone_reached?: number;
  };
}

export type RingType = "strike" | "defense" | "sparring" | "conditioning";

// =============================================================================
// XP ENGINE
// =============================================================================

export class XPEngine {
  /**
   * Calculate XP award for class attendance
   */
  static calculateClassXP(params: {
    className: string;
    classType: string;
    tier: ExperienceLevel;
    orgSettings: OrgXPSettings;
    currentStreak: number;
    weeklyRingProgress: MemberProgress["weekly_ring_progress"];
    totalClasses: number;
  }): XPAward {
    const { className, classType, tier, orgSettings, currentStreak, weeklyRingProgress, totalClasses } = params;

    // 1. Base XP from tier
    const baseXP = orgSettings.tier_weights[tier] || 30;

    // 2. Determine ring type
    const ringType = this.getRingType(classType, orgSettings);

    // 3. Variety bonus (first time hitting this ring type this week)
    let varietyBonus = 0;
    if (ringType && weeklyRingProgress[ringType] === 0) {
      varietyBonus = orgSettings.variety_bonus_xp || 10;
    }

    // 4. Streak multiplier
    const streakMultiplier = this.getStreakMultiplier(currentStreak, orgSettings);
    const streakBonus = Math.floor((baseXP + varietyBonus) * (streakMultiplier - 1));

    // 5. Check for milestone
    const milestone = this.checkClassMilestone(totalClasses + 1, orgSettings);
    const milestoneBonus = milestone ? this.getMilestoneXP(milestone) : 0;

    // Calculate total
    const totalXP = baseXP + varietyBonus + streakBonus + milestoneBonus;

    return {
      amount: totalXP,
      reason: "class_attendance",
      breakdown: {
        base: baseXP,
        variety_bonus: varietyBonus > 0 ? varietyBonus : undefined,
        streak_bonus: streakBonus > 0 ? streakBonus : undefined,
        milestone_bonus: milestoneBonus > 0 ? milestoneBonus : undefined,
      },
      metadata: {
        ring_type: ringType || undefined,
        class_name: className,
        tier,
        streak_days: currentStreak,
        milestone_reached: milestone || undefined,
      },
    };
  }

  /**
   * Calculate XP award for workout log
   */
  static calculateWorkoutXP(params: {
    workoutType: string;
    durationMinutes: number;
    intensityLevel?: string;
    orgSettings: OrgXPSettings;
  }): XPAward {
    const { workoutType, durationMinutes, intensityLevel, orgSettings } = params;

    // Base XP: 1 XP per minute (capped at 90 minutes)
    const baseXP = Math.min(durationMinutes, 90);

    // Intensity bonus
    const intensityMultiplier = intensityLevel === "high" ? 1.2 : intensityLevel === "medium" ? 1.0 : 0.8;
    const totalXP = Math.floor(baseXP * intensityMultiplier);

    // Determine ring type from workout
    const ringType = this.getRingTypeFromWorkout(workoutType, orgSettings);

    return {
      amount: totalXP,
      reason: "workout_log",
      breakdown: {
        base: totalXP,
      },
      metadata: {
        ring_type: ringType || undefined,
        workout_type: workoutType,
        duration_minutes: durationMinutes,
      },
    };
  }

  /**
   * Calculate XP award for completed sparring match
   */
  static calculateSparringXP(params: {
    rounds: number;
    isLightSparring: boolean;
    orgSettings: OrgXPSettings;
  }): XPAward {
    const { rounds, isLightSparring, orgSettings } = params;

    // Base: 50 XP per round
    const baseXP = rounds * 50;

    // Light sparring is worth less
    const adjustedXP = isLightSparring ? Math.floor(baseXP * 0.75) : baseXP;

    return {
      amount: adjustedXP,
      reason: "sparring_complete",
      breakdown: {
        base: adjustedXP,
      },
      metadata: {
        ring_type: "sparring",
        rounds,
        is_light_sparring: isLightSparring,
      },
    };
  }

  /**
   * Get streak multiplier based on current streak
   */
  static getStreakMultiplier(streakDays: number, orgSettings: OrgXPSettings): number {
    const multipliers = orgSettings.streak_multipliers;

    // Sort thresholds descending
    const thresholds = Object.keys(multipliers)
      .map((k) => parseInt(k))
      .sort((a, b) => b - a);

    // Find highest threshold that streak has reached
    for (const threshold of thresholds) {
      if (streakDays >= threshold) {
        return multipliers[threshold.toString()] || 1.0;
      }
    }

    return 1.0; // No bonus
  }

  /**
   * Check if this class count hits a milestone
   */
  static checkClassMilestone(totalClasses: number, orgSettings: OrgXPSettings): number | null {
    const milestones = orgSettings.milestone_classes;

    if (milestones.includes(totalClasses)) {
      return totalClasses;
    }

    return null;
  }

  /**
   * Get XP reward for reaching a milestone
   */
  static getMilestoneXP(milestone: number): number {
    // Scaling rewards
    if (milestone >= 500) return 1000;
    if (milestone >= 250) return 500;
    if (milestone >= 100) return 300;
    if (milestone >= 50) return 200;
    if (milestone >= 25) return 150;
    if (milestone >= 10) return 100;
    return 50;
  }

  /**
   * Determine ring type from class type
   */
  static getRingType(classType: string, orgSettings: OrgXPSettings): RingType | null {
    const { ring_categories } = orgSettings;

    // Check each ring category
    for (const [ringType, classTypes] of Object.entries(ring_categories)) {
      if (classTypes.includes(classType)) {
        return ringType as RingType;
      }
    }

    // Fallback: try to infer from class type name
    const lowerType = classType.toLowerCase();
    if (lowerType.includes("spar")) return "sparring";
    if (lowerType.includes("conditioning") || lowerType.includes("cardio")) return "conditioning";
    if (lowerType.includes("defense") || lowerType.includes("footwork")) return "defense";
    if (lowerType.includes("technique") || lowerType.includes("pad") || lowerType.includes("bag")) return "strike";

    return null;
  }

  /**
   * Determine ring type from workout type
   */
  static getRingTypeFromWorkout(workoutType: string, orgSettings: OrgXPSettings): RingType | null {
    const lowerType = workoutType.toLowerCase();

    if (lowerType.includes("spar")) return "sparring";
    if (lowerType.includes("conditioning") || lowerType.includes("cardio") || lowerType.includes("strength")) {
      return "conditioning";
    }
    if (lowerType.includes("footwork") || lowerType.includes("defense")) return "defense";
    if (lowerType.includes("bag") || lowerType.includes("mitt") || lowerType.includes("shadowbox")) return "strike";

    return null;
  }

  /**
   * Calculate ring progress percentage
   */
  static calculateRingProgress(
    ringType: RingType,
    weeklyCount: number,
    orgSettings: OrgXPSettings
  ): number {
    const target = orgSettings.ring_completion_target || 4;
    return Math.min(100, Math.floor((weeklyCount / target) * 100));
  }

  /**
   * Check if all rings are complete for the week
   */
  static areAllRingsComplete(ringProgress: MemberProgress["weekly_ring_progress"]): boolean {
    return Object.values(ringProgress).every((progress) => progress >= 100);
  }

  /**
   * Get XP needed for next level
   */
  static getXPForNextLevel(currentLevel: number, orgSettings: OrgXPSettings): number {
    const thresholds = orgSettings.level_thresholds;

    if (currentLevel >= thresholds.length) {
      // Beyond defined thresholds, use extrapolation
      const lastThreshold = thresholds[thresholds.length - 1];
      const secondLastThreshold = thresholds[thresholds.length - 2];
      const increment = lastThreshold - secondLastThreshold;

      return lastThreshold + increment * (currentLevel - thresholds.length + 1);
    }

    return thresholds[currentLevel] || thresholds[thresholds.length - 1];
  }

  /**
   * Calculate level from total XP
   */
  static calculateLevel(totalXP: number, orgSettings: OrgXPSettings): {
    level: number;
    xpForNextLevel: number;
  } {
    const thresholds = orgSettings.level_thresholds;

    // Find highest level reached
    for (let i = thresholds.length - 1; i >= 0; i--) {
      if (totalXP >= thresholds[i]) {
        return {
          level: i + 1,
          xpForNextLevel: thresholds[i + 1] || thresholds[i] + 500,
        };
      }
    }

    // Default to level 1
    return {
      level: 1,
      xpForNextLevel: thresholds[1] || 100,
    };
  }

  /**
   * Get progress percentage to next level
   */
  static getLevelProgress(
    totalXP: number,
    currentLevel: number,
    xpForNextLevel: number,
    orgSettings: OrgXPSettings
  ): number {
    const thresholds = orgSettings.level_thresholds;
    const currentLevelThreshold = thresholds[currentLevel - 1] || 0;
    const xpInCurrentLevel = totalXP - currentLevelThreshold;
    const xpNeededForLevel = xpForNextLevel - currentLevelThreshold;

    if (xpNeededForLevel === 0) return 100;

    return Math.min(100, Math.floor((xpInCurrentLevel / xpNeededForLevel) * 100));
  }
}

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Get default XP settings (fallback)
 */
export function getDefaultXPSettings(): OrgXPSettings {
  return {
    enabled: true,
    ring_categories: {
      strike: [],
      defense: [],
      sparring: [],
      conditioning: [],
    },
    tier_weights: {
      beginner: 30,
      intermediate: 40,
      advanced: 50,
      pro: 60,
    },
    streak_multipliers: {
      "7": 1.25,
      "30": 1.5,
      "90": 2.0,
    },
    milestone_classes: [10, 25, 50, 100, 250, 500],
    level_thresholds: [
      0, 100, 250, 450, 700, 1000, 1350, 1750, 2200, 2700, 3250, 3850, 4500, 5200, 5950, 6750,
      7600, 8500, 9450, 10450, 11500, 12600, 13750, 14950, 16200, 17500, 18850, 20250, 21700,
      23200, 24750, 26350, 28000, 29700, 31450, 33250, 35100, 37000, 38950, 40950, 43000, 45100,
      47250, 49450, 51700, 54000, 56350, 58750, 61200, 63700,
    ],
    ring_completion_target: 4,
    variety_bonus_xp: 10,
  };
}

/**
 * Parse org XP settings from JSONB
 */
export function parseOrgXPSettings(settings: any): OrgXPSettings {
  if (!settings?.xp_settings) {
    return getDefaultXPSettings();
  }

  return {
    ...getDefaultXPSettings(),
    ...settings.xp_settings,
  };
}
